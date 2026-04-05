import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" backgroundColor="#dc2626" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  )
}
