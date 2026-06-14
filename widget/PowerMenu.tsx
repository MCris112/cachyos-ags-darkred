import app from "ags/gtk4/app"
import { Astal, Gtk, Gdk } from "ags/gtk4"
import { execAsync } from "ags/process"

// The button on the bar
export function PowerMenu() {
  return (
    <button
      class="powermenu-btn"
      onClicked={() => app.toggle_window("powermenu")}
    >
      <label label="" />
    </button>
  )
}

// The popup window
export function PowerMenuWindow() {
  const { TOP, RIGHT } = Astal.WindowAnchor
  
  return (
    <window
      name="powermenu"
      visible={false}
      anchor={TOP | RIGHT}
      class="powermenu-window"
      application={app}
    >
      <box 
        orientation={Gtk.Orientation.VERTICAL}
        class="powermenu-container"
        $={self => {
          const motion = new Gtk.EventControllerMotion()
          motion.connect("leave", () => {
            const win = app.get_window("powermenu")
            if (win) win.visible = false
          })
          self.add_controller(motion)
        }}
      >
        <button
          class="power-btn shutdown"
          onClicked={() => {
            const win = app.get_window("powermenu")
            if (win) win.visible = false
            execAsync("systemctl poweroff")
          }}
        >
          <box>
            <label label="󰐥" class="power-icon" />
            <label label="Shutdown" class="power-label" />
          </box>
        </button>
        <button
          class="power-btn reboot"
          onClicked={() => {
            const win = app.get_window("powermenu")
            if (win) win.visible = false
            execAsync("systemctl reboot")
          }}
        >
          <box>
            <label label="󰜉" class="power-icon" />
            <label label="Reboot" class="power-label" />
          </box>
        </button>
        <button
          class="power-btn suspend"
          onClicked={() => {
            const win = app.get_window("powermenu")
            if (win) win.visible = false
            execAsync("systemctl suspend")
          }}
        >
          <box>
            <label label="󰤄" class="power-icon" />
            <label label="Suspend" class="power-label" />
          </box>
        </button>
        <button
          class="power-btn logout"
          onClicked={() => {
            const win = app.get_window("powermenu")
            if (win) win.visible = false
            execAsync('hyprctl dispatch "hl.dsp.exit()"').catch(() => {
              execAsync("hyprctl dispatch exit").catch(() => {
                execAsync("killall Hyprland").catch(console.error)
              })
            })
          }}
        >
          <box>
            <label label="󰍃" class="power-icon" />
            <label label="Log Out" class="power-label" />
          </box>
        </button>
      </box>
    </window>
  )
}
