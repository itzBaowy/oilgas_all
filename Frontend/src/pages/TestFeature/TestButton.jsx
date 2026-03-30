import { useNavigate } from "react-router-dom";
import { useUserStore } from "@/store/UserStore";

export default function DinoGame() {
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const rolePath = user?.role?.toLowerCase() || "admin";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#0f172a",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        fontFamily: "monospace",
        gap: 16,
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", color: "#f8fafc" }}>
        <div style={{ fontSize: 36, marginBottom: 4 }}>🦕</div>
        <h1 style={{ margin: 0, fontSize: 22, letterSpacing: 2, color: "#10b981" }}>
          T-REX GAME
        </h1>
        <p style={{ margin: "6px 0 0", fontSize: 12, color: "#64748b" }}>
          ↑ ↑ ↓ ↓ Space
        </p>
      </div>

      {/* Dino game iframe */}
      <iframe
        src="https://chromedino.com/"
        title="Dino Game"
        style={{
          width: "min(820px, 95vw)",
          height: "min(380px, 55vh)",
          border: "2px solid #10b981",
          borderRadius: 12,
          boxShadow: "0 0 40px #10b98140",
        }}
      />

      {/* Back button */}
      <button
        onClick={() => navigate(`/${rolePath}`)}
        style={{
          marginTop: 8,
          padding: "8px 24px",
          background: "transparent",
          border: "1px solid #334155",
          borderRadius: 8,
          color: "#94a3b8",
          fontSize: 13,
          cursor: "pointer",
          letterSpacing: 1,
          transition: "all 0.2s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = "#10b981";
          e.currentTarget.style.color = "#10b981";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "#334155";
          e.currentTarget.style.color = "#94a3b8";
        }}
      >
        ← Back to Dashboard
      </button>
    </div>
  );
}
