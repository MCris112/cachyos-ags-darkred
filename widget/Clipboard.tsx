import app from "ags/gtk4/app"
import { Astal, Gtk, Gdk } from "ags/gtk4"
import { createState, createComputed, createEffect, For } from "ags"
import { execAsync } from "ags/process"
import GdkPixbuf from "gi://GdkPixbuf"

interface ItemProps {
  id: string
  content: string
  onSelect: () => void
  isFirst: boolean
  setFirstRef: (btn: Gtk.Button) => void
  entryRef: Gtk.Entry | null
}

function ClipboardItemRow({ id, content, onSelect, isFirst, setFirstRef, entryRef }: ItemProps) {
  const isImage = content.startsWith("[[ binary image")
  const [pixbuf, setPixbuf] = createState<GdkPixbuf.Pixbuf | null>(null)

  if (isImage && !pixbuf()) {
    const cachePath = `/tmp/cliphist_thumb_${id}.png`
    execAsync(["bash", "-c", `if [ ! -f "${cachePath}" ]; then cliphist decode ${id} > "${cachePath}"; fi`])
      .then(() => {
        try {
          // Load and scale the image using GdkPixbuf to fit the preview slot
          const pb = GdkPixbuf.Pixbuf.new_from_file_at_scale(cachePath, 80, 44, true)
          setPixbuf(pb)
        } catch (e) {
          console.error("Failed to load GdkPixbuf for clipboard item " + id + ":", e)
        }
      })
      .catch(console.error)
  }

  // Clean text spacing for clean preview
  const cleanedContent = isImage ? "Copied Image" : content.replace(/\s+/g, " ").trim()

  return (
    <button
      class="clip-item"
      onClicked={onSelect}
      $={self => {
        if (isFirst) setFirstRef(self)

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
      <box spacing={14} valign={Gtk.Align.CENTER}>
        <Gtk.Image icon_name={isImage ? "image-x-generic-symbolic" : "edit-copy-symbolic"} />
        <box orientation={Gtk.Orientation.VERTICAL} spacing={2} hexpand>
          <label 
            class="clip-text" 
            label={cleanedContent} 
            halign={Gtk.Align.START} 
            wrap={true}
            max_width_chars={45}
            ellipsize={3} // End
          />
          <label 
            class="clip-meta" 
            label={`ID: ${id} • ${isImage ? "Image" : "Text"}`} 
            halign={Gtk.Align.START} 
          />
        </box>
        {isImage && (
          <box class="clip-thumb-container" overflow={Gtk.Overflow.HIDDEN}>
            <Gtk.Image 
              $={self => {
                createEffect(() => {
                  const pb = pixbuf()
                  if (pb) self.set_from_pixbuf(pb)
                })
              }}
            />
          </box>
        )}
      </box>
    </button>
  )
}

export default function Clipboard() {
  const [query, setQuery] = createState("")
  const [items, setItems] = createState<{ id: string, content: string }[]>([])

  // Refresh clipboard history from cliphist
  function refreshClipboard() {
    execAsync("cliphist list")
      .then(out => {
        const lines = out.split("\n").filter(l => l.trim().length > 0)
        const parsed = lines.map(line => {
          const parts = line.split("\t")
          return {
            id: parts[0],
            content: parts.slice(1).join("\t"),
          }
        })
        setItems(parsed)
      })
      .catch(err => {
        console.error("Failed to load cliphist list:", err)
        setItems([])
      })
  }

  // Filter clipboard items based on query
  const filteredList = createComputed(() => {
    const q = query().toLowerCase().trim()
    const allItems = items()
    if (!q) return allItems
    return allItems.filter(item => item.content.toLowerCase().includes(q))
  })

  let entryRef: Gtk.Entry | null = null
  let firstBtnRef: Gtk.Button | null = null

  return (
    <window
      name="clipboard"
      visible={false}
      keymode={Astal.Keymode.EXCLUSIVE}
      anchor={Astal.WindowAnchor.NONE}
      class="clipboard-window"
      application={app}
      $={self => {
        // Refresh items and grab focus when window opens
        self.connect("notify::visible", () => {
          if (self.visible) {
            refreshClipboard()
            entryRef?.grab_focus()
          } else {
            setQuery("")
          }
        })

        // Close on Escape key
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
      <box orientation={Gtk.Orientation.VERTICAL} class="clipboard-container">
        {/* Search header bar */}
        <box class="search-box" spacing={8} valign={Gtk.Align.CENTER}>
          <label class="search-icon" label="󰍉" />
          <Gtk.Entry
            hexpand
            placeholder_text="Search Clipboard History..."
            $={self => {
              entryRef = self
              
              self.connect("changed", () => {
                setQuery(self.text)
              })

              self.connect("activate", () => {
                const currentList = filteredList()
                if (currentList.length > 0) {
                  const item = currentList[0]
                  execAsync(["bash", "-c", `cliphist decode ${item.id} | wl-copy`])
                    .then(() => {
                      const win = app.get_window("clipboard")
                      if (win) win.visible = false
                    })
                    .catch(console.error)
                }
              })

              const entryKeyController = new Gtk.EventControllerKey()
              entryKeyController.connect("key-pressed", (_, keyval) => {
                if (keyval === 65364) { // Down Arrow
                  firstBtnRef?.grab_focus()
                  return true
                }
                return false
              })
              self.add_controller(entryKeyController)
            }}
          />
        </box>

        {/* Scrollable list window */}
        <Gtk.ScrolledWindow
          hscrollbar_policy={Gtk.PolicyType.NEVER}
          vscrollbar_policy={Gtk.PolicyType.AUTOMATIC}
          propagate_natural_height={true}
          max_content_height={400}
          min_content_width={480}
          class="results-scroll"
        >
          <box orientation={Gtk.Orientation.VERTICAL} class="results-container" spacing={6}>
            <For each={filteredList}>
              {(item, index) => (
                <ClipboardItemRow
                  id={item.id}
                  content={item.content}
                  isFirst={index === 0}
                  setFirstRef={btn => { firstBtnRef = btn }}
                  entryRef={entryRef}
                  onSelect={() => {
                    execAsync(["bash", "-c", `cliphist decode ${item.id} | wl-copy`])
                      .then(() => {
                        const win = app.get_window("clipboard")
                        if (win) win.visible = false
                      })
                      .catch(console.error)
                  }}
                />
              )}
            </For>
          </box>
        </Gtk.ScrolledWindow>
      </box>
    </window>
  )
}
