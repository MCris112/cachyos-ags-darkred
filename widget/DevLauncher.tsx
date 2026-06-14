import app from "ags/gtk4/app"
import { Astal, Gtk, Gdk } from "ags/gtk4"
import { createComputed, createEffect } from "ags"
import { execAsync } from "ags/process"
import { createPoll } from "ags/time"

export default function DevLauncher() {
  // Real-time polls for system metrics (CPU and Memory usage)
  const cpuPercent = createPoll("0%", 2000, "/home/mcris112/.config/ags/widget/stats.sh cpu")
  const ramPercent = createPoll("0%", 2000, "/home/mcris112/.config/ags/widget/stats.sh ram")

  const cpuFraction = createComputed(() => {
    const pct = parseFloat(cpuPercent().replace("%", ""))
    return isNaN(pct) ? 0 : pct / 100
  })

  const ramFraction = createComputed(() => {
    const pct = parseFloat(ramPercent().replace("%", ""))
    return isNaN(pct) ? 0 : pct / 100
  })

  // Developer quick-launch programs
  const devApps = [
    {
      name: "Antigravity IDE",
      icon: "antigravity-ide",
      description: "Workspace code editor",
      cmd: "gtk-launch antigravity-ide",
    },
    {
      name: "PhpStorm",
      icon: "/opt/phpstorm/bin/phpstorm.svg",
      description: "PHP & Web IDE",
      cmd: "/opt/phpstorm/bin/phpstorm",
    },
    {
      name: "Meld Diff Tool",
      icon: "org.gnome.Meld",
      description: "Visual file diff inspector",
      cmd: "gtk-launch org.gnome.Meld",
    },
    {
      name: "Kitty Terminal",
      icon: "kitty",
      description: "GPU accelerated terminal emulator",
      cmd: "gtk-launch kitty",
    },
    {
      name: "Brave Browser",
      icon: "brave-browser",
      description: "Web browser environment",
      cmd: "gtk-launch brave-browser",
    },
  ]

  let firstBtnRef: Gtk.Button | null = null
  let entryRef: Gtk.Widget | null = null // placeholder for future search features

  return (
    <window
      name="devlauncher"
      visible={false}
      keymode={Astal.Keymode.EXCLUSIVE}
      anchor={Astal.WindowAnchor.NONE}
      class="devlauncher-window"
      application={app}
      $={self => {
        // Focus the first development launcher button when window opens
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
      <box orientation={Gtk.Orientation.HORIZONTAL} class="devlauncher-container" spacing={24}>
        {/* Left Pane: Development Programs Launcher */}
        <box orientation={Gtk.Orientation.VERTICAL} class="left-pane" spacing={14} valign={Gtk.Align.CENTER}>
          <label class="pane-title" label="DEVELOPMENT PROGRAMS" halign={Gtk.Align.START} />
          
          <box orientation={Gtk.Orientation.VERTICAL} class="apps-grid" spacing={8}>
            {devApps.map((item, index) => (
              <button
                class="dev-app-item"
                onClicked={() => {
                  execAsync(item.cmd).catch(console.error)
                  const win = app.get_window("devlauncher")
                  if (win) win.visible = false
                }}
                $={self => {
                  if (index === 0) firstBtnRef = self
                  
                  const btnController = new Gtk.EventControllerKey()
                  btnController.connect("key-pressed", (_, keyval) => {
                    if (keyval === 65364) { // Down Arrow
                      const next = self.get_next_sibling()
                      if (next) {
                        next.grab_focus()
                        return true
                      }
                    } else if (keyval === 65362) { // Up Arrow
                      const prev = self.get_prev_sibling()
                      if (prev) {
                        prev.grab_focus()
                        return true
                      }
                    }
                    return false
                  })
                  self.add_controller(btnController)
                }}
              >
                <box spacing={14} valign={Gtk.Align.CENTER}>
                  <Gtk.Image
                    icon_name={!item.icon.startsWith("/") ? item.icon : undefined}
                    file={item.icon.startsWith("/") ? item.icon : undefined}
                  />
                  <box orientation={Gtk.Orientation.VERTICAL} spacing={2}>
                    <label class="dev-app-name" label={item.name} halign={Gtk.Align.START} />
                    <label class="dev-app-desc" label={item.description} halign={Gtk.Align.START} />
                  </box>
                </box>
              </button>
            ))}
          </box>
        </box>

        {/* Vertical Separator */}
        <box class="panel-separator" />

        {/* Right Pane: System Monitor HUD & Toggles */}
        <box orientation={Gtk.Orientation.VERTICAL} class="right-pane" spacing={16} valign={Gtk.Align.FILL}>
          <label class="pane-title" label="DEVELOPER HUD & STATS" halign={Gtk.Align.START} />
          
          {/* Metrics (CPU / Memory) */}
          <box orientation={Gtk.Orientation.VERTICAL} class="metrics-container" spacing={12}>
            {/* CPU Meter */}
            <box orientation={Gtk.Orientation.VERTICAL} spacing={4}>
              <box class="metric-header">
                <label class="metric-label" label="CPU LOAD" halign={Gtk.Align.START} hexpand />
                <label class="metric-value" label={cpuPercent} halign={Gtk.Align.END} />
              </box>
              <Gtk.LevelBar
                min_value={0}
                max_value={1}
                $={self => {
                  createEffect(() => {
                    self.set_value(cpuFraction())
                  })
                }}
              />
            </box>

            {/* RAM Meter */}
            <box orientation={Gtk.Orientation.VERTICAL} spacing={4}>
              <box class="metric-header">
                <label class="metric-label" label="MEM USAGE" halign={Gtk.Align.START} hexpand />
                <label class="metric-value" label={ramPercent} halign={Gtk.Align.END} />
              </box>
              <Gtk.LevelBar
                min_value={0}
                max_value={1}
                $={self => {
                  createEffect(() => {
                    self.set_value(ramFraction())
                  })
                }}
              />
            </box>
          </box>

          {/* Quick Folder Shortcuts */}
          <box orientation={Gtk.Orientation.VERTICAL} class="shortcuts-container" spacing={8}>
            <label class="shortcuts-title" label="CONFIG DIRECTORIES" halign={Gtk.Align.START} />
            <box spacing={8}>
              <button
                class="shortcut-btn"
                hexpand
                onClicked={() => {
                  execAsync("kitty --directory ~/.config/ags").catch(console.error)
                  const win = app.get_window("devlauncher")
                  if (win) win.visible = false
                }}
              >
                <box spacing={6} halign={Gtk.Align.CENTER}>
                  <label label="󱧼" />
                  <label label="AGS Config" />
                </box>
              </button>
              <button
                class="shortcut-btn"
                hexpand
                onClicked={() => {
                  execAsync("kitty --directory ~/.config/hypr").catch(console.error)
                  const win = app.get_window("devlauncher")
                  if (win) win.visible = false
                }}
              >
                <box spacing={6} halign={Gtk.Align.CENTER}>
                  <label label="󱧼" />
                  <label label="Hypr Config" />
                </box>
              </button>
            </box>
          </box>

          {/* Programmatic Terminal Monitor Output */}
          <box orientation={Gtk.Orientation.VERTICAL} class="console-box" vexpand spacing={2}>
            <label class="console-text" label="> SYSTEM STATS: MONITOR ACTIVE" halign={Gtk.Align.START} />
            <label class="console-text" label="> PLATFORM: CACHYOS (ARCH LINUX)" halign={Gtk.Align.START} />
            <label class="console-text" label="> GRAPHICS ENGINE: HYPRLAND" halign={Gtk.Align.START} />
            <label class="console-text text-highlight" label="> DEVLHUD READY." halign={Gtk.Align.START} />
          </box>
        </box>
      </box>
    </window>
  )
}
