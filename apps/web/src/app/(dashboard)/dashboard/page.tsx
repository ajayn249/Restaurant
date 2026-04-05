"use client"

import { useState } from "react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import {
  TrendingUp,
  ShoppingBag,
  Grid3x3,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
} from "lucide-react"

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  primary:    "#C0392B",
  navy:       "#1A1A2E",
  white:      "#FFFFFF",
  surfaceGray:"#F5F5F5",
  border:     "#E0E0E0",
  muted:      "#6B6B6B",
  success:    "#1A7F5A",
  warning:    "#BA7517",
  info:       "#185FA5",
}

// ─── KPI data ─────────────────────────────────────────────────────────────────
const kpiData = [
  {
    label: "Today's Revenue",
    value: "₹24,680",
    icon: TrendingUp,
    iconBg: "#FFF5F5",
    iconColor: C.primary,
    trendUp: true,
    trendText: "+12% vs yesterday",
  },
  {
    label: "Total Orders",
    value: "147",
    icon: ShoppingBag,
    iconBg: "#EBF8FF",
    iconColor: "#2B6CB0",
    trendUp: true,
    trendText: "+8% vs yesterday",
  },
  {
    label: "Active Tables",
    value: "8",
    icon: Grid3x3,
    iconBg: "#FFF5F5",
    iconColor: C.primary,
    trendUp: false,
    trendText: "-2 vs yesterday",
  },
  {
    label: "Avg Order Value",
    value: "₹168",
    icon: Receipt,
    iconBg: "#F0FFF4",
    iconColor: "#276749",
    trendUp: true,
    trendText: "+₹14 vs yesterday",
  },
]

// ─── Revenue hourly data (6 AM – 11 PM) ──────────────────────────────────────
const revenueData = [
  { hour: "6AM",  revenue: 320  },
  { hour: "7AM",  revenue: 580  },
  { hour: "8AM",  revenue: 940  },
  { hour: "9AM",  revenue: 720  },
  { hour: "10AM", revenue: 560  },
  { hour: "11AM", revenue: 980  },
  { hour: "12PM", revenue: 1420 },
  { hour: "1PM",  revenue: 1780 },
  { hour: "2PM",  revenue: 1640 },
  { hour: "3PM",  revenue: 820  },
  { hour: "4PM",  revenue: 560  },
  { hour: "5PM",  revenue: 780  },
  { hour: "6PM",  revenue: 1240 },
  { hour: "7PM",  revenue: 2100 },
  { hour: "8PM",  revenue: 2680 },
  { hour: "9PM",  revenue: 2420 },
  { hour: "10PM", revenue: 1860 },
  { hour: "11PM", revenue: 980  },
]

// ─── Top selling items ────────────────────────────────────────────────────────
const topItems = [
  { rank: 1, name: "Butter Chicken",      orders: 38, revenue: 7220 },
  { rank: 2, name: "Paneer Tikka Masala", orders: 31, revenue: 5270 },
  { rank: 3, name: "Masala Dosa",         orders: 28, revenue: 3360 },
  { rank: 4, name: "Veg Biryani",         orders: 24, revenue: 3840 },
  { rank: 5, name: "Mango Lassi",         orders: 22, revenue: 1760 },
  { rank: 6, name: "Garlic Naan",         orders: 19, revenue: 1140 },
  { rank: 7, name: "Dal Tadka",           orders: 17, revenue: 2040 },
  { rank: 8, name: "Gulab Jamun",         orders: 15, revenue: 750  },
]
const totalItemsRevenue = topItems.reduce((s, i) => s + i.revenue, 0)
const totalItemsOrders  = topItems.reduce((s, i) => s + i.orders,  0)

// ─── Order type breakdown ─────────────────────────────────────────────────────
const orderTypeData = [
  { name: "Dine In",  value: 68, color: "#4299E1" },
  { name: "Delivery", value: 42, color: "#ED8936" },
  { name: "Pick Up",  value: 22, color: "#48BB78" },
  { name: "Online",   value: 15, color: "#ECC94B" },
]
const totalOrderTypes = orderTypeData.reduce((s, d) => s + d.value, 0)

// ─── Recent orders ────────────────────────────────────────────────────────────
type OrderStatus = "Active" | "Settled" | "On Hold"
const recentOrders: { id: string; type: string; amount: number; timeAgo: string; status: OrderStatus }[] = [
  { id: "#1047", type: "Dine In",  amount: 480,  timeAgo: "2 min ago",  status: "Active"  },
  { id: "#1046", type: "Delivery", amount: 320,  timeAgo: "8 min ago",  status: "Active"  },
  { id: "#1045", type: "Pick Up",  amount: 210,  timeAgo: "15 min ago", status: "Settled" },
  { id: "#1044", type: "Dine In",  amount: 740,  timeAgo: "22 min ago", status: "Settled" },
  { id: "#1043", type: "Online",   amount: 195,  timeAgo: "31 min ago", status: "On Hold" },
  { id: "#1042", type: "Delivery", amount: 540,  timeAgo: "44 min ago", status: "Settled" },
  { id: "#1041", type: "Dine In",  amount: 860,  timeAgo: "58 min ago", status: "Settled" },
  { id: "#1040", type: "Pick Up",  amount: 275,  timeAgo: "1 hr ago",   status: "Settled" },
]

const statusStyle: Record<OrderStatus, { bg: string; color: string }> = {
  Active:   { bg: "#EBF8FF", color: "#1A5276" },
  Settled:  { bg: "#E6F4EF", color: "#1A7F5A" },
  "On Hold":{ bg: "#FFFBEB", color: "#7D4E09" },
}

// ─── Custom Pie label (center text) ──────────────────────────────────────────
function PieCenter({ cx, cy }: { cx?: number; cy?: number }) {
  return (
    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
      <tspan x={cx} dy="-8" fontSize={20} fontWeight={700} fill={C.navy}>{totalOrderTypes}</tspan>
      <tspan x={cx} dy={22} fontSize={11} fill={C.muted}>Orders</tspan>
    </text>
  )
}

// ─── Card wrapper ─────────────────────────────────────────────────────────────
function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: C.white,
      borderRadius: 8,
      border: `1px solid ${C.border}`,
      overflow: "hidden",
      ...style,
    }}>
      {children}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [revenueTab, setRevenueTab] = useState<"Today" | "Yesterday" | "Last 7 Days">("Today")

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── KPI cards ──────────────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        {kpiData.map((kpi) => {
          const Icon = kpi.icon
          return (
            <Card key={kpi.label} style={{ padding: 20 }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  background: kpi.iconBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <Icon size={18} color={kpi.iconColor} strokeWidth={2} />
                </div>
                {/* Trend badge */}
                <span style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 2,
                  fontSize: 12,
                  fontWeight: 600,
                  padding: "2px 8px",
                  borderRadius: 20,
                  background: kpi.trendUp ? "#E6F4EF" : "#FFF5F5",
                  color: kpi.trendUp ? C.success : C.primary,
                }}>
                  {kpi.trendUp
                    ? <ArrowUpRight size={13} />
                    : <ArrowDownRight size={13} />
                  }
                  {kpi.trendText.split(" ")[0]}
                </span>
              </div>
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: C.navy, lineHeight: 1.1 }}>
                  {kpi.value}
                </div>
                <div style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>{kpi.label}</div>
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 8 }}>{kpi.trendText}</div>
            </Card>
          )
        })}
      </div>

      {/* ── Revenue chart ───────────────────────────────────────────────────── */}
      <Card style={{ padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: C.navy, margin: 0 }}>Revenue Today</h2>
          <div style={{ display: "flex", gap: 4 }}>
            {(["Today", "Yesterday", "Last 7 Days"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setRevenueTab(tab)}
                style={{
                  padding: "5px 12px",
                  borderRadius: 6,
                  border: `1px solid ${revenueTab === tab ? C.primary : C.border}`,
                  background: revenueTab === tab ? C.primary : "transparent",
                  color: revenueTab === tab ? "#fff" : C.muted,
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={revenueData} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={C.primary} stopOpacity={0.20} />
                <stop offset="95%" stopColor={C.primary} stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false} />
            <XAxis
              dataKey="hour"
              tick={{ fontSize: 11, fill: C.muted }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v) => `₹${v}`}
              tick={{ fontSize: 11, fill: C.muted }}
              axisLine={false}
              tickLine={false}
              width={52}
            />
            <Tooltip
              formatter={(value: number) => [`₹${value.toLocaleString("en-IN")}`, "Revenue"]}
              contentStyle={{
                background: C.white,
                border: `1px solid ${C.border}`,
                borderRadius: 8,
                fontSize: 13,
              }}
              cursor={{ stroke: C.primary, strokeWidth: 1, strokeDasharray: "4 2" }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke={C.primary}
              strokeWidth={2.5}
              fill="url(#revGrad)"
              dot={false}
              activeDot={{ r: 5, fill: C.primary, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* ── Bottom row ──────────────────────────────────────────────────────── */}
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>

        {/* Left: Top Selling Items (flex 3) */}
        <Card style={{ flex: 3 }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 20px",
            borderBottom: `1px solid ${C.border}`,
          }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: C.navy, margin: 0 }}>Top Selling Items</h2>
            <button style={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              fontSize: 12,
              color: C.primary,
              background: "none",
              border: "none",
              cursor: "pointer",
              fontWeight: 500,
            }}>
              View All <ChevronRight size={14} />
            </button>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: C.surfaceGray }}>
                {["#", "Item Name", "Orders", "Revenue"].map((h, i) => (
                  <th key={h} style={{
                    padding: "9px 20px",
                    textAlign: i > 1 ? "right" : "left",
                    fontSize: 11,
                    fontWeight: 600,
                    color: C.muted,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topItems.map((item, idx) => (
                <tr key={item.rank} style={{ background: idx % 2 === 0 ? C.white : "#F9F9F9" }}>
                  <td style={{ padding: "11px 20px", fontSize: 13, color: C.muted, width: 40 }}>{item.rank}</td>
                  <td style={{ padding: "11px 20px", fontSize: 14, fontWeight: 500, color: C.navy }}>{item.name}</td>
                  <td style={{ padding: "11px 20px", fontSize: 13, color: C.muted, textAlign: "right" }}>{item.orders}</td>
                  <td style={{ padding: "11px 20px", fontSize: 13, color: C.navy, textAlign: "right", fontWeight: 500 }}>
                    ₹{item.revenue.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
              {/* Total row */}
              <tr style={{ background: "#FFF5F5", borderTop: `1px solid ${C.border}` }}>
                <td style={{ padding: "11px 20px" }} />
                <td style={{ padding: "11px 20px", fontSize: 14, fontWeight: 700, color: C.primary }}>Total</td>
                <td style={{ padding: "11px 20px", fontSize: 13, fontWeight: 700, color: C.primary, textAlign: "right" }}>
                  {totalItemsOrders}
                </td>
                <td style={{ padding: "11px 20px", fontSize: 13, fontWeight: 700, color: C.primary, textAlign: "right" }}>
                  ₹{totalItemsRevenue.toLocaleString("en-IN")}
                </td>
              </tr>
            </tbody>
          </table>
        </Card>

        {/* Right column (flex 2) */}
        <div style={{ flex: 2, display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Order Type Breakdown */}
          <Card style={{ padding: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: C.navy, margin: "0 0 4px" }}>Order Type</h2>

            <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
              <PieChart width={200} height={200}>
                <Pie
                  data={orderTypeData}
                  cx={100}
                  cy={100}
                  innerRadius={60}
                  outerRadius={88}
                  paddingAngle={3}
                  dataKey="value"
                  startAngle={90}
                  endAngle={-270}
                >
                  {orderTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <PieCenter cx={100} cy={100} />
              </PieChart>
            </div>

            {/* Legend */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
              {orderTypeData.map((d) => {
                const pct = ((d.value / totalOrderTypes) * 100).toFixed(0)
                return (
                  <div key={d.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 2, background: d.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 13, color: C.navy }}>{d.name}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>{d.value}</span>
                      <span style={{
                        fontSize: 11,
                        color: C.muted,
                        background: C.surfaceGray,
                        borderRadius: 20,
                        padding: "1px 7px",
                        minWidth: 36,
                        textAlign: "center",
                      }}>{pct}%</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Recent Orders */}
          <Card>
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "14px 16px",
              borderBottom: `1px solid ${C.border}`,
            }}>
              <h2 style={{ fontSize: 15, fontWeight: 700, color: C.navy, margin: 0 }}>Recent Orders</h2>
              <button style={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                fontSize: 12,
                color: C.primary,
                background: "none",
                border: "none",
                cursor: "pointer",
                fontWeight: 500,
              }}>
                View All <ChevronRight size={14} />
              </button>
            </div>

            <div>
              {recentOrders.map((order, idx) => {
                const st = statusStyle[order.status]
                return (
                  <div key={order.id} style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 16px",
                    background: idx % 2 === 0 ? C.white : "#F9F9F9",
                    borderBottom: idx < recentOrders.length - 1 ? `1px solid ${C.border}` : "none",
                  }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>{order.id}</span>
                      <span style={{ fontSize: 11, color: C.muted }}>{order.type} · {order.timeAgo}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>
                        ₹{order.amount}
                      </span>
                      <span style={{
                        fontSize: 11,
                        fontWeight: 600,
                        padding: "2px 9px",
                        borderRadius: 20,
                        background: st.bg,
                        color: st.color,
                        whiteSpace: "nowrap",
                      }}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

        </div>
      </div>
    </div>
  )
}
