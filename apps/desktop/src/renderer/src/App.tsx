import { useState } from "react"
import { Monitor, ShoppingBag, Wifi, WifiOff, Bell, Settings, Power, RefreshCw, CloudOff } from "lucide-react"
import BillingScreen from "./screens/billing/BillingScreen"
import TablesScreen from "./screens/tables/TablesScreen"
import { useSync } from "./hooks/useSync"

type Screen = "tables" | "billing" | "online"

export default function App() {
  const [activeScreen, setActiveScreen] = useState<Screen>("tables")
  const { status: syncStatus, pendingCount, lastSyncedAt, error: syncError, sync } = useSync()

  const syncColor =
    syncStatus === "synced" ? "#1A7F5A" :
    syncStatus === "syncing" ? "#BA7517" :
    syncStatus === "offline" ? "#E53E3E" :
    syncStatus === "error" ? "#E53E3E" :
    "#6B6B6B"

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#F5F5F5" }}>
      {/* Title Bar - 56px */}
      <header style={{
        height: 56,
        minHeight: 56,
        background: "#FFFFFF",
        borderBottom: "1px solid #E0E0E0",
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        gap: 8,
        zIndex: 50,
        flexShrink: 0,
      }}>
        {/* Restaurant name + logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 16 }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 6,
            background: "#C0392B",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: "bold",
            fontSize: 14,
            flexShrink: 0,
          }}>R</div>
          <span style={{ fontWeight: "bold", fontSize: 16, color: "#1A1A2E", whiteSpace: "nowrap" }}>
            Dehini Restaurant
          </span>
        </div>

        {/* Navigation */}
        <nav style={{ display: "flex", gap: 4, flex: 1 }}>
          {([
            { key: "tables", label: "Table View", Icon: Monitor },
            { key: "billing", label: "Billing", Icon: ShoppingBag },
          ] as { key: Screen; label: string; Icon: React.ComponentType<{ size?: number; color?: string }> }[]).map(
            ({ key, label, Icon }) => (
              <button
                key={key}
                onClick={() => setActiveScreen(key)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: 6,
                  border: "none",
                  borderBottom: activeScreen === key ? "2px solid #C0392B" : "2px solid transparent",
                  background: activeScreen === key ? "#FFF5F5" : "transparent",
                  color: activeScreen === key ? "#C0392B" : "#6B6B6B",
                  fontWeight: activeScreen === key ? 600 : 400,
                  fontSize: 14,
                  cursor: "pointer",
                  transition: "all 150ms",
                }}
              >
                <Icon size={16} color={activeScreen === key ? "#C0392B" : "#6B6B6B"} />
                {label}
              </button>
            )
          )}
        </nav>

        {/* Right toolbar */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {/* Sync button */}
          <button
            onClick={sync}
            disabled={syncStatus === "syncing"}
            title={syncError ?? (lastSyncedAt ? `Last synced: ${lastSyncedAt.toLocaleTimeString()}` : "Click to sync")}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "5px 10px", borderRadius: 6, cursor: syncStatus === "syncing" ? "default" : "pointer",
              border: `1px solid ${syncColor}20`, background: `${syncColor}10`,
              color: syncColor, fontSize: 12, fontWeight: 600, marginRight: 4,
            }}
          >
            {syncStatus === "offline"
              ? <CloudOff size={13} />
              : syncStatus === "syncing"
              ? <RefreshCw size={13} style={{ animation: "spin 1s linear infinite" }} />
              : <Wifi size={13} color={syncColor} />
            }
            <span>
              {syncStatus === "syncing" ? "Syncing..." :
               syncStatus === "offline" ? "Offline" :
               syncStatus === "error" ? "Sync Error" :
               pendingCount > 0 ? `Sync (${pendingCount})` :
               "Synced"}
            </span>
          </button>
          <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
          {([Bell, Settings, Power] as React.ComponentType<{ size?: number }>[]).map((Icon, i) => (
            <button
              key={i}
              style={{
                width: 32,
                height: 32,
                borderRadius: 6,
                background: "transparent",
                border: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#6B6B6B",
                cursor: "pointer",
                transition: "background 150ms",
              }}
              onMouseEnter={e => (e.currentTarget.style.background = "#F5F5F5")}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
            >
              <Icon size={18} />
            </button>
          ))}
        </div>
      </header>

      {/* Screen content */}
      <main style={{ flex: 1, overflow: "hidden", display: "flex" }}>
        {activeScreen === "tables" && <TablesScreen onNavigate={(s) => setActiveScreen(s as Screen)} />}
        {activeScreen === "billing" && <BillingScreen />}
        {activeScreen === "online" && (
          <div style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#6B6B6B",
          }}>
            Online Orders — Phase 3
          </div>
        )}
      </main>
    </div>
  )
}
