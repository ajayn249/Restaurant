"use client"

import { useEffect, useState } from "react"
import { RefreshCw, ShoppingBag } from "lucide-react"

const API = "http://localhost:3001/api"

const C = {
  primary:    "#C0392B",
  navy:       "#1A1A2E",
  white:      "#FFFFFF",
  surfaceGray:"#F5F5F5",
  border:     "#E0E0E0",
  muted:      "#6B6B6B",
  success:    "#1A7F5A",
}

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  active:      { bg: "#EBF8FF", color: "#1A5276" },
  "kot-sent":  { bg: "#FFF5F5", color: "#C0392B" },
  "food-ready":{ bg: "#FFFBEB", color: "#7D4E09" },
  settled:     { bg: "#E6F4EF", color: "#1A7F5A" },
  cancelled:   { bg: "#F5F5F5", color: "#6B6B6B" },
  draft:       { bg: "#F5F5F5", color: "#6B6B6B" },
  "on-hold":   { bg: "#FFFBEB", color: "#7D4E09" },
}

type Order = {
  id: string
  bill_number: string
  type: string
  status: string
  total: string
  subtotal: string
  tax_total: string
  payment_mode: string | null
  created_at: string
  is_synced: boolean
}

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ background: C.white, borderRadius: 8, border: `1px solid ${C.border}`, ...style }}>
      {children}
    </div>
  )
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

const FILTERS = ["all", "active", "kot-sent", "food-ready", "settled", "cancelled"]

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("all")

  const fetchOrders = () => {
    setLoading(true)
    const url = filter === "all" ? `${API}/orders` : `${API}/orders?status=${filter}`
    fetch(url)
      .then(r => r.json())
      .then(d => setOrders(d.data ?? []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchOrders() }, [filter])

  const stats = {
    total: orders.length,
    active: orders.filter(o => o.status === "active" || o.status === "kot-sent" || o.status === "food-ready").length,
    settled: orders.filter(o => o.status === "settled").length,
    revenue: orders.filter(o => o.status === "settled").reduce((s, o) => s + parseFloat(o.total), 0),
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        {[
          { label: "Total Orders", value: stats.total, color: C.navy },
          { label: "Active", value: stats.active, color: "#1A5276" },
          { label: "Settled", value: stats.settled, color: C.success },
          { label: "Revenue", value: `₹${stats.revenue.toLocaleString("en-IN")}`, color: C.primary },
        ].map(s => (
          <Card key={s.label} style={{ padding: "16px 20px" }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Filter + Refresh */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 6 }}>
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "5px 14px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 13,
              fontWeight: filter === f ? 600 : 400, textTransform: "capitalize",
              background: filter === f ? C.primary : C.surfaceGray,
              color: filter === f ? "#fff" : C.muted,
            }}>
              {f === "all" ? "All" : f.replace("-", " ")}
            </button>
          ))}
        </div>
        <button onClick={fetchOrders} style={{
          display: "flex", alignItems: "center", gap: 6, padding: "7px 14px",
          borderRadius: 8, border: `1px solid ${C.border}`, background: C.white,
          cursor: "pointer", fontSize: 13, color: C.navy,
        }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Orders table */}
      <Card>
        {loading ? (
          <div style={{ textAlign: "center", padding: 60, color: C.muted }}>Loading orders...</div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60, color: C.muted }}>
            <ShoppingBag size={40} style={{ opacity: 0.3, marginBottom: 12 }} />
            <div style={{ fontSize: 15, fontWeight: 600 }}>No orders yet</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Go to Tables to create your first order</div>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: C.surfaceGray }}>
                {["Bill No.", "Type", "Status", "Items Value", "Tax", "Total", "Payment", "Synced", "Time"].map((h, i) => (
                  <th key={h} style={{
                    padding: "10px 16px", textAlign: i > 2 ? "right" : "left",
                    fontSize: 11, fontWeight: 600, color: C.muted,
                    textTransform: "uppercase", letterSpacing: "0.05em",
                    whiteSpace: "nowrap",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((order, idx) => {
                const st = STATUS_STYLE[order.status] ?? { bg: "#F5F5F5", color: C.muted }
                return (
                  <tr key={order.id} style={{ background: idx % 2 === 0 ? C.white : "#FAFAFA" }}>
                    <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 700, color: C.navy }}>{order.bill_number}</td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: C.muted, textTransform: "capitalize" }}>{order.type.replace("-", " ")}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20,
                        background: st.bg, color: st.color, textTransform: "capitalize", whiteSpace: "nowrap",
                      }}>
                        {order.status.replace("-", " ")}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: C.muted, textAlign: "right" }}>₹{parseFloat(order.subtotal).toFixed(2)}</td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: C.muted, textAlign: "right" }}>₹{parseFloat(order.tax_total).toFixed(2)}</td>
                    <td style={{ padding: "12px 16px", fontSize: 14, fontWeight: 700, color: C.navy, textAlign: "right" }}>₹{parseFloat(order.total).toFixed(2)}</td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: C.muted, textAlign: "right", textTransform: "capitalize" }}>
                      {order.payment_mode ?? "—"}
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "right" }}>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 20,
                        background: order.is_synced ? "#E6F4EF" : "#FFFBEB",
                        color: order.is_synced ? C.success : "#7D4E09",
                      }}>
                        {order.is_synced ? "Synced" : "Pending"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: C.muted, textAlign: "right", whiteSpace: "nowrap" }}>
                      {timeAgo(order.created_at)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
