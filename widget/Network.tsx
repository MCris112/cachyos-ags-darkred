import Network from "gi://AstalNetwork"
import Bluetooth from "gi://AstalBluetooth"
import { createBinding, createComputed } from "ags"
import { execAsync } from "ags/process"
import { Gtk } from "ags/gtk4"

export default function NetworkIndicator() {
  const net = Network.get_default()
  const bt = Bluetooth.Bluetooth.get_default()
  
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
  const wifiEnabled = wifi ? createBinding(wifi, "enabled") : null

  // Wired details
  const wired = net.wired
  const wiredInternet = wired ? createBinding(wired, "internet") : null

  // Network Icon and text in Bar
  const netIcon = createComputed(() => {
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

  const netText = createComputed(() => {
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

  // Bluetooth details
  const btEnabled = bt ? createBinding(bt, "is_powered") : null
  const btConnected = bt ? createBinding(bt, "is_connected") : null
  const btConnectedCount = bt ? createComputed(() => {
    if (!bt.devices) return 0
    return bt.devices.filter(d => d.connected).length
  }) : null

  const btBarIcon = btEnabled ? createComputed(() => {
    if (!btEnabled()) return ""
    return btConnected() ? "󰂱" : "󰂯"
  }) : null

  const btStatusText = btEnabled ? createComputed(() => {
    if (!btEnabled()) return "Disabled"
    const count = btConnectedCount ? btConnectedCount() : 0
    return count > 0 ? `${count} Connected` : "Enabled"
  }) : null

  const wifiStatusText = wifiEnabled ? createComputed(() => {
    if (!wifiEnabled()) return "Disabled"
    const ssid = wifiSsid ? wifiSsid() : ""
    return ssid || "Searching..."
  }) : null

  return (
    <menubutton class="network-widget">
      <box class="network-btn-content" spacing={6} valign={Gtk.Align.CENTER}>
        <label class="network-icon" label={netIcon} />
        {btBarIcon && (
          <label 
            class="network-bluetooth-icon" 
            label={btBarIcon} 
            visible={createComputed(() => btEnabled() === true)} 
          />
        )}
        <label class="network-text" label={netText} />
      </box>

      <popover class="network-popover">
        <box orientation={Gtk.Orientation.VERTICAL} class="network-popover-container" spacing={10}>
          
          <label class="network-popover-title" label="Quick Connections" halign={Gtk.Align.START} />
          <box class="network-popover-divider" />

          {/* Wi-Fi Column */}
          {wifi && (
            <box orientation={Gtk.Orientation.VERTICAL} spacing={6} class="network-section">
              <box orientation={Gtk.Orientation.HORIZONTAL} valign={Gtk.Align.CENTER} spacing={8}>
                <label class="network-section-icon" label="󰖩" />
                <box orientation={Gtk.Orientation.VERTICAL} hexpand>
                  <label class="network-section-title" label="Wi-Fi" halign={Gtk.Align.START} />
                  <label class="network-section-subtitle" label={wifiStatusText} halign={Gtk.Align.START} />
                </box>
                <button 
                  class={createComputed(() => wifiEnabled() ? "popover-toggle-btn active" : "popover-toggle-btn")}
                  onClicked={() => { wifi.enabled = !wifi.enabled }}
                >
                  <label label={createComputed(() => wifiEnabled() ? "ON" : "OFF")} />
                </button>
              </box>
              
              <button 
                class="network-settings-btn"
                onClicked={() => execAsync("kitty -e nmtui").catch(console.error)}
              >
                <box spacing={6} halign={Gtk.Align.CENTER}>
                  <label label="󰓂" class="settings-btn-icon" />
                  <label label="Network Manager" class="settings-btn-text" />
                </box>
              </button>
            </box>
          )}

          {/* Bluetooth Column */}
          {bt && (
            <box orientation={Gtk.Orientation.VERTICAL} spacing={6} class="network-section">
              <box class="network-popover-divider" />
              
              <box orientation={Gtk.Orientation.HORIZONTAL} valign={Gtk.Align.CENTER} spacing={8}>
                <label class="network-section-icon" label="󰂯" />
                <box orientation={Gtk.Orientation.VERTICAL} hexpand>
                  <label class="network-section-title" label="Bluetooth" halign={Gtk.Align.START} />
                  <label class="network-section-subtitle" label={btStatusText} halign={Gtk.Align.START} />
                </box>
                <button 
                  class={createComputed(() => btEnabled() === true ? "popover-toggle-btn active" : "popover-toggle-btn")}
                  onClicked={() => {
                    if (bt.adapter) {
                      bt.adapter.powered = !bt.adapter.powered
                    }
                  }}
                >
                  <label label={createComputed(() => btEnabled() ? "ON" : "OFF")} />
                </button>
              </box>

              <button 
                class="network-settings-btn"
                onClicked={() => execAsync("kitty -e bluetoothctl").catch(console.error)}
              >
                <box spacing={6} halign={Gtk.Align.CENTER}>
                  <label label="󰂯" class="settings-btn-icon" />
                  <label label="Bluetooth Settings" class="settings-btn-text" />
                </box>
              </button>
            </box>
          )}

        </box>
      </popover>
    </menubutton>
  )
}
