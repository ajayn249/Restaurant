"use client"

import { useEffect, useState } from "react"
import { Grid3x3, Plus, RefreshCw, Users } from "lucide-react"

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

const STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  available:   { bg: "#E6F4EF", color: "#1A7F5A", label: "Available" },
  running:     { bg: "#EBF8FF", color: "#1A5276", label: "Running" },
  "running-kot":{ bg: "#FFF5F5", color: "#C0392B", label: "KOT Sent" },
  printed:     { bg: "#FFFBEB", color: "#7D4E09", label: "Printed" },
  paid:        { bg: "#F0FFF4", color: "#276749", label: "Paid" },
}

type Table = {
  id: string
  section: string
  table_number: string
  capacity: number
  status: string
  current_order_id: string | null
}

type MenuItem = { id: string; name: string; price: string; food_type: string }
type MenuCategory = { id: string; name: string }

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ background: C.white, borderRadius: 8, border: `1px solid ${C.border}`, ...style }}>
      {children}
    </div>
  )
}

// ─── Create Order Modal ───────────────────────────────────────────────────────
function CreateOrderModal({ table, onClose, onCreated }: {
  table: Table
  onClose: () => void
  onCreated: () => void
}) {
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [items, setItems] = useState<MenuItem[]>([])
  const [selectedCat, setSelectedCat] = useState<string>("")
  const [cart, setCart] = useState<{ item: MenuItem; qty: number }[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch(`${API}/menu/categories`)
      .then(r => r.json())
      .then(d => { setCategories(d.data ?? []); setSelectedCat(d.data?.[0]?.id ?? "") })
  }, [])

  useEffect(() => {
    if (!selectedCat) return
    fetch(`${API}/menu/items?categoryId=${selectedCat}`)
      .then(r => r.json())
      .then(d => setItems(d.data ?? []))
  }, [selectedCat])

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.item.id === item.id)
      if (existing) return prev.map(c => c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c)
      return [...prev, { item, qty: 1 }]
    })
  }

  const updateQty = (itemId: string, delta: number) => {
    setCart(prev => prev
      .map(c => c.item.id === itemId ? { ...c, qty: c.qty + delta } : c)
      .filter(c => c.qty > 0)
    )
  }

  const subtotal = cart.reduce((s, c) => s + parseFloat(c.item.price) * c.qty, 0)
  const tax = Math.round(subtotal * 0.05 * 100) / 100
  const total = subtotal + tax

  const placeOrder = async () => {
    if (!cart.length) { setError("Add at least one item"); return }
    setLoading(true); setError("")
    try {
      const res = await fetch(`${API}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "dine-in",
          tableId: table.id,
          items: cart.map(c => ({ menuItemId: c.item.id, qty: c.qty })),
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? "Failed to create order"); return }
      onCreated()
    } catch {
      setError("Network error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
    }}>
      <div style={{
        background: C.white, borderRadius: 12, width: 860, maxHeight: "90vh",
        display: "flex", flexDirection: "column", overflow: "hidden",
        boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
      }}>
        {/* Header */}
        <div style={{
          padding: "16px 24px", borderBottom: `1px solid ${C.border}`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.navy }}>
              New Order — Table {table.table_number}
            </h2>
            <span style={{ fontSize: 13, color: C.muted }}>{table.section} · Capacity {table.capacity}</span>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: C.muted }}>✕</button>
        </div>

        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          {/* Menu side */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", borderRight: `1px solid ${C.border}` }}>
            {/* Category tabs */}
            <div style={{ display: "flex", gap: 6, padding: "12px 16px", overflowX: "auto", borderBottom: `1px solid ${C.border}` }}>
              {categories.map(cat => (
                <button key={cat.id} onClick={() => setSelectedCat(cat.id)} style={{
                  padding: "5px 14px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 13,
                  fontWeight: selectedCat === cat.id ? 600 : 400, whiteSpace: "nowrap",
                  background: selectedCat === cat.id ? C.primary : C.surfaceGray,
                  color: selectedCat === cat.id ? "#fff" : C.navy,
                }}>
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Items grid */}
            <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10, alignContent: "start" }}>
              {items.map(item => (
                <button key={item.id} onClick={() => addToCart(item)} style={{
                  padding: 12, borderRadius: 8, border: `1px solid ${C.border}`,
                  background: C.white, cursor: "pointer", textAlign: "left",
                  transition: "border-color 0.15s, box-shadow 0.15s",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                    <span style={{ fontSize: 8, color: item.food_type === "veg" ? "#1A7F5A" : "#C0392B" }}>●</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>{item.name}</span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: C.primary }}>₹{item.price}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Cart side */}
          <div style={{ width: 280, display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}` }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.navy }}>Order Items ({cart.length})</h3>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
              {cart.length === 0 && (
                <div style={{ textAlign: "center", padding: 32, color: C.muted, fontSize: 13 }}>
                  Select items from the menu
                </div>
              )}
              {cart.map(({ item, qty }) => (
                <div key={item.id} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "8px 16px", borderBottom: `1px solid ${C.surfaceGray}`,
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: C.navy, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: C.muted }}>₹{item.price} each</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: 8 }}>
                    <button onClick={() => updateQty(item.id, -1)} style={{ width: 22, height: 22, borderRadius: "50%", border: `1px solid ${C.border}`, background: C.white, cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
                    <span style={{ fontSize: 13, fontWeight: 600, width: 18, textAlign: "center" }}>{qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} style={{ width: 22, height: 22, borderRadius: "50%", border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals + Place Order */}
            <div style={{ padding: 16, borderTop: `1px solid ${C.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: C.muted, marginBottom: 4 }}>
                <span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: C.muted, marginBottom: 10 }}>
                <span>GST (5%)</span><span>₹{tax.toFixed(2)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 700, color: C.navy, marginBottom: 14 }}>
                <span>Total</span><span>₹{total.toFixed(2)}</span>
              </div>
              {error && <div style={{ fontSize: 12, color: C.primary, marginBottom: 8 }}>{error}</div>}
              <button onClick={placeOrder} disabled={loading || !cart.length} style={{
                width: "100%", padding: "10px 0", borderRadius: 8, border: "none",
                background: cart.length ? C.primary : C.border,
                color: "#fff", fontSize: 14, fontWeight: 700, cursor: cart.length ? "pointer" : "not-allowed",
              }}>
                {loading ? "Placing..." : "Place Order"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function TablesPage() {
  const [tables, setTables] = useState<Table[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)
  const [successMsg, setSuccessMsg] = useState("")

  const fetchTables = () => {
    setLoading(true)
    fetch(`${API}/tables`)
      .then(r => r.json())
      .then(d => setTables(d.data ?? []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchTables() }, [])

  const sections = [...new Set(tables.map(t => t.section))]

  const handleOrderCreated = () => {
    setSelectedTable(null)
    fetchTables()
    setSuccessMsg("Order placed successfully and saved to Supabase!")
    setTimeout(() => setSuccessMsg(""), 4000)
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <p style={{ margin: 0, fontSize: 14, color: C.muted }}>
            {tables.filter(t => t.status === "available").length} available · {tables.filter(t => t.status !== "available").length} occupied
          </p>
        </div>
        <button onClick={fetchTables} style={{
          display: "flex", alignItems: "center", gap: 6, padding: "8px 16px",
          borderRadius: 8, border: `1px solid ${C.border}`, background: C.white,
          cursor: "pointer", fontSize: 13, color: C.navy,
        }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Success banner */}
      {successMsg && (
        <div style={{
          padding: "12px 16px", borderRadius: 8, background: "#E6F4EF",
          border: `1px solid #1A7F5A`, color: "#1A7F5A", fontSize: 14, fontWeight: 500,
        }}>
          ✓ {successMsg}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: "center", padding: 60, color: C.muted }}>Loading tables...</div>
      ) : (
        sections.map(section => (
          <div key={section}>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>
              {section}
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12 }}>
              {tables.filter(t => t.section === section).map(table => {
                const st = STATUS_STYLE[table.status] ?? STATUS_STYLE.available
                const isAvailable = table.status === "available"
                return (
                  <Card key={table.id} style={{
                    padding: 16, cursor: isAvailable ? "pointer" : "default",
                    transition: "box-shadow 0.15s, border-color 0.15s",
                    borderColor: isAvailable ? C.border : st.color + "40",
                  }}
                    onClick={() => isAvailable && setSelectedTable(table)}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                      <Grid3x3 size={20} color={isAvailable ? C.muted : st.color} strokeWidth={1.5} />
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 20,
                        background: st.bg, color: st.color,
                      }}>{st.label}</span>
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: C.navy }}>{table.table_number}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4, color: C.muted, fontSize: 12 }}>
                      <Users size={12} />
                      <span>Capacity {table.capacity}</span>
                    </div>
                    {isAvailable && (
                      <div style={{
                        marginTop: 10, display: "flex", alignItems: "center", justifyContent: "center",
                        gap: 4, fontSize: 12, fontWeight: 600, color: C.primary,
                        padding: "5px 0", borderRadius: 6, background: "#FFF5F5",
                      }}>
                        <Plus size={12} /> New Order
                      </div>
                    )}
                  </Card>
                )
              })}
            </div>
          </div>
        ))
      )}

      {/* Create Order Modal */}
      {selectedTable && (
        <CreateOrderModal
          table={selectedTable}
          onClose={() => setSelectedTable(null)}
          onCreated={handleOrderCreated}
        />
      )}
    </div>
  )
}
