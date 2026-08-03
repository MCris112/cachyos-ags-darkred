import app from "ags/gtk4/app"
import { Astal, Gtk, Gdk } from "ags/gtk4"
import Workspaces from "./Workspaces"
import ClientTitle from "./ClientTitle"
import Clock from "./Clock"
import Volume from "./Volume"
import NetworkIndicator from "./Network"
import BatteryIndicator from "./Battery"
import SysTray from "./SysTray"
import { PowerMenu } from "./PowerMenu"
import { BluetoothButton } from "./Bluetooth"
import Hyprland from "gi://AstalHyprland"
import { createState, createComputed } from "ags"

const hypr = Hyprland.get_default()

// Global reactive state to track fullscreen status across all monitors
const [isFullscreenState, setIsFullscreenState] = createState(
  hypr && hypr.focused_client ? !!hypr.focused_client.fullscreen : false
)

// Direct connection to Hyprland IPC event socket for reliable updates
if (hypr) {
  hypr.connect("event", (self, name, val) => {
    if (name === "fullscreen") {
      setIsFullscreenState(val === "1")
    } else if (name === "activewindow" || name === "activewindowv2") {
      const client = hypr.focused_client
      setIsFullscreenState(client ? !!client.fullscreen : false)
    }
  })
}

export default function Bar(
  gdkmonitor: Gdk.Monitor,
  hovered: () => boolean = () => false,
  setHovered: (val: boolean) => void = () => {}
) {
  const { TOP, LEFT, RIGHT } = Astal.WindowAnchor

  const isVisible = createComputed(() => {
    if (!isFullscreenState()) return true
    return hovered()
  })

  const exclusivity = createComputed(() => {
    return isFullscreenState() ? Astal.Exclusivity.NONE : Astal.Exclusivity.EXCLUSIVE
  })

  const layer = createComputed(() => {
    return isFullscreenState() ? Astal.Layer.OVERLAY : Astal.Layer.TOP
  })

  return (
    <window
      visible={isVisible}
      name="bar"
      class="Bar"
      gdkmonitor={gdkmonitor}
      exclusivity={exclusivity}
      layer={layer}
      anchor={TOP | LEFT | RIGHT}
      application={app}
    >
      <centerbox 
        cssName="centerbox"
        $={self => {
          const motion = new Gtk.EventControllerMotion()
          motion.connect("leave", () => {
            if (isFullscreenState()) {
              setHovered(false)
            }
          })
          self.add_controller(motion)
        }}
      >
        <box $type="start" class="start-container">
          <Workspaces />
          <ClientTitle />
        </box>
        
        <box $type="center" class="center-container">
          <Clock />
        </box>
        
        <box $type="end" class="end-container">
          <SysTray />
          <BluetoothButton />
          <NetworkIndicator />
          <Volume />
          <BatteryIndicator />
          <PowerMenu />
        </box>
      </centerbox>
    </window>
  )
}

export function BarTrigger(
  gdkmonitor: Gdk.Monitor,
  hovered: () => boolean,
  setHovered: (val: boolean) => void
) {
  const { TOP, LEFT, RIGHT } = Astal.WindowAnchor

  const isVisible = createComputed(() => {
    return isFullscreenState() && !hovered()
  })

  return (
    <window
      name="bar-trigger"
      class="bar-trigger"
      gdkmonitor={gdkmonitor}
      exclusivity={Astal.Exclusivity.NONE}
      layer={Astal.Layer.OVERLAY}
      anchor={TOP | LEFT | RIGHT}
      application={app}
      visible={isVisible}
    >
      <box 
        class="trigger-area" 
        $={self => {
          const motion = new Gtk.EventControllerMotion()
          motion.connect("enter", () => {
            setHovered(true)
          })
          self.add_controller(motion)
        }}
      />
    </window>
  )
}
