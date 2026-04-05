"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  ShoppingBag,
  Grid3x3,
  Globe,
  UtensilsCrossed,
  Users,
  Megaphone,
  BarChart2,
  Settings,
  LogOut,
  Search,
  Bell,
} from "lucide-react"

// ─── Design tokens ───────────────────────────────────────────────────────────
const C = {
  primary:   "#C0392B",
  navy:      "#1A1A2E",
  white:     "#FFFFFF",
  surfaceGray:"#F5F5F5",
  border:    "#E0E0E0",
  muted:     "#6B6B6B",
  success:   "#1A7F5A",
}

// ─── Nav structure ────────────────────────────────────────────────────────────
const navGroups = [
  {
    label: null,
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "OPERATIONS",
    items: [
      { href: "/orders",        label: "Orders",        icon: ShoppingBag },
      { href: "/tables",        label: "Tables",        icon: Grid3x3 },
      { href: "/online-orders", label: "Online Orders", icon: Globe },
    ],
  },
  {
    label: "MANAGEMENT",
    items: [
      { href: "/menu",      label: "Menu",      icon: UtensilsCrossed },
      { href: "/customers", label: "Customers", icon: Users },
      { href: "/marketing", label: "Marketing", icon: Megaphone },
    ],
  },
  {
    label: "ANALYTICS",
    items: [
      { href: "/reports", label: "Reports", icon: BarChart2 },
    ],
  },
  {
    label: "SYSTEM",
    items: [
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
]

// ─── Page title map ───────────────────────────────────────────────────────────
const pageTitles: Record<string, string> = {
  "/dashboard":    "Dashboard",
  "/orders":       "Orders",
  "/tables":       "Tables",
  "/online-orders":"Online Orders",
  "/menu":         "Menu Management",
  "/customers":    "Customers",
  "/marketing":    "Marketing",
  "/reports":      "Reports",
  "/settings":     "Settings",
}

// ─── Sidebar nav item ─────────────────────────────────────────────────────────
function NavItem({ href, label, icon: Icon, active }: {
  href: string
  label: string
  icon: React.ElementType
  active: boolean
}) {
  return (
    <Link
      href={href}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        height: 40,
        padding: "0 16px",
        borderRadius: 6,
        fontSize: 14,
        fontWeight: active ? 600 : 400,
        color: active ? C.primary : C.muted,
        background: active ? "#FFF5F5" : "transparent",
        borderLeft: active ? `3px solid ${C.primary}` : "3px solid transparent",
        textDecoration: "none",
        transition: "background 0.15s, color 0.15s",
        marginBottom: 2,
      }}
      className="nav-item"
    >
      <Icon size={17} strokeWidth={active ? 2.2 : 1.8} />
      <span>{label}</span>
    </Link>
  )
}

// ─── Layout ───────────────────────────────────────────────────────────────────
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const pageTitle = pageTitles[pathname] ?? "Dashboard"

  return (
    <>
      {/* Hover style injected globally for nav items */}
      <style>{`
        .nav-item:hover {
          background: #F5F5F5 !important;
          color: #1A1A2E !important;
        }
        .topbar-icon:hover {
          background: #F5F5F5 !important;
        }
        .logout-btn:hover {
          background: #FFF5F5 !important;
          color: #C0392B !important;
        }
      `}</style>

      <div style={{ display: "flex", height: "100vh", background: C.surfaceGray, fontFamily: "system-ui, 'Inter', sans-serif" }}>

        {/* ── Sidebar ─────────────────────────────────────────────────────── */}
        <aside style={{
          width: 240,
          minWidth: 240,
          background: C.white,
          borderRight: `1px solid ${C.border}`,
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
        }}>

          {/* Brand */}
          <div style={{
            padding: "20px 16px 16px",
            borderBottom: `1px solid ${C.border}`,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: C.primary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 700,
              fontSize: 18,
              flexShrink: 0,
            }}>D</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.navy, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                Dehini Restaurant
              </div>
              <span style={{
                display: "inline-block",
                marginTop: 3,
                fontSize: 11,
                fontWeight: 600,
                color: C.success,
                background: "#E6F4EF",
                borderRadius: 20,
                padding: "1px 8px",
              }}>Owner</span>
            </div>
          </div>

          {/* Nav groups */}
          <nav style={{ flex: 1, padding: "8px 8px" }}>
            {navGroups.map((group, gi) => (
              <div key={gi} style={{ marginBottom: 4 }}>
                {group.label && (
                  <div style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: C.muted,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    padding: "12px 8px 4px",
                  }}>
                    {group.label}
                  </div>
                )}
                {group.items.map((item) => (
                  <NavItem
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    icon={item.icon}
                    active={pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))}
                  />
                ))}
              </div>
            ))}
          </nav>

          {/* Logout */}
          <div style={{ padding: "12px 8px", borderTop: `1px solid ${C.border}` }}>
            <button
              className="logout-btn"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                width: "100%",
                height: 40,
                padding: "0 16px",
                borderRadius: 6,
                fontSize: 14,
                fontWeight: 500,
                color: C.muted,
                background: "transparent",
                border: "none",
                cursor: "pointer",
                transition: "background 0.15s, color 0.15s",
              }}
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* ── Main area ────────────────────────────────────────────────────── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

          {/* Topbar */}
          <header style={{
            height: 64,
            minHeight: 64,
            background: C.white,
            borderBottom: `1px solid ${C.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 24px",
          }}>
            <h1 style={{ fontSize: 18, fontWeight: 700, color: C.navy, margin: 0 }}>{pageTitle}</h1>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {/* Search icon */}
              <button
                className="topbar-icon"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  border: "none",
                  background: "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: C.muted,
                }}
              >
                <Search size={18} />
              </button>

              {/* Bell */}
              <button
                className="topbar-icon"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  border: "none",
                  background: "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: C.muted,
                  position: "relative",
                }}
              >
                <Bell size={18} />
                <span style={{
                  position: "absolute",
                  top: 6,
                  right: 6,
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: C.primary,
                  border: "2px solid #fff",
                }} />
              </button>

              {/* Divider */}
              <div style={{ width: 1, height: 24, background: C.border, margin: "0 4px" }} />

              {/* Avatar + name */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                <div style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  background: C.primary,
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 13,
                  flexShrink: 0,
                }}>D</div>
                <span style={{ fontSize: 14, fontWeight: 600, color: C.navy }}>Deepak</span>
              </div>
            </div>
          </header>

          {/* Content */}
          <main style={{
            flex: 1,
            overflowY: "auto",
            background: C.surfaceGray,
            padding: 24,
          }}>
            {children}
          </main>
        </div>
      </div>
    </>
  )
}
