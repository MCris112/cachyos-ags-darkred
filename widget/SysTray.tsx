import { Gtk } from "ags/gtk4"
import Tray from "gi://AstalTray"
import { createBinding } from "ags"

export default function SysTray() {
  const tray = Tray.get_default()
  if (!tray) return null

  const items = createBinding(tray, "items")

  return (
    <box class="system-tray">
      {items.as(list => {
        if (!list) return []
        return list.map(item => {
          const gicon = createBinding(item, "gicon")
          const iconName = createBinding(item, "iconName")
          const tooltip = createBinding(item, "tooltipMarkup")

          return (
            <button
              class="tray-item"
              onClicked={() => {
                item.activate(0, 0)
              }}
              tooltipMarkup={tooltip}
            >
              {gicon.as(g => g ? (
                <Gtk.Image gicon={g} />
              ) : (
                <Gtk.Image iconName={iconName.as(name => name || "image-missing")} />
              ))}
            </button>
          )
        })
      })}
    </box>
  )
}
