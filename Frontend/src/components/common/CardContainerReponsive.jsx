/**
 * CardContainerReponsive.jsx
 *
 * Props:
 *   columns    – [{ key, label, render?(value, row) => ReactNode, minWidth?: string }]
 *   data       – array of row objects
 *   header     – ReactNode
 *   keyField   – string (default: "id")
 *   loading    – boolean
 *   emptyText  – string
 *   onRowClick – (row) => void (optional)
 *   breakpoint – px dưới mức này chuyển card (default: 1024)
 */

import { useState, useEffect } from "react";

function useIsDesktop(breakpoint = 1024) {
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" ? window.innerWidth >= breakpoint : true
  );
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${breakpoint}px)`);
    const handler = (e) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [breakpoint]);
  return isDesktop;
}

export default function CardContainerReponsive({
  columns = [],
  data = [],
  header = null,
  keyField = "id",
  loading = false,
  emptyText = "Không có dữ liệu",
  breakpoint = 1024,
  onRowClick = null,
}) {
  const isDesktop = useIsDesktop(breakpoint);

  const renderCell = (col, row) =>
    col.render ? col.render(row[col.key], row) : (row[col.key] ?? "—");

  return (
    <div style={{ width: "100%" }}>

      {/* Header / Toolbar */}
      {header && <div style={{ marginBottom: "16px" }}>{header}</div>}

      {isDesktop ? (
        /* ── TABLE (desktop) — inline styles của bạn ── */
        <div
          style={{
            width: "100%",
            overflowX: "auto",
            WebkitOverflowScrolling: "touch",
            borderRadius: "12px",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <table
            style={{
              width: "100%",
              minWidth: `${columns.length * 130}px`,
              borderCollapse: "collapse",
              fontSize: "14px",
              tableLayout: "auto",
            }}
          >
            <thead>
              <tr style={{ background: "linear-gradient(90deg, #4f6ef7, #6b8aff)" }}>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    style={{
                      padding: "14px 16px",
                      textAlign: "left",
                      fontSize: "11px",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.07em",
                      color: "rgba(255,255,255,0.9)",
                      whiteSpace: "nowrap",
                      minWidth: col.minWidth || "120px",
                    }}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={columns.length} style={{ padding: "40px", textAlign: "center", color: "rgba(255,255,255,0.4)" }}>
                    Đang tải...
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} style={{ padding: "40px", textAlign: "center", color: "rgba(255,255,255,0.3)" }}>
                    {emptyText}
                  </td>
                </tr>
              ) : (
                data.map((row, idx) => (
                  <tr
                    key={row[keyField] ?? idx}
                    onClick={() => onRowClick?.(row)}
                    style={{
                      borderBottom: "1px solid rgba(255,255,255,0.05)",
                      backgroundColor: idx % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent",
                      cursor: onRowClick ? "pointer" : "default",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.05)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor =
                        idx % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent";
                    }}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        style={{
                          padding: "14px 16px",
                          color: "rgba(255,255,255,0.8)",
                          verticalAlign: "middle",
                        }}
                      >
                        {renderCell(col, row)}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        /* ── CARDS (mobile) — Tailwind của teammate, theo theme tốt hơn ── */
        <div className="flex flex-col gap-3">
          {loading ? (
            <div className="py-10 text-center text-muted-foreground">Đang tải...</div>
          ) : data.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">{emptyText}</div>
          ) : (
            data.map((row, idx) => (
              <div
                key={row[keyField] ?? idx}
                onClick={() => onRowClick?.(row)}
                className={[
                  "rounded-xl border border-border bg-card p-4 text-sm text-foreground shadow-sm",
                  onRowClick ? "cursor-pointer hover:bg-muted/30 transition-colors" : "",
                ].join(" ")}
              >
                {columns.map((col) => (
                  <div
                    key={col.key}
                    className="flex items-start justify-between gap-3 py-2 border-b border-border last:border-0"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground min-w-[110px] shrink-0">
                      {col.label}
                    </span>
                    <span className="text-right text-foreground break-words">
                      {renderCell(col, row)}
                    </span>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}