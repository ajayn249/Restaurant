import { Redirect } from "expo-router"

export default function Index() {
  // TODO: Check auth state — redirect to login if not authenticated
  return <Redirect href="/(auth)/login" />
}
