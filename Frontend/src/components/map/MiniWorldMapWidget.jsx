import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { GetInstrumentsService } from "@/services/Instrument/InstrumentService";
import { getWarehousesService } from "@/services/Admin/WarehouseService";
import { useUserStore } from "@/store/UserStore";
import OffshoreTacticalMap from "@/components/map/OffshoreTacticalMap";
import { Globe } from "lucide-react";

const MiniWorldMapWidget = () => {
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const rolePath = user?.role?.toLowerCase() || "admin";

  const { data: instruments } = useQuery({
    queryKey: ["instruments-minimap"],
    queryFn: () => GetInstrumentsService({ limit: 999 }),
    select: (res) => res.data?.data?.items || [],
    staleTime: 60000,
  });

  const { data: warehouses } = useQuery({
    queryKey: ["warehouses-minimap"],
    queryFn: () => getWarehousesService({ pageSize: 999 }),
    select: (res) => res.data?.data?.items || [],
    staleTime: 60000,
  });

  const assets = [
    ...(instruments || [])
      .filter((i) => i.coordinate?.lat && i.coordinate?.lng)
      .map((i) => ({
        id: i.id,
        name: i.name,
        type: "instrument",
        status: i.status,
        coordinate: i.coordinate,
      })),
    ...(warehouses || [])
      .filter((w) => w.coordinate?.lat && w.coordinate?.lng)
      .map((w) => ({
        id: w.id,
        name: w.name,
        type: "warehouse",
        status: w.status,
        coordinate: w.coordinate,
      })),
  ];

  return (
    <div
      onClick={() => navigate(`/${rolePath}/world-map`)}
      className="relative rounded-2xl overflow-hidden border border-border cursor-pointer
                 group transition-all duration-300 hover:border-primary/40 hover:shadow-lg"
      style={{ height: 266 }}
    >
      <OffshoreTacticalMap
        assets={assets}
        interactive={false}
        center={[15, 108]}
        zoom={3}
      />

      <div className="absolute inset-0 bg-transparent group-hover:bg-black/10 transition-colors duration-300 pointer-events-none" />

      <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-lg
                      bg-card/90 backdrop-blur-sm border border-border text-foreground text-xs font-semibold z-10">
        <Globe size={14} className="text-primary" />
        World Map
      </div>

      <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md
                      bg-card/90 backdrop-blur-sm border border-border text-muted-foreground text-[10px] font-medium z-10
                      opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        Click to open →
      </div>
    </div>
  );
};

export default MiniWorldMapWidget;
