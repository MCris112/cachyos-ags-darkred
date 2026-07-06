import app from "ags/gtk4/app"
import { Astal, Gtk } from "ags/gtk4"
import Bluetooth from "gi://AstalBluetooth"
import { createBinding, createComputed, createState, For } from "ags"
import { execAsync } from "ags/process"

// ────────────────────────────────────────────────────────────
//  Helpers
// ────────────────────────────────────────────────────────────

/** Map BlueZ icon names to Nerd Font glyphs */
function deviceIcon(icon: string | null): string {
  if (!icon) return "󰂯"
  if (icon.includes("audio") || icon.includes("headset") || icon.includes("headphone")) return "󰋋"
  if (icon.includes("phone"))    return "󰄜"
  if (icon.includes("computer") || icon.includes("laptop")) return "󰌢"
  if (icon.includes("keyboard")) return "󰌌"
  if (icon.includes("mouse"))    return "󰍽"
  if (icon.includes("gamepad") || icon.includes("joystick")) return "󰖺"
  if (icon.includes("speaker"))  return "󰓃"
  return "󰂯"
}

// ────────────────────────────────────────────────────────────
//  Single device row
// ────────────────────────────────────────────────────────────

function DeviceRow({ device, bt }: {
  device: Bluetooth.Device,
  bt: Bluetooth.Bluetooth,
}) {
  const name      = createBinding(device, "name")
  const paired    = createBinding(device, "paired")
  const connected = createBinding(device, "connected")
  const connecting = createBinding(device, "connecting")
  const icon      = createBinding(device, "icon")
  const battery   = createBinding(device, "battery_percentage")

  const [actionBusy, setActionBusy] = createState(false)

  const glyph = createComputed(() => deviceIcon(icon()))

  const statusLabel = createComputed(() => {
    if (connecting() || actionBusy()) return "󱄷"
    if (connected()) return "󰂱"
    if (paired())    return "󰂲"
    return ""
  })

  const statusClass = createComputed(() => {
    if (connected()) return "bt-badge connected"
    if (paired())    return "bt-badge paired"
    return "bt-badge"
  })

  const batteryText = createComputed(() => {
    const pct = battery()
    if (typeof pct === "number" && pct > 0) return ` ${pct}%`
    return ""
  })

  const showBattery = createComputed(() => {
    const pct = battery()
    return typeof pct === "number" && pct > 0
  })

  async function handleAction() {
    setActionBusy(true)
    try {
      if (connected()) {
        await bt.disconnect_device(device)
      } else if (paired()) {
        await bt.connect_device(device)
      } else {
        // Pair first, then connect
        await device.pair()
        await bt.connect_device(device)
      }
    } catch (e) {
      console.error("Bluetooth action failed:", e)
    } finally {
      setActionBusy(false)
    }
  }

  const btnLabel = createComputed(() => {
    if (actionBusy() || connecting()) return "󱄷"
    if (connected()) return "Disconnect"
    if (paired())    return "Connect"
    return "Pair"
  })

  const btnClass = createComputed(() => {
    if (connected()) return "bt-action-btn disconnect"
    if (paired())    return "bt-action-btn connect"
    return "bt-action-btn pair"
  })

  return (
    <box class="bt-device-row" spacing={10}>
      {/* Device icon */}
      <label class="bt-device-icon" label={glyph} />

      {/* Name + battery */}
      <box orientation={Gtk.Orientation.VERTICAL} hexpand valign={Gtk.Align.CENTER}>
        <label
          class="bt-device-name"
          label={createComputed(() => name() || "Unknown Device")}
          halign={Gtk.Align.START}
          max_width_chars={22}
        />
        <box spacing={4} visible={showBattery}>
          <label class="bt-device-battery-icon" label="󰁹" />
          <label class="bt-device-battery-text" label={batteryText} halign={Gtk.Align.START} />
        </box>
      </box>

      {/* Status badge */}
      <label class={statusClass} label={statusLabel} />

      {/* Action button */}
      <button
        class={btnClass}
        onClicked={handleAction}
        $={self => {
          // sensitive is not a reactive AGS prop — set it manually
          const update = () => { self.sensitive = !actionBusy() && !connecting() }
          actionBusy.subscribe(update)
          connecting.subscribe(update)
          update()
        }}
      >
        <label label={btnLabel} />
      </button>
    </box>
  )
}

// ────────────────────────────────────────────────────────────
//  Bar button (exported for Bar.tsx)
// ────────────────────────────────────────────────────────────

export function BluetoothButton() {
  const bt = Bluetooth.Bluetooth.get_default()

  if (!bt) {
    return (
      <button class="bt-bar-btn" onClicked={() => app.toggle_window("bluetooth-panel")}>
        <label class="bt-bar-icon" label="󰂲" />
      </button>
    )
  }

  const powered   = createBinding(bt, "is_powered")
  const connected = createBinding(bt, "is_connected")

  const barIcon = createComputed(() => {
    if (!powered()) return "󰂲"
    return connected() ? "󰂱" : "󰂯"
  })

  const barClass = createComputed(() =>
    powered() ? "bt-bar-btn-content active" : "bt-bar-btn-content"
  )

  return (
    <button
      class="bt-bar-btn"
      onClicked={() => app.toggle_window("bluetooth-panel")}
    >
      <label class={barClass} label={barIcon} />
    </button>
  )
}

// ────────────────────────────────────────────────────────────
//  Main panel window
// ────────────────────────────────────────────────────────────

export default function BluetoothPanel() {
  const bt = Bluetooth.Bluetooth.get_default()

  // ── no Bluetooth adapter available ──
  if (!bt) {
    return (
      <window
        name="bluetooth-panel"
        visible={false}
        keymode={Astal.Keymode.EXCLUSIVE}
        anchor={Astal.WindowAnchor.NONE}
        class="bt-panel-window"
        application={app}
      >
        <box class="bt-panel-container" orientation={Gtk.Orientation.VERTICAL} spacing={16}>
          <label class="bt-no-adapter" label="No Bluetooth adapter found" />
        </box>
      </window>
    )
  }

  const adapter    = bt.adapter
  const powered    = createBinding(bt, "is_powered")
  // Always a proper AGS reactive — never a plain () => fn which crashes GTK
  const discovering = adapter
    ? createBinding(adapter, "discovering")
    : createComputed(() => false)
  const allDevices = createBinding(bt, "devices")

  // Split devices into paired vs available (unpaired seen during scan)
  const pairedDevices = createComputed(() =>
    allDevices().filter(d => d.paired)
  )
  const availableDevices = createComputed(() =>
    allDevices().filter(d => !d.paired)
  )

  const hasPaired    = createComputed(() => pairedDevices().length > 0)
  const hasAvailable = createComputed(() => availableDevices().length > 0)

  // Scan toggle - always read bt.adapter live (it may appear after BT powers on)
  function toggleScan() {
    const a = bt.adapter
    if (!a) return
    try {
      if (a.discovering) {
        a.stop_discovery()
      } else {
        a.start_discovery()
      }
    } catch (e) {
      console.error("Scan toggle failed:", e)
    }
  }

  // Power toggle.
  // Adapter is null when: no BT hardware, or service not running.
  // When adapter exists: toggle powered state directly.
  // When null: try bluetoothctl (works if service just started but adapter still initializing).
  function togglePower() {
    const a = bt.adapter
    if (a) {
      try { a.powered = !a.powered } catch (e) { console.error("[BT] Power toggle:", e) }
    } else {
      // No adapter — try bluetoothctl as a last resort
      execAsync(["bluetoothctl", "power", "on"])
        .catch(e => console.warn("[BT] No adapter available:", e))
    }
  }

  // Scan button label/class — always createComputed, never plain () => fn
  const scanBtnLabel = createComputed(() =>
    discovering() ? "Stop Scan" : "Scan Devices"
  )

  const scanBtnClass = createComputed(() =>
    discovering() ? "bt-scan-btn scanning" : "bt-scan-btn"
  )

  const scanIndicatorVisible = createComputed(() => discovering() === true)

  return (
    <window
      name="bluetooth-panel"
      visible={false}
      keymode={Astal.Keymode.EXCLUSIVE}
      anchor={Astal.WindowAnchor.NONE}
      class="bt-panel-window"
      application={app}
      $={self => {
        // Escape closes
        const key = new Gtk.EventControllerKey()
        key.connect("key-pressed", (_, keyval) => {
          if (keyval === 65307) {
            self.visible = false
            return true
          }
          return false
        })
        self.add_controller(key)

        // Stop discovery when panel closes
        self.connect("notify::visible", () => {
          if (!self.visible && adapter?.discovering) {
            try { adapter.stop_discovery() } catch (_) {}
          }
        })
      }}
    >
      <box class="bt-panel-container" orientation={Gtk.Orientation.VERTICAL} spacing={0}>

        {/* ── Header ── */}
        <box class="bt-header" spacing={10}>
          <label class="bt-header-icon" label="󰂯" />
          <label class="bt-header-title" label="Bluetooth" hexpand halign={Gtk.Align.START} />

          {/* Scan indicator dot */}
          <box class="bt-scan-dot" visible={scanIndicatorVisible} />

          {/* Scan button */}
          <button
            class={scanBtnClass}
            onClicked={toggleScan}
            $={self => {
              // sensitive is not a reactive AGS prop — drive it imperatively
              const update = () => { self.sensitive = powered() }
              powered.subscribe(update)
              update()
            }}
          >
            <box spacing={6} valign={Gtk.Align.CENTER}>
              <label class="bt-scan-icon" label="󰑐" />
              <label label={scanBtnLabel} />
            </box>
          </button>

          {/* Power toggle */}
          <button
            class={createComputed(() => powered() ? "bt-power-btn on" : "bt-power-btn")}
            onClicked={togglePower}
          >
            <label label={createComputed(() => powered() ? "ON" : "OFF")} />
          </button>
        </box>

        <box class="bt-divider" />

        {/* ── Content (shown only when powered) ── */}
        <box
          orientation={Gtk.Orientation.VERTICAL}
          spacing={0}
          visible={powered}
        >
          {/* ─ Paired Devices ─ */}
          <box
            orientation={Gtk.Orientation.VERTICAL}
            spacing={4}
            visible={hasPaired}
          >
            <label class="bt-section-label" label="PAIRED DEVICES" halign={Gtk.Align.START} />
            <For each={pairedDevices}>
              {(device) => <DeviceRow device={device} bt={bt} />}
            </For>
          </box>

          {/* divider between sections */}
          <box class="bt-divider" visible={createComputed(() => hasPaired() && hasAvailable())} />

          {/* ─ Available Devices ─ */}
          <box
            orientation={Gtk.Orientation.VERTICAL}
            spacing={4}
            visible={hasAvailable}
          >
            <label class="bt-section-label" label="AVAILABLE" halign={Gtk.Align.START} />
            <For each={availableDevices}>
              {(device) => <DeviceRow device={device} bt={bt} />}
            </For>
          </box>

          {/* Empty state: no devices at all */}
          <box
            class="bt-empty-state"
            orientation={Gtk.Orientation.VERTICAL}
            spacing={8}
            halign={Gtk.Align.CENTER}
            valign={Gtk.Align.CENTER}
            visible={createComputed(() => !hasPaired() && !hasAvailable())}
          >
            <label class="bt-empty-icon" label="󰂲" />
            <label class="bt-empty-text" label="No devices found" />
            <label class="bt-empty-hint" label="Press Scan to discover nearby devices" />
          </box>
        </box>

        {/* No hardware detected */}
        <box
          class="bt-empty-state"
          orientation={Gtk.Orientation.VERTICAL}
          spacing={8}
          halign={Gtk.Align.CENTER}
          valign={Gtk.Align.CENTER}
          visible={createComputed(() => !powered() && !bt.adapter)}
        >
          <label class="bt-empty-icon" label="󰂲" />
          <label class="bt-empty-text" label="No Bluetooth adapter" />
          <label class="bt-empty-hint" label="Plug in a USB Bluetooth dongle" />
        </box>

        {/* Powered off state (adapter exists but is off) */}
        <box
          class="bt-empty-state"
          orientation={Gtk.Orientation.VERTICAL}
          spacing={8}
          halign={Gtk.Align.CENTER}
          valign={Gtk.Align.CENTER}
          visible={createComputed(() => !powered() && !!bt.adapter)}
        >
          <label class="bt-empty-icon" label="󰂲" />
          <label class="bt-empty-text" label="Bluetooth is off" />
          <label class="bt-empty-hint" label="Toggle ON to see devices" />
        </box>

      </box>
    </window>
  )
}
