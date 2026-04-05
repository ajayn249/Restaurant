import { useState } from "react"
import { Heart, ChevronLeft, ChevronRight, X, Pencil, TableIcon } from "lucide-react"
import { useCartStore } from "../../stores/useCartStore"
import type { MockMenuItem } from "../../data/mockData"
import { useMenu } from "../../hooks/useMenu"
import { useOrders } from "../../hooks/useOrders"

type PaymentMode = "cash" | "card" | "due" | "upi" | "split"

// ─── Veg / Non-Veg indicator dot ─────────────────────────────────────────────
function FoodTypeDot({ type }: { type: MockMenuItem["foodType"] }) {
  const color = type === "veg" ? "#1A7F5A" : type === "non-veg" ? "#E53E3E" : "#BA7517"
  return (
    <div style={{
      width: 8,
      height: 8,
      borderRadius: 2,
      border: `1.5px solid ${color}`,
      flexShrink: 0,
      position: "relative",
    }}>
      <div style={{
        width: 4,
        height: 4,
        borderRadius: "50%",
        background: color,
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      }} />
    </div>
  )
}

// ─── Menu Item Tile (148×72px) ────────────────────────────────────────────────
function ItemTile({ item, onAdd }: { item: MockMenuItem; onAdd: (item: MockMenuItem) => void }) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onClick={() => item.isAvailable && onAdd(item)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 148,
        height: 72,
        background: item.isAvailable ? (hovered ? "#FFF5F5" : "#FFFFFF") : "#F5F5F5",
        border: `1px solid ${hovered && item.isAvailable ? "#C0392B" : "#E0E0E0"}`,
        borderRadius: 8,
        padding: "6px 8px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        cursor: item.isAvailable ? "pointer" : "not-allowed",
        transition: "border-color 150ms, background 150ms",
        textAlign: "left",
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      {/* Unavailable overlay */}
      {!item.isAvailable && (
        <div style={{
          position: "absolute",
          inset: 0,
          background: "rgba(245,245,245,0.7)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 8,
          zIndex: 1,
        }}>
          <span style={{ fontSize: 10, color: "#6B6B6B", fontWeight: 600 }}>Unavailable</span>
        </div>
      )}

      {/* Top row: food type dot + favourite */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <FoodTypeDot type={item.foodType} />
        <Heart
          size={11}
          color={item.isFavourite ? "#C0392B" : "#E0E0E0"}
          fill={item.isFavourite ? "#C0392B" : "none"}
        />
      </div>

      {/* Item name */}
      <div style={{
        fontSize: 13,
        fontWeight: 600,
        color: item.isAvailable ? "#333333" : "#9CA3AF",
        lineHeight: 1.3,
        overflow: "hidden",
        display: "-webkit-box",
        WebkitLineClamp: 2,
        WebkitBoxOrient: "vertical",
        textDecoration: item.isAvailable ? "none" : "line-through",
        flex: 1,
        margin: "3px 0",
      }}>
        {item.name}
      </div>

      {/* Price */}
      <div style={{
        fontSize: 12,
        color: "#6B6B6B",
        textAlign: "right",
        fontWeight: 500,
      }}>
        ₹{item.price}
      </div>
    </button>
  )
}

// ─── Favourite Quick-Add Card (120×48px) ─────────────────────────────────────
function FavCard({ item, onAdd }: { item: MockMenuItem; onAdd: (item: MockMenuItem) => void }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={() => onAdd(item)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 120,
        height: 48,
        flexShrink: 0,
        background: hovered ? "#FFF5F5" : "#FFFFFF",
        border: `1px solid ${hovered ? "#C0392B" : "#E0E0E0"}`,
        borderRadius: 8,
        padding: "4px 8px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        cursor: "pointer",
        transition: "all 150ms",
        textAlign: "left",
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 600, color: "#333333", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
        {item.name}
      </div>
      <div style={{ fontSize: 11, color: "#6B6B6B" }}>₹{item.price}</div>
    </button>
  )
}

// ─── Cart Item Row ────────────────────────────────────────────────────────────
function CartItemRow({
  cartId,
  name,
  price,
  qty,
  foodType,
  onRemove,
  onIncrement,
  onDecrement,
}: {
  cartId: string
  name: string
  price: number
  qty: number
  foodType: MockMenuItem["foodType"]
  onRemove: () => void
  onIncrement: () => void
  onDecrement: () => void
}) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 6,
      padding: "6px 12px",
      minHeight: 48,
      borderBottom: "1px solid #F5F5F5",
    }}>
      {/* Remove */}
      <button
        onClick={onRemove}
        style={{
          width: 20,
          height: 20,
          borderRadius: "50%",
          border: "1px solid #E0E0E0",
          background: "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#E53E3E",
          flexShrink: 0,
          padding: 0,
        }}
      >
        <X size={10} />
      </button>

      {/* Food dot + Name */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 5 }}>
        <FoodTypeDot type={foodType} />
        <span style={{
          fontSize: 13,
          fontWeight: 600,
          color: "#333333",
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
        }}>
          {name}
        </span>
      </div>

      {/* Qty controls */}
      <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
        <button
          onClick={onDecrement}
          style={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: "#C0392B",
            border: "none",
            color: "white",
            fontSize: 16,
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            padding: 0,
          }}
        >
          −
        </button>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#333333", minWidth: 18, textAlign: "center" }}>
          {qty}
        </span>
        <button
          onClick={onIncrement}
          style={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: "#C0392B",
            border: "none",
            color: "white",
            fontSize: 16,
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            padding: 0,
          }}
        >
          +
        </button>
      </div>

      {/* Price */}
      <span style={{
        fontSize: 13,
        fontWeight: 600,
        color: "#333333",
        minWidth: 52,
        textAlign: "right",
        flexShrink: 0,
      }}>
        ₹{price * qty}
      </span>
    </div>
  )
}

// ─── BillingScreen ────────────────────────────────────────────────────────────
export default function BillingScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [showFavourites, setShowFavourites] = useState(false)
  const [searchName, setSearchName] = useState("")
  const [searchCode, setSearchCode] = useState("")
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("cash")
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const { categories, items: allItems } = useMenu()
  const { createOrder, sendKOT, settleOrder } = useOrders()
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null)

  const {
    items: cartItems,
    orderType,
    tableId: cartTableId,
    tableName,
    addItem,
    removeItem,
    incrementQty,
    decrementQty,
    setOrderType,
    getSubtotal,
    clearCart,
  } = useCartStore()

  // ── Filtering ─────────────────────────────────────────────────────────────
  const filteredItems = allItems.filter(item => {
    const catMatch = showFavourites
      ? item.isFavourite
      : selectedCategory === null || item.categoryId === selectedCategory
    const nameMatch = searchName === "" || item.name.toLowerCase().includes(searchName.toLowerCase())
    const codeMatch = searchCode === "" || item.shortCode.toLowerCase().includes(searchCode.toLowerCase())
    return catMatch && nameMatch && codeMatch
  })

  const favouriteItems = allItems.filter(i => i.isFavourite && i.isAvailable)

  const subtotal = getSubtotal()
  const tax = Math.round(subtotal * 0.05)
  const total = subtotal + tax

  const activeCategory = selectedCategory
    ? categories.find(c => c.id === selectedCategory)
    : null

  const handleKOT = async () => {
    let orderId = currentOrderId
    if (!orderId && cartItems.length > 0) {
      const result = await createOrder({
        type: orderType,
        tableId: cartTableId ?? undefined,
        tableName: tableName,
        items: cartItems,
      })
      if (result) {
        orderId = result.id
        setCurrentOrderId(result.id)
      }
    }
    if (orderId) {
      const kotResult = await sendKOT(orderId)
      if (kotResult.success) {
        alert(`KOT #${(kotResult.kot as Record<string,unknown>)?.['kot_number']} sent to kitchen!`)
      }
    }
  }

  const handleSettle = async () => {
    if (cartItems.length === 0) return
    let orderId = currentOrderId
    if (!orderId) {
      const result = await createOrder({
        type: orderType,
        tableId: cartTableId ?? undefined,
        tableName: tableName,
        items: cartItems,
      })
      if (result) orderId = result.id
    }
    if (orderId) {
      await settleOrder(orderId, paymentMode)
      clearCart()
      setCurrentOrderId(null)
      alert('Bill settled successfully!')
    }
  }

  const handleKOTAndPrint = async () => {
    await handleKOT()
    // Trigger browser print dialog for KOT slip
    window.print()
  }

  const handleHold = () => {
    if (cartItems.length === 0) return
    // Hold: save snapshot to session storage keyed by table, then clear cart
    const holdKey = `hold_${cartTableId ?? 'no-table'}`
    sessionStorage.setItem(holdKey, JSON.stringify({ items: cartItems, orderType, tableId: cartTableId, tableName }))
    clearCart()
    setCurrentOrderId(null)
    alert(`Order held for ${tableName}. Cart cleared.`)
  }

  // ── Input focus style helpers ──────────────────────────────────────────────
  const inputBase: React.CSSProperties = {
    height: 40,
    background: "#FFFFFF",
    border: "1px solid #E0E0E0",
    borderRadius: 6,
    padding: "0 10px",
    fontSize: 13,
    color: "#333333",
    outline: "none",
    transition: "border-color 150ms, box-shadow 150ms",
    width: "100%",
  }

  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden" }}>

      {/* ── Left: Category Sidebar ─────────────────────────────────────────── */}
      <aside style={{
        width: sidebarCollapsed ? 52 : 220,
        minWidth: sidebarCollapsed ? 52 : 220,
        background: "#FFFFFF",
        borderRight: "1px solid #E0E0E0",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        transition: "width 200ms, min-width 200ms",
        flexShrink: 0,
      }}>
        {/* Sidebar header */}
        {!sidebarCollapsed && (
          <div style={{
            padding: "12px 16px 8px",
            borderBottom: "1px solid #F0F0F0",
          }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "#6B6B6B", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Categories
            </span>
          </div>
        )}

        {/* Category list */}
        <div style={{ flex: 1, overflowY: "auto" }}>

          {/* ★ Favourites */}
          <CategoryBtn
            label="★ Favourites"
            color="#C0392B"
            icon="★"
            isActive={showFavourites}
            collapsed={sidebarCollapsed}
            onClick={() => {
              setShowFavourites(true)
              setSelectedCategory(null)
            }}
          />

          {/* All Items */}
          <CategoryBtn
            label="All Items"
            color="#6B6B6B"
            icon="☰"
            isActive={!showFavourites && selectedCategory === null}
            collapsed={sidebarCollapsed}
            onClick={() => {
              setShowFavourites(false)
              setSelectedCategory(null)
            }}
          />

          {/* Divider */}
          <div style={{ height: 1, background: "#F0F0F0", margin: "4px 0" }} />

          {categories.map(cat => (
            <CategoryBtn
              key={cat.id}
              label={cat.name}
              color={cat.color}
              icon={cat.icon}
              isActive={!showFavourites && selectedCategory === cat.id}
              collapsed={sidebarCollapsed}
              onClick={() => {
                setShowFavourites(false)
                setSelectedCategory(cat.id)
              }}
            />
          ))}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarCollapsed(c => !c)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: sidebarCollapsed ? "center" : "flex-end",
            padding: "8px 12px",
            borderTop: "1px solid #F0F0F0",
            borderRight: "none",
            borderBottom: "none",
            borderLeft: "none",
            background: "transparent",
            color: "#6B6B6B",
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : (
            <>
              <span style={{ marginRight: 4, fontSize: 11 }}>Collapse</span>
              <ChevronLeft size={16} />
            </>
          )}
        </button>
      </aside>

      {/* ── Center: Item Grid ──────────────────────────────────────────────── */}
      <main style={{
        flex: 1,
        background: "#F5F5F5",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}>
        {/* Search bar */}
        <div style={{
          padding: "10px 12px",
          background: "#F5F5F5",
          borderBottom: "1px solid #E8E8E8",
          display: "flex",
          gap: 8,
        }}>
          <div style={{ flex: "0 0 60%" }}>
            <input
              type="text"
              placeholder="Search by name..."
              value={searchName}
              onChange={e => setSearchName(e.target.value)}
              style={inputBase}
              onFocus={e => {
                e.currentTarget.style.borderColor = "#C0392B"
                e.currentTarget.style.boxShadow = "0 0 0 3px rgba(192,57,43,0.15)"
              }}
              onBlur={e => {
                e.currentTarget.style.borderColor = "#E0E0E0"
                e.currentTarget.style.boxShadow = "none"
              }}
            />
          </div>
          <div style={{ flex: "0 0 calc(40% - 8px)" }}>
            <input
              type="text"
              placeholder="Short code..."
              value={searchCode}
              onChange={e => setSearchCode(e.target.value)}
              style={inputBase}
              onFocus={e => {
                e.currentTarget.style.borderColor = "#C0392B"
                e.currentTarget.style.boxShadow = "0 0 0 3px rgba(192,57,43,0.15)"
              }}
              onBlur={e => {
                e.currentTarget.style.borderColor = "#E0E0E0"
                e.currentTarget.style.boxShadow = "none"
              }}
            />
          </div>
        </div>

        {/* Active category chip */}
        {activeCategory && !showFavourites && (
          <div style={{ padding: "6px 12px 0", display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "#C0392B",
              color: "white",
              borderRadius: 999,
              padding: "3px 10px",
              fontSize: 12,
              fontWeight: 600,
            }}>
              <span>{activeCategory.icon} {activeCategory.name}</span>
              <span style={{ opacity: 0.8 }}>▾</span>
              <button
                onClick={() => setSelectedCategory(null)}
                style={{
                  background: "none",
                  border: "none",
                  color: "white",
                  padding: 0,
                  marginLeft: 2,
                  lineHeight: 1,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <X size={12} />
              </button>
            </div>
          </div>
        )}

        {/* Favourites banner */}
        {!showFavourites && !selectedCategory && (
          <div style={{ padding: "8px 12px 4px" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#6B6B6B", textTransform: "uppercase", marginBottom: 6, letterSpacing: "0.04em" }}>
              ★ Favourites
            </div>
            <div style={{
              display: "flex",
              gap: 8,
              overflowX: "auto",
              paddingBottom: 4,
            }}>
              {favouriteItems.map(item => (
                <FavCard key={item.id} item={item} onAdd={addItem} />
              ))}
            </div>
          </div>
        )}

        {/* Item grid */}
        <div style={{
          flex: 1,
          overflowY: "auto",
          padding: 12,
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 148px)",
            gap: 8,
            justifyContent: "start",
          }}>
            {filteredItems.map(item => (
              <ItemTile key={item.id} item={item} onAdd={addItem} />
            ))}
          </div>
          {filteredItems.length === 0 && (
            <div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: 200,
              color: "#6B6B6B",
              fontSize: 13,
            }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🔍</div>
              No items found
            </div>
          )}
        </div>
      </main>

      {/* ── Right: Cart Panel ──────────────────────────────────────────────── */}
      <aside style={{
        width: 380,
        minWidth: 380,
        background: "#FFFFFF",
        borderLeft: "1px solid #E0E0E0",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        flexShrink: 0,
      }}>
        {/* Order type tabs */}
        <div style={{
          display: "flex",
          borderBottom: "1px solid #E0E0E0",
          height: 44,
          flexShrink: 0,
        }}>
          {(["dine-in", "delivery", "pickup"] as const).map((type) => {
            const label = type === "dine-in" ? "Dine In" : type === "delivery" ? "Delivery" : "Pick Up"
            const isActive = orderType === type
            return (
              <button
                key={type}
                onClick={() => setOrderType(type)}
                style={{
                  flex: 1,
                  border: "none",
                  borderBottom: isActive ? "2px solid #C0392B" : "2px solid transparent",
                  background: "transparent",
                  color: isActive ? "#C0392B" : "#6B6B6B",
                  fontWeight: isActive ? 700 : 400,
                  fontSize: 13,
                  cursor: "pointer",
                  transition: "all 150ms",
                }}
              >
                {label}
              </button>
            )
          })}
        </div>

        {/* Table / customer bar */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 12px",
          borderBottom: "1px solid #F0F0F0",
          flexShrink: 0,
        }}>
          <TableIcon size={14} color="#6B6B6B" />
          <span style={{ fontSize: 13, color: "#333333", flex: 1, fontWeight: 600 }}>{tableName}</span>
          <button style={{
            background: "none",
            border: "none",
            color: "#6B6B6B",
            display: "flex",
            alignItems: "center",
            padding: 4,
            borderRadius: 4,
          }}>
            <Pencil size={13} />
          </button>
        </div>

        {/* Cart items */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {cartItems.length === 0 ? (
            <div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              color: "#6B6B6B",
              gap: 8,
            }}>
              <div style={{ fontSize: 36 }}>🛒</div>
              <span style={{ fontSize: 13 }}>No items added yet</span>
            </div>
          ) : (
            cartItems.map(item => (
              <CartItemRow
                key={item.cartId}
                cartId={item.cartId}
                name={item.name}
                price={item.price}
                qty={item.qty}
                foodType={item.foodType}
                onRemove={() => removeItem(item.cartId)}
                onIncrement={() => incrementQty(item.cartId)}
                onDecrement={() => decrementQty(item.cartId)}
              />
            ))
          )}
        </div>

        {/* Order totals */}
        <div style={{
          borderTop: "1px solid #E0E0E0",
          padding: "10px 12px",
          flexShrink: 0,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontSize: 13, color: "#333333" }}>Subtotal</span>
            <span style={{ fontSize: 13, color: "#333333" }}>₹{subtotal}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: "#6B6B6B" }}>Tax (5%)</span>
            <span style={{ fontSize: 12, color: "#6B6B6B" }}>₹{tax}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "#333333" }}>Total</span>
            <span style={{ fontSize: 18, fontWeight: 700, color: "#C0392B" }}>₹{total}</span>
          </div>
        </div>

        {/* Payment mode */}
        <div style={{
          borderTop: "1px solid #E0E0E0",
          padding: "8px 12px",
          display: "flex",
          gap: 6,
          flexShrink: 0,
        }}>
          {(["cash", "card", "due", "upi", "split"] as PaymentMode[]).map(mode => {
            const isActive = paymentMode === mode
            return (
              <button
                key={mode}
                onClick={() => setPaymentMode(mode)}
                style={{
                  flex: 1,
                  height: 30,
                  borderRadius: 6,
                  border: `1px solid ${isActive ? "#C0392B" : "#E0E0E0"}`,
                  background: isActive ? "#C0392B" : "#FFFFFF",
                  color: isActive ? "#FFFFFF" : "#333333",
                  fontSize: 12,
                  fontWeight: isActive ? 600 : 400,
                  cursor: "pointer",
                  transition: "all 150ms",
                  textTransform: "capitalize",
                }}
              >
                {mode === "upi" ? "UPI" : mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            )
          })}
        </div>

        {/* Action buttons */}
        <div style={{
          padding: "8px 12px 12px",
          display: "flex",
          flexDirection: "column",
          gap: 4,
          flexShrink: 0,
        }}>
          <button
            onClick={handleKOT}
            style={{
            height: 48,
            background: "#C0392B",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontSize: 15,
            fontWeight: 700,
            cursor: "pointer",
            letterSpacing: "0.02em",
          }}>
            KOT
          </button>
          <button
            onClick={handleKOTAndPrint}
            style={{
            height: 44,
            background: "#a93226",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
          }}>
            KOT & Print
          </button>
          <button
            onClick={handleSettle}
            style={{
            height: 48,
            background: "#1A1A2E",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontSize: 15,
            fontWeight: 700,
            cursor: "pointer",
            letterSpacing: "0.02em",
          }}>
            Settle Bill
          </button>
          <button
            onClick={handleHold}
            style={{
            height: 36,
            background: "transparent",
            color: "#333333",
            border: "1px solid #E0E0E0",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 500,
            cursor: "pointer",
          }}>
            Hold
          </button>
        </div>
      </aside>
    </div>
  )
}

// ─── Category sidebar button ──────────────────────────────────────────────────
function CategoryBtn({
  label,
  color,
  icon,
  isActive,
  collapsed,
  onClick,
}: {
  label: string
  color: string
  icon: string
  isActive: boolean
  collapsed: boolean
  onClick: () => void
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={collapsed ? label : undefined}
      style={{
        width: "100%",
        height: 48,
        display: "flex",
        alignItems: "center",
        padding: collapsed ? "0" : "0 16px",
        justifyContent: collapsed ? "center" : "flex-start",
        gap: 10,
        background: isActive ? "#C0392B" : hovered ? "#FFF5F5" : "#FFFFFF",
        color: isActive ? "#FFFFFF" : "#333333",
        border: "none",
        borderLeft: isActive ? `4px solid ${color}` : hovered ? `4px solid ${color}` : "4px solid transparent",
        cursor: "pointer",
        fontSize: 13,
        fontWeight: isActive ? 600 : 400,
        transition: "all 150ms",
        textAlign: "left",
        position: "relative",
      }}
    >
      {!isActive && !collapsed && (
        <div style={{
          position: "absolute",
          left: 0,
          top: "50%",
          transform: "translateY(-50%)",
          width: 4,
          height: 24,
          borderRadius: "0 3px 3px 0",
          background: isActive ? "transparent" : hovered ? color : "transparent",
          transition: "background 150ms",
        }} />
      )}
      {!collapsed && (
        <div style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: isActive ? "rgba(255,255,255,0.7)" : color,
          flexShrink: 0,
          marginLeft: 8,
        }} />
      )}
      {collapsed ? (
        <span style={{ fontSize: 16 }}>{icon}</span>
      ) : (
        <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
          {label}
        </span>
      )}
    </button>
  )
}
