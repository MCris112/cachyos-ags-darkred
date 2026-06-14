import { Gtk } from "ags/gtk4"
import Wp from "gi://AstalWp"
import { createBinding, createComputed, createEffect } from "ags"
import { execAsync } from "ags/process"
import MusicVisualizer from "./MusicVisualizer"

export default function Volume() {
  const wp = Wp.get_default()
  const speaker = wp ? wp.get_default_speaker() : null
  
  if (!speaker) {
    return (
      <box class="volume-widget">
        <label class="volume-icon" label="󰝟" />
        <label class="volume-text" label="0%" />
      </box>
    )
  }

  const volume = createBinding(speaker, "volume")
  const mute = createBinding(speaker, "mute")

  const icon = createComputed(() => {
    if (mute()) return "󰝟"
    const vol = Math.round(volume() * 100)
    if (vol === 0) return "󰝟"
    if (vol < 30) return "󰕿"
    if (vol < 70) return "󰖀"
    return "󰕾"
  })

  const text = createComputed(() => {
    return `${Math.round(volume() * 100)}%`
  })

  return (
    <menubutton 
      class="volume-widget"
      $={self => {
        const scroll = new Gtk.EventControllerScroll({
          flags: Gtk.EventControllerScrollFlags.VERTICAL
        })
        scroll.connect("scroll", (_, dx, dy) => {
          if (dy > 0) {
            speaker.volume = Math.max(0, speaker.volume - 0.02)
          } else if (dy < 0) {
            speaker.volume = Math.min(1, speaker.volume + 0.02)
          }
        })
        self.add_controller(scroll)
      }}
    >
      <box class="volume-btn-content">
        <label class="volume-icon" label={icon} />
        <label class="volume-text" label={text} />
      </box>
      
      <popover class="volume-popover">
        <box orientation={Gtk.Orientation.HORIZONTAL} spacing={12} class="volume-popover-row" valign={Gtk.Align.CENTER}>
          <box class="volume-popover-gif-container" valign={Gtk.Align.CENTER}>
            <MusicVisualizer />
          </box>
          
          <box orientation={Gtk.Orientation.VERTICAL} class="volume-popover-container" spacing={8} halign={Gtk.Align.CENTER}>
            <Gtk.Scale
              vexpand
              orientation={Gtk.Orientation.VERTICAL}
              inverted
              $={self => {
                // 1. Set the range bounds first so GTK doesn't clamp the fractional value
                self.set_range(0, 1)
                self.set_increments(0.02, 0.1)
                self.set_draw_value(false)
                
                // 2. Apply initial and reactive values
                createEffect(() => {
                  const val = volume()
                  self.set_value(val)
                })

                // 3. Connect drag slider signal
                self.connect("change-value", (_, scrollType, value) => {
                  speaker.volume = value
                  return false
                })
              }}
            />
            
            <button
              class="volume-popover-mute-btn"
              onClicked={() => {
                speaker.mute = !speaker.mute
              }}
            >
              <label class="volume-icon" label={icon} />
            </button>
            
            <label class="volume-text" label={text} />
            
            <button
              class="advanced-mixer-btn"
              onClicked={() => {
                execAsync("pavucontrol").catch(console.error)
              }}
            >
              <label label="󰓃" class="mixer-icon" />
            </button>
          </box>
        </box>
      </popover>
    </menubutton>
  )
}
