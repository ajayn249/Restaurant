"use client"

import { useEffect, useState } from "react"
import { Plus, Search, Edit2, Trash2, Eye, EyeOff, Star, RefreshCw, X } from "lucide-react"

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

const FOOD_TYPE_COLORS: Record<string, string> = {
  veg:     "#1A7F5A",
  "non-veg":"#C0392B",
  egg:     "#BA7517",
}

const CAT_COLORS = ["#185FA5","#C0392B","#1A7F5A","#6B3FA0","#C05621","#BA7517","#2C7A7B","#B7791F"]

type Category = { id: string; name: string; color: string | null; display_order: number; is_active: boolean }
type MenuItem  = { id: string; category_id: string; name: string; short_code: string | null; price: string; food_type: string; is_favourite: boolean; is_active: boolean }

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ background: C.white, borderRadius: 8, border: `1px solid ${C.border}`, ...style }}>{children}</div>
}

function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>{label}</label>
      <input {...props} style={{
        padding: "8px 12px", borderRadius: 6, border: `1px solid ${C.border}`,
        fontSize: 14, color: C.navy, outline: "none", width: "100%", boxSizing: "border-box",
        ...props.style,
      }} />
    </div>
  )
}

function Select({ label, children, ...props }: { label: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>{label}</label>
      <select {...props} style={{
        padding: "8px 12px", borderRadius: 6, border: `1px solid ${C.border}`,
        fontSize: 14, color: C.navy, outline: "none", background: C.white, width: "100%", boxSizing: "border-box",
      }}>
        {children}
      </select>
    </div>
  )
}

// ─── Add Category Modal ───────────────────────────────────────────────────────
function AddCategoryModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState("")
  const [color, setColor] = useState(CAT_COLORS[0])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const save = async () => {
    if (!name.trim()) { setError("Name is required"); return }
    setLoading(true); setError("")
    const res = await fetch(`${API}/menu/categories`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), color, displayOrder: 0 }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error ?? "Failed"); setLoading(false); return }
    onSaved()
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
      <Card style={{ width: 400, padding: 24, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.navy }}>Add Category</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }}><X size={18} /></button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Input label="Category Name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Chinese" autoFocus />
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.muted, display: "block", marginBottom: 6 }}>Color</label>
            <div style={{ display: "flex", gap: 8 }}>
              {CAT_COLORS.map(c => (
                <button key={c} onClick={() => setColor(c)} style={{
                  width: 28, height: 28, borderRadius: "50%", background: c, border: "none", cursor: "pointer",
                  outline: color === c ? `3px solid ${C.navy}` : "3px solid transparent",
                  outlineOffset: 2,
                }} />
              ))}
            </div>
          </div>
          {error && <div style={{ fontSize: 12, color: C.primary }}>{error}</div>}
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
            <button onClick={onClose} style={{ padding: "8px 16px", borderRadius: 6, border: `1px solid ${C.border}`, background: C.white, cursor: "pointer", fontSize: 13 }}>Cancel</button>
            <button onClick={save} disabled={loading} style={{ padding: "8px 20px", borderRadius: 6, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
              {loading ? "Saving..." : "Save Category"}
            </button>
          </div>
        </div>
      </Card>
    </div>
  )
}

// ─── Add / Edit Item Modal ────────────────────────────────────────────────────
function ItemModal({ categories, item, onClose, onSaved }: {
  categories: Category[]
  item?: MenuItem
  onClose: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState({
    categoryId: item?.category_id ?? categories[0]?.id ?? "",
    name: item?.name ?? "",
    shortCode: item?.short_code ?? "",
    price: item ? String(parseFloat(item.price)) : "",
    foodType: item?.food_type ?? "veg",
    isFavourite: item?.is_favourite ?? false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const set = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }))

  const save = async () => {
    if (!form.name.trim()) { setError("Name is required"); return }
    if (!form.price || isNaN(parseFloat(form.price))) { setError("Valid price is required"); return }
    if (!form.categoryId) { setError("Select a category"); return }
    setLoading(true); setError("")

    const payload = {
      categoryId: form.categoryId,
      name: form.name.trim(),
      shortCode: form.shortCode.trim() || null,
      price: parseFloat(form.price),
      foodType: form.foodType,
      isFavourite: form.isFavourite,
    }

    const url = item ? `${API}/menu/items/${item.id}` : `${API}/menu/items`
    const method = item ? "PATCH" : "POST"
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    const data = await res.json()
    if (!res.ok) { setError(data.error ?? "Failed"); setLoading(false); return }
    onSaved()
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
      <Card style={{ width: 460, padding: 24, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.navy }}>{item ? "Edit Item" : "Add Menu Item"}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }}><X size={18} /></button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Select label="Category" value={form.categoryId} onChange={e => set("categoryId", e.target.value)}>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Item Name" value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Paneer Tikka" autoFocus />
            <Input label="Short Code" value={form.shortCode} onChange={e => set("shortCode", e.target.value)} placeholder="e.g. PT" />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Price (₹)" type="number" min="0" step="0.01" value={form.price} onChange={e => set("price", e.target.value)} placeholder="0.00" />
            <Select label="Food Type" value={form.foodType} onChange={e => set("foodType", e.target.value)}>
              <option value="veg">Veg</option>
              <option value="non-veg">Non-Veg</option>
              <option value="egg">Egg</option>
            </Select>
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 14 }}>
            <input type="checkbox" checked={form.isFavourite} onChange={e => set("isFavourite", e.target.checked)} />
            <span style={{ color: C.navy }}>Mark as Favourite ⭐</span>
          </label>

          {error && <div style={{ fontSize: 12, color: C.primary }}>{error}</div>}

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
            <button onClick={onClose} style={{ padding: "8px 16px", borderRadius: 6, border: `1px solid ${C.border}`, background: C.white, cursor: "pointer", fontSize: 13 }}>Cancel</button>
            <button onClick={save} disabled={loading} style={{ padding: "8px 20px", borderRadius: 6, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
              {loading ? "Saving..." : item ? "Update Item" : "Add Item"}
            </button>
          </div>
        </div>
      </Card>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function MenuPage() {
  const [categories, setCategories]     = useState<Category[]>([])
  const [items, setItems]               = useState<MenuItem[]>([])
  const [selectedCat, setSelectedCat]   = useState<string>("all")
  const [search, setSearch]             = useState("")
  const [loading, setLoading]           = useState(true)
  const [showAddCat, setShowAddCat]     = useState(false)
  const [itemModal, setItemModal]       = useState<{ open: boolean; item?: MenuItem }>({ open: false })
  const [toast, setToast]               = useState("")
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3500) }

  const fetchAll = async () => {
    setLoading(true)
    const [catRes, itemRes] = await Promise.all([
      fetch(`${API}/menu/categories`).then(r => r.json()),
      fetch(`${API}/menu/items`).then(r => r.json()),
    ])
    setCategories(catRes.data ?? [])
    setItems(itemRes.data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [])

  const toggleActive = async (item: MenuItem) => {
    await fetch(`${API}/menu/items/${item.id}/toggle`, { method: "PATCH" })
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, is_active: !i.is_active } : i))
    showToast(`${item.name} ${item.is_active ? "hidden" : "visible"}`)
  }

  const deleteItem = async (id: string) => {
    await fetch(`${API}/menu/items/${id}`, { method: "DELETE" })
    setItems(prev => prev.filter(i => i.id !== id))
    setDeleteConfirm(null)
    showToast("Item deleted")
  }

  const deleteCategory = async (id: string) => {
    await fetch(`${API}/menu/categories/${id}`, { method: "DELETE" })
    setCategories(prev => prev.filter(c => c.id !== id))
    if (selectedCat === id) setSelectedCat("all")
    showToast("Category deleted")
  }

  const filtered = items.filter(item => {
    const matchCat = selectedCat === "all" || item.category_id === selectedCat
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase()) || (item.short_code ?? "").toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const catMap = Object.fromEntries(categories.map(c => [c.id, c]))

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 24, right: 24, zIndex: 200,
          padding: "12px 20px", borderRadius: 8, background: C.navy,
          color: "#fff", fontSize: 14, fontWeight: 500, boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
        }}>
          ✓ {toast}
        </div>
      )}

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        {[
          { label: "Categories", value: categories.length, color: C.navy },
          { label: "Total Items", value: items.length, color: C.navy },
          { label: "Active Items", value: items.filter(i => i.is_active).length, color: C.success },
          { label: "Favourites", value: items.filter(i => i.is_favourite).length, color: "#BA7517" },
        ].map(s => (
          <Card key={s.label} style={{ padding: "16px 20px" }}>
            <div style={{ fontSize: 26, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>

        {/* ── Categories sidebar ─────────────────────────────────────────────── */}
        <Card style={{ width: 220, minWidth: 220, overflow: "hidden" }}>
          <div style={{ padding: "14px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: C.navy }}>Categories</span>
            <button onClick={() => setShowAddCat(true)} style={{ background: "none", border: "none", cursor: "pointer", color: C.primary, display: "flex" }}>
              <Plus size={16} />
            </button>
          </div>
          <div style={{ padding: "8px 0" }}>
            {/* All */}
            <button onClick={() => setSelectedCat("all")} style={{
              width: "100%", padding: "8px 16px", textAlign: "left", border: "none", cursor: "pointer", fontSize: 13,
              background: selectedCat === "all" ? "#FFF5F5" : "transparent",
              color: selectedCat === "all" ? C.primary : C.navy,
              fontWeight: selectedCat === "all" ? 600 : 400,
              borderLeft: selectedCat === "all" ? `3px solid ${C.primary}` : "3px solid transparent",
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <span>All Items</span>
              <span style={{ fontSize: 11, color: C.muted, background: C.surfaceGray, borderRadius: 20, padding: "1px 7px" }}>{items.length}</span>
            </button>

            {categories.map(cat => {
              const count = items.filter(i => i.category_id === cat.id).length
              const active = selectedCat === cat.id
              return (
                <div key={cat.id} style={{ display: "flex", alignItems: "center", group: "1" } as React.CSSProperties}>
                  <button onClick={() => setSelectedCat(cat.id)} style={{
                    flex: 1, padding: "8px 16px", textAlign: "left", border: "none", cursor: "pointer", fontSize: 13,
                    background: active ? "#FFF5F5" : "transparent",
                    color: active ? C.primary : C.navy,
                    fontWeight: active ? 600 : 400,
                    borderLeft: active ? `3px solid ${C.primary}` : "3px solid transparent",
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: cat.color ?? C.muted, flexShrink: 0 }} />
                      <span>{cat.name}</span>
                    </div>
                    <span style={{ fontSize: 11, color: C.muted, background: C.surfaceGray, borderRadius: 20, padding: "1px 7px" }}>{count}</span>
                  </button>
                  <button onClick={() => deleteCategory(cat.id)} style={{
                    background: "none", border: "none", cursor: "pointer", padding: "0 8px 0 0",
                    color: C.muted, opacity: 0.5, display: "flex",
                  }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              )
            })}
          </div>
        </Card>

        {/* ── Items table ────────────────────────────────────────────────────── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>

          {/* Toolbar */}
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ flex: 1, position: "relative" }}>
              <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.muted }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search items by name or code..."
                style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 13, outline: "none", boxSizing: "border-box" }}
              />
            </div>
            <button onClick={fetchAll} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 8, border: `1px solid ${C.border}`, background: C.white, cursor: "pointer", fontSize: 13, color: C.navy }}>
              <RefreshCw size={13} /> Refresh
            </button>
            <button onClick={() => setItemModal({ open: true })} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 8, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
              <Plus size={14} /> Add Item
            </button>
          </div>

          {/* Table */}
          <Card>
            {loading ? (
              <div style={{ textAlign: "center", padding: 60, color: C.muted }}>Loading menu...</div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: 60, color: C.muted }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>No items found</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>Add your first menu item using the button above</div>
              </div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: C.surfaceGray }}>
                    {["Item", "Category", "Code", "Type", "Price", "Fav", "Status", "Actions"].map((h, i) => (
                      <th key={h} style={{
                        padding: "10px 16px", textAlign: i >= 4 ? "right" : "left",
                        fontSize: 11, fontWeight: 600, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap",
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, idx) => (
                    <tr key={item.id} style={{ background: idx % 2 === 0 ? C.white : "#FAFAFA", opacity: item.is_active ? 1 : 0.55 }}>
                      <td style={{ padding: "11px 16px", fontSize: 14, fontWeight: 600, color: C.navy }}>{item.name}</td>
                      <td style={{ padding: "11px 16px" }}>
                        <span style={{
                          fontSize: 12, fontWeight: 500, padding: "2px 9px", borderRadius: 20,
                          background: (catMap[item.category_id]?.color ?? C.muted) + "22",
                          color: catMap[item.category_id]?.color ?? C.muted,
                        }}>
                          {catMap[item.category_id]?.name ?? "—"}
                        </span>
                      </td>
                      <td style={{ padding: "11px 16px", fontSize: 12, color: C.muted, fontFamily: "monospace" }}>{item.short_code ?? "—"}</td>
                      <td style={{ padding: "11px 16px" }}>
                        <span style={{ fontSize: 11, fontWeight: 600, color: FOOD_TYPE_COLORS[item.food_type] ?? C.muted }}>
                          ● {item.food_type}
                        </span>
                      </td>
                      <td style={{ padding: "11px 16px", fontSize: 14, fontWeight: 700, color: C.navy, textAlign: "right" }}>
                        ₹{parseFloat(item.price).toFixed(2)}
                      </td>
                      <td style={{ padding: "11px 16px", textAlign: "right" }}>
                        {item.is_favourite && <Star size={14} fill="#BA7517" color="#BA7517" />}
                      </td>
                      <td style={{ padding: "11px 16px", textAlign: "right" }}>
                        <span style={{
                          fontSize: 11, fontWeight: 600, padding: "2px 9px", borderRadius: 20,
                          background: item.is_active ? "#E6F4EF" : "#F5F5F5",
                          color: item.is_active ? C.success : C.muted,
                        }}>
                          {item.is_active ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td style={{ padding: "11px 16px", textAlign: "right" }}>
                        <div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
                          <button onClick={() => toggleActive(item)} title={item.is_active ? "Hide" : "Show"} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted, padding: 4 }}>
                            {item.is_active ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                          <button onClick={() => setItemModal({ open: true, item })} title="Edit" style={{ background: "none", border: "none", cursor: "pointer", color: C.navy, padding: 4 }}>
                            <Edit2 size={15} />
                          </button>
                          <button onClick={() => setDeleteConfirm(item.id)} title="Delete" style={{ background: "none", border: "none", cursor: "pointer", color: C.primary, padding: 4 }}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>
      </div>

      {/* Delete confirm */}
      {deleteConfirm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <Card style={{ width: 360, padding: 24, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: 16, fontWeight: 700, color: C.navy }}>Delete Item?</h3>
            <p style={{ margin: "0 0 20px", fontSize: 14, color: C.muted }}>This will permanently remove the item from the menu and Supabase.</p>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setDeleteConfirm(null)} style={{ padding: "8px 16px", borderRadius: 6, border: `1px solid ${C.border}`, background: C.white, cursor: "pointer", fontSize: 13 }}>Cancel</button>
              <button onClick={() => deleteItem(deleteConfirm)} style={{ padding: "8px 20px", borderRadius: 6, border: "none", background: C.primary, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Delete</button>
            </div>
          </Card>
        </div>
      )}

      {/* Modals */}
      {showAddCat && <AddCategoryModal onClose={() => setShowAddCat(false)} onSaved={() => { setShowAddCat(false); fetchAll(); showToast("Category added to Supabase ✓") }} />}
      {itemModal.open && (
        <ItemModal
          categories={categories}
          item={itemModal.item}
          onClose={() => setItemModal({ open: false })}
          onSaved={() => { setItemModal({ open: false }); fetchAll(); showToast(itemModal.item ? "Item updated in Supabase ✓" : "Item added to Supabase ✓") }}
        />
      )}
    </div>
  )
}
