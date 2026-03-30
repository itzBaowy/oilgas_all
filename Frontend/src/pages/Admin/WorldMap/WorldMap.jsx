import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { GetInstrumentsService } from "@/services/Instrument/InstrumentService";
import { getWarehousesService } from "@/services/Admin/WarehouseService";
import OffshoreTacticalMap from "@/components/map/OffshoreTacticalMap";
import { ChevronDown } from "lucide-react";

const StatusDropdown = ({ label, color, items, totalWithCoords }) => {
  const [open, setOpen] = useState(false);

  const statusGroups = useMemo(() => {
    return items.reduce((acc, item) => {
      const s = item.status || "Unknown";
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {});
  }, [items]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
      >
        <span
          className="inline-block w-2.5 h-2.5 rounded-full"
          style={{ background: color, boxShadow: `0 0 6px ${color}` }}
        />
        <span>{label} ({totalWithCoords})</span>
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 min-w-[180px] rounded-md border border-[var(--border)] bg-[var(--card)] shadow-lg py-1.5 px-2 z-50">
          <div className="text-xs font-medium text-[var(--muted-foreground)] uppercase tracking-wide px-1 pb-1 border-b border-[var(--border)] mb-1">
            Status Breakdown
          </div>
          {Object.entries(statusGroups).map(([status, count]) => (
            <div key={status} className="flex items-center justify-between px-1 py-0.5 text-sm">
              <span className="text-[var(--foreground)]">{status}</span>
              <span className="text-[var(--muted-foreground)] font-mono text-xs">{count}</span>
            </div>
          ))}
          <div className="flex items-center justify-between px-1 pt-1 mt-1 border-t border-[var(--border)] text-xs text-[var(--muted-foreground)]">
            <span>On map</span>
            <span className="font-mono">{totalWithCoords}</span>
          </div>
        </div>
      )}
    </div>
  );
};

const WorldMap = () => {
  const [selectedCoord, setSelectedCoord] = useState(null);

  const { data: instrumentsData } = useQuery({
    queryKey: ["instruments-map"],
    queryFn: () => GetInstrumentsService({ limit: 999 }),
    select: (res) => res.data?.data?.items || [],
  });

  const { data: warehousesData } = useQuery({
    queryKey: ["warehouses-map"],
    queryFn: () => getWarehousesService({ pageSize: 999 }),
    select: (res) => res.data?.data?.items || [],
  });

  const instruments = instrumentsData || [];
  const warehouses = warehousesData || [];

  const assets = [
    ...instruments
      .filter((i) => i.coordinate?.lat && i.coordinate?.lng)
      .map((i) => ({
        id: i.id,
        name: i.name,
        type: "instrument",
        status: i.status,
        coordinate: i.coordinate,
      })),
    ...warehouses
      .filter((w) => w.coordinate?.lat && w.coordinate?.lng)
      .map((w) => ({
        id: w.id,
        name: w.name,
        type: "warehouse",
        status: w.status,
        coordinate: w.coordinate,
      })),
  ];

  const instrumentsOnMap = instruments.filter((i) => i.coordinate?.lat).length;
  const warehousesOnMap = warehouses.filter((w) => w.coordinate?.lat).length;

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] p-2 gap-2">
      <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)]">
        <div className="flex items-center gap-4">
          <StatusDropdown
            label="Instruments"
            color="#39ff14"
            items={instruments}
            totalWithCoords={instrumentsOnMap}
          />
          <StatusDropdown
            label="Warehouses"
            color="#ffffff"
            items={warehouses}
            totalWithCoords={warehousesOnMap}
          />
        </div>
        {selectedCoord && (
          <div className="text-xs font-mono text-[var(--muted-foreground)]">
            Picked: {selectedCoord.lat.toFixed(5)}, {selectedCoord.lng.toFixed(5)}
          </div>
        )}
      </div>

      <div className="flex-1 rounded-lg overflow-hidden border border-[var(--border)]">
        <OffshoreTacticalMap
          assets={assets}
          onLocationSelect={(coord) => setSelectedCoord(coord)}
        />
      </div>
    </div>
  );
};

export default WorldMap;
