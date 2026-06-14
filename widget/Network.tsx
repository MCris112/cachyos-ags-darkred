import Network from "gi://AstalNetwork"
import { createBinding, createComputed } from "ags"

export default function NetworkIndicator() {
  const net = Network.get_default()
  if (!net) {
    return (
      <box class="network-widget">
        <label class="network-icon" label="󰖪" />
        <label class="network-text" label="No Network" />
      </box>
    )
  }

  const primary = createBinding(net, "primary")
  
  // Wi-Fi details
  const wifi = net.wifi
  const wifiSsid = wifi ? createBinding(wifi, "ssid") : null
  const wifiStrength = wifi ? createBinding(wifi, "strength") : null
  const wifiInternet = wifi ? createBinding(wifi, "internet") : null

  // Wired details
  const wired = net.wired
  const wiredInternet = wired ? createBinding(wired, "internet") : null

  const icon = createComputed(() => {
    const p = primary()
    if (p === Network.Primary.WIFI && wifi) {
      const internet = wifiInternet ? wifiInternet() : null
      if (internet === Network.Internet.CONNECTED) return "󰖩"
      if (internet === Network.Internet.CONNECTING) return "󱛇"
      return "󰖪"
    } else if (p === Network.Primary.WIRED && wired) {
      const internet = wiredInternet ? wiredInternet() : null
      if (internet === Network.Internet.CONNECTED) return "󰈀"
    }
    return "󰖪"
  })

  const text = createComputed(() => {
    const p = primary()
    if (p === Network.Primary.WIFI && wifi) {
      const ssid = wifiSsid ? wifiSsid() : ""
      const name = ssid || "Wifi"
      return name.length > 12 ? name.substring(0, 10) + ".." : name
    } else if (p === Network.Primary.WIRED && wired) {
      return "Wired"
    }
    return "Disconnected"
  })

  return (
    <box class="network-widget">
      <label class="network-icon" label={icon} />
      <label class="network-text" label={text} />
    </box>
  )
}
