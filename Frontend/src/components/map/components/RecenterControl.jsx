import { useMap } from "react-leaflet";
import { LocateFixed } from "lucide-react";

const RecenterControl = () => {
  const map = useMap();
  return (
    <button
      type="button"
      onClick={() => map.flyTo([10.5, 108.5], 5, { animate: true, duration: 1.5 })}
      style={{
        position: "absolute",
        bottom: 24,
        left: 10,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        gap: 5,
        padding: "6px 10px",
        background: "#1e293b",
        color: "#f8fafc",
        border: "1px solid #334155",
        borderRadius: 6,
        fontSize: 11,
        fontWeight: 500,
        cursor: "pointer",
        boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
      }}
    >
      <LocateFixed size={14} />
      Recenter
    </button>
  );
};

export default RecenterControl;
