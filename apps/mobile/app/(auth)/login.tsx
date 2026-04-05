import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native"
import { useState } from "react"
import { router } from "expo-router"

export default function LoginScreen() {
  const [pin, setPin] = useState("")

  const handleLogin = () => {
    // TODO: Validate PIN against API
    router.replace("/(app)/tables")
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.brand}>RestoPOS</Text>
        <Text style={styles.subtitle}>Waiter App</Text>

        <Text style={styles.label}>Enter PIN</Text>
        <TextInput
          style={styles.input}
          value={pin}
          onChangeText={setPin}
          keyboardType="numeric"
          secureTextEntry
          maxLength={6}
          placeholder="••••"
          placeholderTextColor="#9ca3af"
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Sign In</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#dc2626",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 32,
    width: 300,
    alignItems: "center",
  },
  brand: { fontSize: 28, fontWeight: "800", color: "#dc2626" },
  subtitle: { fontSize: 14, color: "#6b7280", marginBottom: 32 },
  label: { alignSelf: "flex-start", fontSize: 13, color: "#374151", marginBottom: 8 },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    letterSpacing: 8,
    textAlign: "center",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#dc2626",
    width: "100%",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
})
