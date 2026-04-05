import { View, Text, StyleSheet } from "react-native"
import { useLocalSearchParams } from "expo-router"

export default function OrderScreen() {
  const { tableId } = useLocalSearchParams<{ tableId: string }>()

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Order — {tableId}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.placeholder}>Menu categories and item grid — Phase 3</Text>
      </View>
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
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  body: { flex: 1, alignItems: "center", justifyContent: "center" },
  placeholder: { color: "#9ca3af", fontSize: 14 },
})
