import React from "react";
import styled from "styled-components";

const getBarColor = (percentage) => {
  if (percentage >= 95) return "#ef4444"; // Red - CRITICAL
  if (percentage >= 85) return "#f97316"; // Orange - HIGH
  if (percentage >= 70) return "#eab308"; // Yellow - WARNING
  return "#22c55e"; // Green - NORMAL
};

const getAlertLabel = (percentage) => {
  if (percentage >= 95) return "CRITICAL";
  if (percentage >= 85) return "HIGH";
  if (percentage >= 70) return "WARNING";
  return "NORMAL";
};

const GaugeContainer = styled.div`
  width: 100%;
`;

const GaugeLabel = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
  font-size: 13px;
  color: #9ca3af;
`;

const GaugeTitle = styled.span`
  font-weight: 500;
  color: hsl(var(--foreground));
`;

const GaugeBarOuter = styled.div`
  width: 100%;
  height: ${(props) => props.$height || "12px"};
  background: #1f2937;
  border-radius: 6px;
  overflow: hidden;
  position: relative;
`;

const GaugeBarInner = styled.div`
  height: 100%;
  width: ${(props) => Math.min(props.$percentage, 100)}%;
  background: ${(props) => props.$color};
  border-radius: 6px;
  transition: width 0.5s ease, background 0.3s ease;
`;

const GaugeInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
  font-size: 12px;
  color: #6b7280;
`;

const AlertBadge = styled.span`
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 9999px;
  color: white;
  background-color: ${(props) => props.$color};
`;

const OilTankGauge = ({
  currentVolume = 0,
  capacity = 10000,
  label = "Oil Tank",
  oilType,
  barHeight = "12px",
  showAlert = true,
  compact = false,
}) => {
  const percentage = capacity > 0 ? (currentVolume / capacity) * 100 : 0;
  const roundedPct = Math.round(percentage * 10) / 10;
  const barColor = getBarColor(percentage);
  const alertLabel = getAlertLabel(percentage);

  if (compact) {
    return (
      <GaugeContainer>
        <GaugeBarOuter $height="8px">
          <GaugeBarInner $percentage={roundedPct} $color={barColor} />
        </GaugeBarOuter>
        <GaugeInfo>
          <span>{roundedPct}%</span>
          <span>
            {currentVolume.toLocaleString()} / {capacity.toLocaleString()} L
          </span>
        </GaugeInfo>
      </GaugeContainer>
    );
  }

  return (
    <GaugeContainer>
      <GaugeLabel>
        <GaugeTitle>🛢️ {label}</GaugeTitle>
        {showAlert && alertLabel !== "NORMAL" && (
          <AlertBadge $color={barColor}>{alertLabel}</AlertBadge>
        )}
      </GaugeLabel>
      <GaugeBarOuter $height={barHeight}>
        <GaugeBarInner $percentage={roundedPct} $color={barColor} />
      </GaugeBarOuter>
      <GaugeInfo>
        <span>
          {currentVolume.toLocaleString()} / {capacity.toLocaleString()} Lít
        </span>
        <span style={{ fontWeight: 600, color: barColor }}>{roundedPct}%</span>
      </GaugeInfo>
      {oilType && (
        <GaugeInfo style={{ marginTop: 2 }}>
          <span>Oil Type: {oilType}</span>
        </GaugeInfo>
      )}
    </GaugeContainer>
  );
};

export default OilTankGauge;
