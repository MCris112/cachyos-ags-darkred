import app from "ags/gtk4/app"
import { Astal, Gtk, Gdk } from "ags/gtk4"
import Apps from "gi://AstalApps"
import { createState, createComputed, For } from "ags"

export default function AppLauncher() {
  const apps = new Apps.Apps()
  const [query, setQuery] = createState("")

  // Filter apps dynamically based on search query
  const list = createComputed(() => {
    const text = query().trim()
    return apps.fuzzy_query(text)
  })

  // Grab handle references to focus the search box when visible
  let entryRef: Gtk.Entry | null = null
  let listRef: Gtk.Box | null = null

  return (
    <window
      name="applauncher"
      visible={false}
      // Exclusive grabs keyboard focus immediately upon visibility
      keymode={Astal.Keymode.EXCLUSIVE}
      anchor={Astal.WindowAnchor.NONE}
      class="applauncher-window"
      application={app}
      $={self => {
        // Focus search entry when window becomes visible, and clear query when closed
        self.connect("notify::visible", () => {
          if (self.visible) {
            entryRef?.grab_focus()
          } else {
            if (entryRef) entryRef.text = ""
            setQuery("")
          }
        })

        // Dismiss the window when pressing Escape key (Keyval 65307)
        const keyController = new Gtk.EventControllerKey()
        keyController.connect("key-pressed", (_, keyval) => {
          if (keyval === 65307) {
            self.visible = false
            return true
          }
          return false
        })
        self.add_controller(keyController)
      }}
    >
      <box orientation={Gtk.Orientation.VERTICAL} class="applauncher-container">
        {/* Search Input Bar */}
        <box class="search-box" spacing={8} valign={Gtk.Align.CENTER}>
          <label class="search-icon" label="󰍉" />
          <Gtk.Entry
            hexpand
            placeholder_text="Search Applications..."
            $={self => {
              entryRef = self
              // Update state when text changes
              self.connect("changed", () => {
                setQuery(self.text)
              })
              // Launch first application when pressing Enter
              self.connect("activate", () => {
                const currentList = list()
                if (currentList.length > 0) {
                  currentList[0].launch()
                  const win = app.get_window("applauncher")
                  if (win) win.visible = false
                }
              })
              // Keyboard navigation: Down Arrow moves focus to the first item in the list
              const entryKeyController = new Gtk.EventControllerKey()
              entryKeyController.connect("key-pressed", (_, keyval) => {
                if (keyval === 65364) { // Down Arrow
                  const first = listRef?.get_first_child()
                  if (first) {
                    first.grab_focus()
                    return true
                  }
                }
                return false
              })
              self.add_controller(entryKeyController)
            }}
          />
        </box>

        {/* Scrollable Results List */}
        <Gtk.ScrolledWindow
          hscrollbar_policy={Gtk.PolicyType.NEVER}
          vscrollbar_policy={Gtk.PolicyType.AUTOMATIC}
          propagate_natural_height={true}
          max_content_height={400}
          class="results-scroll"
        >
          <box 
            orientation={Gtk.Orientation.VERTICAL} 
            class="results-container" 
            spacing={6}
            $={self => { listRef = self }}
          >
            <For each={list}>
              {(appItem) => (
                <button
                  class="app-item"
                  onClicked={() => {
                    appItem.launch()
                    const win = app.get_window("applauncher")
                    if (win) win.visible = false
                  }}
                  $={self => {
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
                        } else {
                          entryRef?.grab_focus()
                        }
                        return true
                      }
                      return false
                    })
                    self.add_controller(btnController)
                  }}
                >
                  <box spacing={12} valign={Gtk.Align.CENTER}>
                    <Gtk.Image icon_name={appItem.icon_name || "application-x-executable"} />
                    <box orientation={Gtk.Orientation.VERTICAL} spacing={2}>
                      <label class="app-name" label={appItem.name} halign={Gtk.Align.START} />
                      {appItem.description && (
                        <label class="app-description" label={appItem.description} halign={Gtk.Align.START} />
                      )}
                    </box>
                  </box>
                </button>
              )}
            </For>
          </box>
        </Gtk.ScrolledWindow>
      </box>
    </window>
  )
}
