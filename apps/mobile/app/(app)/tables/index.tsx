import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native"
import { router } from "expo-router"

const TABLE_STATUS_COLORS: Record<string, string> = {
  available: "#f3f4f6",
  running: "#dbeafe",
  printed: "#dcfce7",
  paid: "#fed7aa",
}

export default function TablesScreen() {
  const tables = Array.from({ length: 12 }, (_, i) => ({
    id: `t${i + 1}`,
    number: `T${i + 1}`,
    section: "Main Hall",
    status: "available" as const,
  }))

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tables</Text>
      </View>
      <ScrollView contentContainerStyle={styles.grid}>
        {tables.map((table) => (
          <TouchableOpacity
            key={table.id}
            style={[styles.tableCard, { backgroundColor: TABLE_STATUS_COLORS[table.status] }]}
            onPress={() => router.push(`/(app)/order?tableId=${table.id}`)}
          >
            <Text style={styles.tableNumber}>{table.number}</Text>
            <Text style={styles.tableStatus}>{table.status}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  header: {
    backgroundColor: "#dc2626",
    padding: 16,
    paddingTop: 48,
  },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "700" },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 12,
    gap: 8,
  },
  tableCard: {
    width: "30%",
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  tableNumber: { fontSize: 16, fontWeight: "700", color: "#111827" },
  tableStatus: { fontSize: 11, color: "#6b7280", marginTop: 4 },
})
