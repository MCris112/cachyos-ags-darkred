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
  let firstBtnRef: Gtk.Button | null = null

  return (
    <window
      name="powermenu"
      visible={false}
      keymode={Astal.Keymode.EXCLUSIVE}
      anchor={Astal.WindowAnchor.NONE}
      class="powermenu-window"
      application={app}
      $={self => {
        // Focus the first button when window opens
        self.connect("notify::visible", () => {
          if (self.visible) {
            firstBtnRef?.grab_focus()
          }
        })

        // Dismiss the window when pressing Escape key
        const keyController = new Gtk.EventControllerKey()
        keyController.connect("key-pressed", (_, keyval) => {
          if (keyval === 65307) { // Escape
            self.visible = false
            return true
          }
          return false
        })
        self.add_controller(keyController)
      }}
    >
      <box 
        orientation={Gtk.Orientation.HORIZONTAL}
        class="powermenu-container"
        spacing={16}
      >
        <button
          class="power-btn shutdown"
          onClicked={() => {
            const win = app.get_window("powermenu")
            if (win) win.visible = false
            execAsync("systemctl poweroff")
          }}
          $={self => {
            firstBtnRef = self
            const btnController = new Gtk.EventControllerKey()
            btnController.connect("key-pressed", (_, keyval) => {
              if (keyval === 65363) { // Right Arrow
                self.get_next_sibling()?.grab_focus()
                return true
              }
              return false
            })
            self.add_controller(btnController)
          }}
        >
          <box orientation={Gtk.Orientation.VERTICAL} spacing={10} halign={Gtk.Align.CENTER}>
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
          $={self => {
            const btnController = new Gtk.EventControllerKey()
            btnController.connect("key-pressed", (_, keyval) => {
              if (keyval === 65363) { // Right Arrow
                self.get_next_sibling()?.grab_focus()
                return true
              } else if (keyval === 65361) { // Left Arrow
                self.get_prev_sibling()?.grab_focus()
                return true
              }
              return false
            })
            self.add_controller(btnController)
          }}
        >
          <box orientation={Gtk.Orientation.VERTICAL} spacing={10} halign={Gtk.Align.CENTER}>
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
          $={self => {
            const btnController = new Gtk.EventControllerKey()
            btnController.connect("key-pressed", (_, keyval) => {
              if (keyval === 65363) { // Right Arrow
                self.get_next_sibling()?.grab_focus()
                return true
              } else if (keyval === 65361) { // Left Arrow
                self.get_prev_sibling()?.grab_focus()
                return true
              }
              return false
            })
            self.add_controller(btnController)
          }}
        >
          <box orientation={Gtk.Orientation.VERTICAL} spacing={10} halign={Gtk.Align.CENTER}>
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
                execAsync("niri msg action quit").catch(() => {
                  execAsync("killall Hyprland || killall niri").catch(console.error)
                })
              })
            })
          }}
          $={self => {
            const btnController = new Gtk.EventControllerKey()
            btnController.connect("key-pressed", (_, keyval) => {
              if (keyval === 65361) { // Left Arrow
                self.get_prev_sibling()?.grab_focus()
                return true
              }
              return false
            })
            self.add_controller(btnController)
          }}
        >
          <box orientation={Gtk.Orientation.VERTICAL} spacing={10} halign={Gtk.Align.CENTER}>
            <label label="󰍃" class="power-icon" />
            <label label="Log Out" class="power-label" />
          </box>
        </button>
      </box>
    </window>
  )
}
