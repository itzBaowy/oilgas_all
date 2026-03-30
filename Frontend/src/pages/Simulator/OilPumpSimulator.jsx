import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  SimulatorContainer, SimulatorGrid, Panel, PanelTitle, PanelSubtitle,
} from './styles/OilPumpSimulator.styled';
import { useGetEquipments } from '@/hooks/EquipmentHooks/useEquipment';
import { useGetThreshold } from '@/hooks/AdminHooks/useThreshold';
import { useGetInstrumentById } from '@/hooks/InstrumentHooks/useInstrument';
import { useSimulatePump, useSimulatorSocket } from '@/hooks/SupervisorHooks/useSimulator';
import { useUserStore } from '@/store/UserStore';
import SimulatorHeader from './components.simulator/SimulatorHeader';
import EquipmentSelector from './components.simulator/EquipmentSelector';
import InstrumentDisplay from './components.simulator/InstrumentDisplay';
import SensorStatusTable from './components.simulator/SensorStatusTable';
import SensorCards from './components.simulator/SensorCards';
import TankVolumeDisplay from './components.simulator/TankVolumeDisplay';
import PumpControls from './components.simulator/PumpControls';
import SensorOverride from './components.simulator/SensorOverride';
import SimulatorIncidentAlert from './components.simulator/SimulatorIncidentAlert';

const MANUAL_PUMP_VOLUME = 100;
const AUTO_PUMP_VOLUME = 10;
const AUTO_INTERVAL_MS = 1000;
// Realistic idle baseline — all well below default thresholds (P:120, T:90, Rate:200)
const SENSOR_IDLE = { pressure: 85, temperature: 62, pumpRate: 0 };
// Max steady-state pump rate during auto-extract (kept under 200 by default)
const PUMP_RATE_RUNNING = 150;

const OilPumpSimulator = () => {
  const user = useUserStore((s) => s.user);

  const { data: thresholdData, isLoading: thresholdLoading, isError: thresholdError } = useGetThreshold();
  const thresholds = useMemo(
    () => thresholdData || { pressureLimit: 120, tempLimit: 90, criticalAlertThreshold: 3, pumpMaxRate: 200 },
    [thresholdData]
  );

  const [selectedEquipmentId, setSelectedEquipmentId] = useState('');
  const { data: equipmentData, isLoading: equipmentLoading } = useGetEquipments({ type: 'Oil Pump', limit: 999 });
  const oilPumps = equipmentData?.data?.items || equipmentData?.data || [];
  const selectedEquipment = oilPumps.find(
    (p) => p.equipmentId === selectedEquipmentId || p.id === selectedEquipmentId
  );

  const linkedInstrumentId = selectedEquipment?.instrumentId || null;
  const { data: instrumentApiData, isLoading: instrumentLoading } = useGetInstrumentById(
    linkedInstrumentId && selectedEquipmentId ? linkedInstrumentId : null
  );
  const realInstrument = instrumentApiData?.data?.data || null;

  // Local volume — updated immediately from API response, no waiting for refetch
  const [localVolume, setLocalVolume] = useState(null);
  const [localLastUpdated, setLocalLastUpdated] = useState(null);

  const instrumentData = useMemo(() => {
    if (!realInstrument) return null;
    return {
      instrumentId: realInstrument.instrumentId,
      name: realInstrument.name,
      currentVolume: localVolume !== null ? localVolume : (realInstrument.currentOilVolume || 0),
      maxCapacity: realInstrument.tankCapacity || 10000,
      oilType: realInstrument.oilType || 'Crude Oil - Brent',
      status: 'IDLE',
      lastUpdated: localLastUpdated || new Date().toLocaleTimeString(),
    };
  }, [realInstrument, localVolume, localLastUpdated]);

  const [sensorData, setSensorData] = useState(SENSOR_IDLE);
  const [isAutoExtracting, setIsAutoExtracting] = useState(false);
  const [stopReason, setStopReason] = useState(null); // null | 'THRESHOLD' | 'TANK_FULL'
  const [incidentAlert, setIncidentAlert] = useState(null);

  // Stable refs — used inside intervals/callbacks without causing re-renders
  const isAutoRef = useRef(false);
  const autoIntervalRef = useRef(null);
  const sensorRef = useRef(sensorData);
  const thresholdsRef = useRef(thresholds);
  const localVolumeRef = useRef(localVolume);

  useEffect(() => { sensorRef.current = sensorData; }, [sensorData]);
  useEffect(() => { thresholdsRef.current = thresholds; }, [thresholds]);
  useEffect(() => { localVolumeRef.current = localVolume; }, [localVolume]);
  useEffect(() => { isAutoRef.current = isAutoExtracting; }, [isAutoExtracting]);

  const simulatePumpMutation = useSimulatePump();
  const isPumping = simulatePumpMutation.isPending;

  // ── Socket listeners ────────────────────────────────────────────────────
  const handleTankUpdate = useCallback((data) => {
    if (!realInstrument || data.instrumentId !== realInstrument.instrumentId) return;
    setLocalVolume(data.currentOilVolume);
    setLocalLastUpdated(new Date(data.timestamp).toLocaleTimeString());
    localVolumeRef.current = data.currentOilVolume;
  }, [realInstrument]);

  const handleIncidentCreated = useCallback((data) => {
    setIncidentAlert({ incidents: data.incidents || [], triggeredBy: data.triggeredBy || 'Simulator' });
  }, []);

  // Fired by engine when it stops a pump (TANK_FULL or MAINTENANCE/incident)
  const handleAutoExtractStopped = useCallback((data) => {
    // Only react if it's for the currently selected instrument
    if (realInstrument && data.instrumentId !== realInstrument.instrumentId) return;
    setIsAutoExtracting(false);
    isAutoRef.current = false;
    if (data.reason === 'TANK_FULL') {
      setStopReason('TANK_FULL');
    } else if (data.reason === 'MAINTENANCE') {
      // incident alert will arrive via simulator:incident_created right after
      setStopReason('THRESHOLD');
    }
  }, [realInstrument]);

  useSimulatorSocket(!!user?.id, {
    onTankUpdate: handleTankUpdate,
    onIncidentCreated: handleIncidentCreated,
    onAutoExtractStopped: handleAutoExtractStopped,
  });

  // ── Threshold violation state ───────────────────────────────────────────
  const hasThresholdViolation = useMemo(() => (
    sensorData.pressure > thresholds.pressureLimit ||
    sensorData.temperature > thresholds.tempLimit ||
    sensorData.pumpRate > (thresholds.pumpMaxRate || 200)
  ), [sensorData, thresholds]);

  const alertCount = useMemo(() => {
    let c = 0;
    if (sensorData.pressure > thresholds.pressureLimit) c++;
    if (sensorData.temperature > thresholds.tempLimit) c++;
    if (sensorData.pumpRate > (thresholds.pumpMaxRate || 200)) c++;
    return c;
  }, [sensorData, thresholds]);
  // ── Core pump (manual + auto shared) ───────────────────────────────────
  const executePump = useCallback(async (instrument, equipmentId, pumpVolume = MANUAL_PUMP_VOLUME) => {
    const s = sensorRef.current;
    const vol = localVolumeRef.current !== null ? localVolumeRef.current : (instrument.currentOilVolume || 0);
    if (vol >= (instrument.tankCapacity || 10000)) {
      setIsAutoExtracting(false);
      isAutoRef.current = false;
      setStopReason('TANK_FULL');
      return false;
    }

    try {
      const result = await simulatePumpMutation.mutateAsync({
        instrumentId: instrument.instrumentId,
        equipmentId,
        pumpVolume,
        sensorPressure: s.pressure,
        sensorTemperature: s.temperature,
        sensorPumpRate: s.pumpRate,
      });

      if (result?.instrument) {
        setLocalVolume(result.instrument.currentOilVolume);
        setLocalLastUpdated(new Date().toLocaleTimeString());
        localVolumeRef.current = result.instrument.currentOilVolume;
      }

      // Backend created incidents → stop loop, panel shows via simulator:incident_created socket
      if ((result?.thresholdCheck?.incidentsCreated ?? 0) > 0) {
        setIsAutoExtracting(false);
        isAutoRef.current = false;
        setStopReason('THRESHOLD');
        return false;
      }
      return true;
    } catch {
      // Backend rejected (instrument now Maintenance, or other error) → stop loop
      setIsAutoExtracting(false);
      isAutoRef.current = false;
      return false;
    }
  }, [simulatePumpMutation]);

  // ── Auto extract loop ───────────────────────────────────────────────────
  useEffect(() => {
    if (!isAutoExtracting) {
      if (autoIntervalRef.current) { clearInterval(autoIntervalRef.current); autoIntervalRef.current = null; }

      // Only run cooldown if any sensor is above its idle baseline
      const needsCooldown = (prev) =>
        prev.pressure > SENSOR_IDLE.pressure ||
        prev.temperature > SENSOR_IDLE.temperature ||
        prev.pumpRate > SENSOR_IDLE.pumpRate;

      const cool = setInterval(() => {
        setSensorData((prev) => {
          if (!needsCooldown(prev)) { clearInterval(cool); return prev; }
          const p = Math.max(prev.pressure - 2, SENSOR_IDLE.pressure);
          const t = Math.max(prev.temperature - 1, SENSOR_IDLE.temperature);
          const r = Math.max(prev.pumpRate - 15, SENSOR_IDLE.pumpRate);
          return { pressure: p, temperature: t, pumpRate: r };
        });
      }, 1000);
      return () => clearInterval(cool);
    }

    // Gradually ramp sensors while auto-extracting — very slow drift
    const drift = setInterval(() => {
      setSensorData((prev) => ({
        pressure:    Math.min(prev.pressure    + (Math.random() * 0.4 + 0.1), 300),   // ~0.1-0.5 / giây
        temperature: Math.min(prev.temperature + (Math.random() * 0.2 + 0.05), 150),  // ~0.05-0.25 / giây
        pumpRate:    Math.min(prev.pumpRate    + (Math.random() * 2   + 1),    PUMP_RATE_RUNNING), // ~1-3 / giây
      }));
    }, 1000);

    // Actual API call every AUTO_INTERVAL_MS
    const captured = { instrument: realInstrument, equipmentId: selectedEquipmentId };
    autoIntervalRef.current = setInterval(async () => {
      if (!isAutoRef.current || !captured.instrument) return;
      await executePump(captured.instrument, captured.equipmentId, AUTO_PUMP_VOLUME);
    }, AUTO_INTERVAL_MS);

    return () => {
      clearInterval(drift);
      if (autoIntervalRef.current) { clearInterval(autoIntervalRef.current); autoIntervalRef.current = null; }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAutoExtracting]);

  useEffect(() => {
    if (realInstrument?.status === 'Active' && stopReason === 'THRESHOLD') {
      setStopReason(null);
      setIncidentAlert(null);
      setSensorData(SENSOR_IDLE);
    }
  }, [realInstrument?.status, stopReason]);

  // ── Handlers ───────────────────────────────────────────────────────────
  const handleExtractOil = async () => {
    if (!selectedEquipmentId || !realInstrument) {
      alert('Please select an Oil Pump linked to an instrument first'); return;
    }
    setStopReason(null);
    await executePump(realInstrument, selectedEquipmentId);
  };

  const handleToggleAutoExtract = () => {
    if (!selectedEquipmentId || !realInstrument) {
      alert('Please select an Oil Pump linked to an instrument first'); return;
    }
    setStopReason(null);
    setIsAutoExtracting((prev) => !prev);
  };

  const handleStopPump = () => {
    setIsAutoExtracting(false);
    isAutoRef.current = false;
    setStopReason(null);
    setSensorData(SENSOR_IDLE);
  };

  const handleEquipmentChange = (id) => {
    setSelectedEquipmentId(id);
    setIsAutoExtracting(false);
    isAutoRef.current = false;
    setIncidentAlert(null);
    setStopReason(null);
    setLocalVolume(null);
    setLocalLastUpdated(null);
    localVolumeRef.current = null;
    setSensorData(SENSOR_IDLE);
  };

  // Always enabled — even during auto extract so user can trigger threshold mid-pump
  const handleSensorChange = (type, value) => {
    setSensorData((prev) => ({ ...prev, [type]: value }));
  };

  return (
    <SimulatorContainer>
      <SimulatorHeader
        alertCount={alertCount}
        isExtracting={isAutoExtracting || isPumping}
        criticalThreshold={thresholds.criticalAlertThreshold}
      />

      <SimulatorGrid>
        {/* ── LEFT PANEL — Equipment + Instrument info ── */}
        <Panel $delay={0.1}>
          <PanelTitle>🔧 Equipment Selection</PanelTitle>

          <EquipmentSelector
            selectedEquipmentId={selectedEquipmentId}
            oilPumps={oilPumps}
            selectedEquipment={selectedEquipment}
            isDisabled={equipmentLoading || isAutoExtracting || isPumping}
            onChange={handleEquipmentChange}
          />

          {selectedEquipmentId && instrumentLoading && (
            <p className="text-sm text-slate-400 px-3 py-2 mt-2">
              Loading linked instrument...
            </p>
          )}

          {selectedEquipmentId && !instrumentLoading && !realInstrument && (
            <div className="mt-3 px-4 py-3 rounded-lg border border-amber-500 bg-amber-950/40 text-amber-300 text-sm">
              ⚠️ This Oil Pump is not linked to any instrument. Assign it first via the Instrument page.
            </div>
          )}

          {instrumentData && (
            <>
              <InstrumentDisplay instrumentData={instrumentData} />
              <SensorStatusTable sensorData={sensorData} thresholds={thresholds} />
            </>
          )}

          {incidentAlert && incidentAlert.incidents.length > 0 && (
            <SimulatorIncidentAlert
              incidents={incidentAlert.incidents}
              triggeredBy={incidentAlert.triggeredBy}
              onDismiss={() => setIncidentAlert(null)}
            />
          )}
        </Panel>

        {/* ── RIGHT PANEL — Pump Controls ── */}
        <Panel $delay={0.2}>
          <PanelTitle>🎮 Pump Controls</PanelTitle>

          <SensorCards sensorData={sensorData} thresholds={thresholds} />

          <TankVolumeDisplay
            instrumentData={instrumentData || { currentVolume: 0, maxCapacity: 10000, lastUpdated: '--' }}
          />

          {/* Stop reason banners */}
          {stopReason === 'THRESHOLD' && (
            <div className="mt-3 flex items-center gap-2 px-4 py-3 rounded-lg border border-red-500 bg-red-950/50 text-red-300 text-sm">
              🚨 <span><strong>Pump stopped!</strong> Sensor exceeded threshold — fix values in Sensor Override below, then restart.</span>
            </div>
          )}
          {stopReason === 'TANK_FULL' && (
            <div className="mt-3 flex items-center gap-2 px-4 py-3 rounded-lg border border-amber-500 bg-amber-950/40 text-amber-300 text-sm">
              🛢️ <span><strong>Tank full!</strong> Dispatch oil to warehouse before pumping again.</span>
            </div>
          )}

          <PumpControls
            extractAmount={MANUAL_PUMP_VOLUME}
            isExtracting={isAutoExtracting}
            isPumping={isPumping}
            isDisabled={!selectedEquipmentId || !realInstrument}
            hasError={stopReason === 'THRESHOLD'}
            onExtractOil={handleExtractOil}
            onToggleAutoExtract={handleToggleAutoExtract}
            onStopPump={handleStopPump}
          />

          {isPumping && (
            <div className="mt-3 flex items-center gap-2 px-4 py-3 rounded-lg border border-blue-500 bg-blue-950/40 text-blue-300 text-sm">
              <span className="animate-spin inline-block">⏳</span>
              Pumping oil &amp; checking thresholds...
            </div>
          )}
        </Panel>
      </SimulatorGrid>

      {/* ── SENSOR OVERRIDE PANEL — always interactive ── */}
      <Panel $fullWidth $delay={0.25} className="!border-amber-500 !bg-gradient-to-br !from-slate-800 !to-slate-900">
        <PanelTitle>⚙️ Manual Sensor Override</PanelTitle>

        <PanelSubtitle className="!text-slate-400 !mb-2">
          Adjust sensor values in real time — even while pumping — to test threshold detection.
          Thresholds are configured by Admin in System Settings.
          {thresholdLoading && <span className="text-blue-400"> Loading...</span>}
          {thresholdError && <span className="text-red-400"> ⚠️ Failed to load thresholds</span>}
        </PanelSubtitle>

        {hasThresholdViolation && (
          <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-lg border border-red-500 bg-red-950/50 text-red-300 text-sm">
            ⚠️ {alertCount} sensor(s) exceeding threshold — next pump cycle will create an incident and stop the pump automatically.
          </div>
        )}

        <SensorOverride
          sensorData={sensorData}
          thresholds={thresholds}
          isDisabled={false}
          onSensorChange={handleSensorChange}
        />
      </Panel>
    </SimulatorContainer>
  );
};

export default OilPumpSimulator;
