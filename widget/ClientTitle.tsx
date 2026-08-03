import Hyprland from "gi://AstalHyprland"
import { createBinding, createComputed } from "ags"

function HyprlandClientTitle({ hypr }: { hypr: any }) {
  const focusedClient = createBinding(hypr, "focusedClient")
  
  const title = createComputed(() => {
    const client = focusedClient()
    if (!client) return "Desktop"
    const t = client.title || ""
    return t.length > 40 ? t.substring(0, 37) + "..." : t
  })
  
  return (
    <label
      class="client-title"
      label={title}
    />
  )
}

export default function ClientTitle() {
  const hypr = Hyprland.get_default()
  if (hypr) {
    return <HyprlandClientTitle hypr={hypr} />
  }

  return (
    <label
      class="client-title"
      label="Niri Desktop"
    />
  )
}
