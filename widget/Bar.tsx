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

export default function Bar(gdkmonitor: Gdk.Monitor) {
  const { TOP, LEFT, RIGHT } = Astal.WindowAnchor

  return (
    <window
      visible
      name="bar"
      class="Bar"
      gdkmonitor={gdkmonitor}
      exclusivity={Astal.Exclusivity.EXCLUSIVE}
      anchor={TOP | LEFT | RIGHT}
      application={app}
    >
      <centerbox cssName="centerbox">
        <box $type="start" class="start-container">
          <Workspaces />
          <ClientTitle />
        </box>
        
        <box $type="center" class="center-container">
          <Clock />
        </box>
        
        <box $type="end" class="end-container">
          <SysTray />
          <NetworkIndicator />
          <Volume />
          <BatteryIndicator />
          <PowerMenu />
        </box>
      </centerbox>
    </window>
  )
}
