import { useState } from "react"
import { Plus, Truck, ShoppingBag, RefreshCw, Users, Printer, ExternalLink, ToggleLeft, ToggleRight } from "lucide-react"
import type { MockTable } from "../../data/mockData"
import { useTables } from "../../hooks/useTables"
import { useCartStore } from "../../stores/useCartStore"

// ─── Status style map ─────────────────────────────────────────────────────────
const STATUS_STYLE: Record<
  MockTable["status"],
  { bg: string; border: string; textColor: string; label: string; dotColor: string }
> = {
  available:    { bg: "#FFFFFF",   border: "2px dashed #E0E0E0", textColor: "#6B6B6B", label: "Empty",      dotColor: "#9CA3AF" },
  running:      { bg: "#EBF8FF",   border: "2px solid #4299E1",  textColor: "#2B6CB0", label: "Running",    dotColor: "#4299E1" },
  "running-kot":{ bg: "#FFFFF0",   border: "2px solid #ECC94B",  textColor: "#744210", label: "KOT Active", dotColor: "#ECC94B" },
  printed:      { bg: "#F0FFF4",   border: "2px solid #48BB78",  textColor: "#276749", label: "Printed",    dotColor: "#48BB78" },
  paid:         { bg: "#FFFAF0",   border: "2px solid #ED8936",  textColor: "#744210", label: "Paid",       dotColor: "#ED8936" },
}

// ─── Table Hover Popup ────────────────────────────────────────────────────────
function TablePopup({ table }: { table: MockTable }) {
  return (
    <div style={{
      position: "absolute",
      bottom: "calc(100% + 8px)",
      left: "50%",
      transform: "translateX(-50%)",
      width: 180,
      background: "#FFFFFF",
      borderRadius: 8,
      boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
      padding: "10px 12px",
      zIndex: 100,
      pointerEvents: "none",
    }}>
      {/* Arrow */}
      <div style={{
        position: "absolute",
        bottom: -6,
        left: "50%",
        transform: "translateX(-50%)",
        width: 12,
        height: 6,
        overflow: "hidden",
      }}>
        <div style={{
          width: 12,
          height: 12,
          background: "#FFFFFF",
          transform: "rotate(45deg)",
          marginTop: -6,
          boxShadow: "2px 2px 4px rgba(0,0,0,0.1)",
        }} />
      </div>

      <div style={{ fontSize: 13, fontWeight: 700, color: "#1A1A2E", marginBottom: 6 }}>
        {table.tableNumber}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 3, marginBottom: 8 }}>
        {table.elapsedTime && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
            <span style={{ color: "#6B6B6B" }}>Time</span>
            <span style={{ color: "#333333", fontWeight: 600 }}>{table.elapsedTime}</span>
          </div>
        )}
        {table.currentAmount !== undefined && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
            <span style={{ color: "#6B6B6B" }}>Amount</span>
            <span style={{ color: "#C0392B", fontWeight: 700 }}>₹{table.currentAmount}</span>
          </div>
        )}
        {table.waiterName && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
            <span style={{ color: "#6B6B6B" }}>Waiter</span>
            <span style={{ color: "#333333", fontWeight: 600 }}>{table.waiterName}</span>
          </div>
        )}
        {table.orderCount !== undefined && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
            <span style={{ color: "#6B6B6B" }}>Orders</span>
            <span style={{ color: "#333333", fontWeight: 600 }}>{table.orderCount}</span>
          </div>
        )}
      </div>

      {/* Action buttons — pointerEvents re-enabled wrapper trick not possible here so no-op */}
      <div style={{ display: "flex", gap: 6, pointerEvents: "auto" }}>
        <button style={{
          flex: 1,
          height: 28,
          border: "1px solid #E0E0E0",
          borderRadius: 6,
          background: "#F5F5F5",
          color: "#333333",
          fontSize: 11,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          cursor: "pointer",
        }}>
          <Printer size={12} />
          KOT
        </button>
        <button style={{
          flex: 1,
          height: 28,
          border: "1px solid #C0392B",
          borderRadius: 6,
          background: "#FFF5F5",
          color: "#C0392B",
          fontSize: 11,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          cursor: "pointer",
        }}>
          <ExternalLink size={12} />
          Open
        </button>
      </div>
    </div>
  )
}

// ─── Table Tile ────────────────────────────────────────────────────────────────
function TableTile({ table, onClick }: { table: MockTable; onClick?: () => void }) {
  const [hovered, setHovered] = useState(false)
  const style = STATUS_STYLE[table.status]
  const isActive = table.status !== "available"

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{
        width: 80,
        height: 80,
        borderRadius: 10,
        background: style.bg,
        border: style.border,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        cursor: "pointer",
        transition: "box-shadow 150ms, transform 150ms",
        boxShadow: hovered ? "0 4px 12px rgba(0,0,0,0.12)" : "0 1px 3px rgba(0,0,0,0.06)",
        transform: hovered ? "translateY(-1px)" : "none",
        userSelect: "none",
      }}
    >
      {/* Popup on hover for active tables */}
      {hovered && isActive && <TablePopup table={table} />}

      {/* Elapsed time - top */}
      {isActive && table.elapsedTime && (
        <div style={{
          position: "absolute",
          top: 5,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 9,
          color: style.textColor,
          opacity: 0.8,
          fontWeight: 500,
        }}>
          {table.elapsedTime}
        </div>
      )}

      {/* Table number center */}
      <div style={{
        fontSize: 15,
        fontWeight: 700,
        color: style.textColor,
        lineHeight: 1,
      }}>
        {table.tableNumber}
      </div>

      {/* Bottom: amount for active, capacity for available */}
      <div style={{
        position: "absolute",
        bottom: 5,
        left: 0,
        right: 0,
        textAlign: "center",
      }}>
        {isActive && table.currentAmount !== undefined ? (
          <span style={{ fontSize: 11, fontWeight: 700, color: style.textColor }}>
            ₹{table.currentAmount}
          </span>
        ) : !isActive ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 2 }}>
            <Users size={9} color={style.textColor} />
            <span style={{ fontSize: 10, color: style.textColor }}>{table.capacity}</span>
          </div>
        ) : null}
      </div>
    </div>
  )
}

// ─── TablesScreen ──────────────────────────────────────────────────────────────
export default function TablesScreen({ onNavigate }: { onNavigate?: (screen: string) => void }) {
  const { tables } = useTables()
  const [moveKot, setMoveKot] = useState(false)
  const setTable = useCartStore(s => s.setTable)

  // Group tables by section
  const sections = Array.from(new Set(tables.map(t => t.section)))
  const tablesBySection = sections.reduce<Record<string, MockTable[]>>((acc, section) => {
    acc[section] = tables.filter(t => t.section === section)
    return acc
  }, {})

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      height: "100%",
      background: "#F5F5F5",
      overflow: "hidden",
    }}>

      {/* ── Top Action Bar ─────────────────────────────────────────────────── */}
      <div style={{
        height: 52,
        minHeight: 52,
        background: "#FFFFFF",
        borderBottom: "1px solid #E0E0E0",
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        gap: 8,
        flexShrink: 0,
      }}>
        {/* Left buttons */}
        <OutlinedButton icon={<Plus size={14} />} label="Contactless" />
        <OutlinedButton icon={<RefreshCw size={14} />} label="Reconnect Bridge" />

        <div style={{ flex: 1 }} />

        {/* Right buttons */}
        <OutlinedButton icon={<Truck size={14} />} label="Delivery" />
        <OutlinedButton icon={<ShoppingBag size={14} />} label="Pick Up" />
        <PrimaryButton icon={<Plus size={14} />} label="Add Table" />
      </div>

      {/* ── Legend Bar ─────────────────────────────────────────────────────── */}
      <div style={{
        height: 36,
        minHeight: 36,
        background: "#FFFFFF",
        borderBottom: "1px solid #E0E0E0",
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        gap: 12,
        flexShrink: 0,
      }}>
        {/* Status pills */}
        {[
          { label: "Empty",      color: "#9CA3AF", borderOnly: true },
          { label: "Running",    color: "#4299E1" },
          { label: "KOT Active", color: "#ECC94B" },
          { label: "Printed",    color: "#48BB78" },
          { label: "Paid",       color: "#ED8936" },
        ].map(({ label, color, borderOnly }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: borderOnly ? "transparent" : color,
              border: borderOnly ? `2px solid ${color}` : "none",
              flexShrink: 0,
            }} />
            <span style={{ fontSize: 12, color: "#6B6B6B" }}>{label}</span>
          </div>
        ))}

        <div style={{ flex: 1 }} />

        {/* Move KOT toggle */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button
            onClick={() => setMoveKot(m => !m)}
            style={{
              background: "none",
              border: "none",
              display: "flex",
              alignItems: "center",
              padding: 0,
              color: moveKot ? "#C0392B" : "#6B6B6B",
              cursor: "pointer",
            }}
          >
            {moveKot
              ? <ToggleRight size={22} color="#C0392B" />
              : <ToggleLeft size={22} color="#6B6B6B" />
            }
          </button>
          <span style={{ fontSize: 12, color: "#6B6B6B", whiteSpace: "nowrap" }}>
            Move KOT / Items
          </span>
        </div>
      </div>

      {/* ── Floor Plan ─────────────────────────────────────────────────────── */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: 24,
      }}>
        {sections.map(section => (
          <div key={section} style={{ marginBottom: 32 }}>
            {/* Section header */}
            <div style={{
              fontSize: 12,
              fontWeight: 700,
              color: "#6B6B6B",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: 12,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}>
              {section} Section
              <div style={{ flex: 1, height: 1, background: "#E0E0E0" }} />
              <span style={{ fontSize: 11, fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>
                {tablesBySection[section]!.filter(t => t.status !== "available").length}/{tablesBySection[section]!.length} occupied
              </span>
            </div>

            {/* Table grid */}
            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
            }}>
              {tablesBySection[section]!.map(table => (
                <TableTile
                  key={table.id}
                  table={table}
                  onClick={() => {
                    setTable(table.id, table.tableNumber)
                    onNavigate?.('billing')
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Helper button components ──────────────────────────────────────────────────
function OutlinedButton({ icon, label }: { icon: React.ReactNode; label: string }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        height: 34,
        padding: "0 12px",
        border: `1px solid ${hovered ? "#C0392B" : "#E0E0E0"}`,
        borderRadius: 6,
        background: hovered ? "#FFF5F5" : "#FFFFFF",
        color: hovered ? "#C0392B" : "#333333",
        fontSize: 13,
        cursor: "pointer",
        transition: "all 150ms",
        whiteSpace: "nowrap",
      }}
    >
      {icon}
      {label}
    </button>
  )
}

function PrimaryButton({ icon, label }: { icon: React.ReactNode; label: string }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        height: 34,
        padding: "0 14px",
        border: "none",
        borderRadius: 6,
        background: hovered ? "#a93226" : "#C0392B",
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        transition: "background 150ms",
        whiteSpace: "nowrap",
      }}
    >
      {icon}
      {label}
    </button>
  )
}
