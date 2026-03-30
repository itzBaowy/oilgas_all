import L from "leaflet";

// Maps entity status → dot color
const STATUS_COLORS = {
  active:        "#10b981", // green  (default)
  inactive:      "#9ca3af", // gray
  maintenance:   "#eab308", // yellow
  decommissioned:"#ef4444", // red
};

/**
 * Creates a round Leaflet divIcon for a map asset.
 * @param {"instrument"|"warehouse"} type
 * @param {boolean} isDark
 * @param {string|undefined} status  — one of active/inactive/maintenance/decommissioned
 */
const createDivIcon = (type, isDark, status) => {
  const isInstrument = type === "instrument";

  // Normalize to lowercase so "Active" → "active" matches STATUS_COLORS keys
  const normalizedStatus = status?.toLowerCase() || "";
  const fallback = isInstrument ? "#10b981" : isDark ? "#ffffff" : "#6366f1";
  const color = STATUS_COLORS[normalizedStatus] ?? fallback;

  const glow = `0 0 8px ${color}99, 0 0 14px ${color}55`;
  const borderColor = isDark ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.35)";
  const size = isInstrument ? 14 : 12;

  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 4)],
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:50%;
      background:${color};
      box-shadow:${glow};
      border:1px solid ${borderColor};
    "></div>`,
  });
};

const pickerIcon = L.divIcon({
  className: "",
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  html: `<div style="
    width:18px;
    height:18px;
    border-radius:50%;
    background:#ff6b35;
    box-shadow:0 0 10px #ff6b35, 0 0 20px #ff6b3560;
    border:2px solid #fff;
  "></div>`,
});

export { createDivIcon, pickerIcon, STATUS_COLORS };
