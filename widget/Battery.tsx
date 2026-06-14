import Battery from "gi://AstalBattery"
import { createBinding, createComputed } from "ags"

export default function BatteryIndicator() {
  const battery = Battery.get_default()
  
  if (!battery) {
    return null
  }

  const percentage = createBinding(battery, "percentage")
  const charging = createBinding(battery, "charging")
  const isPresent = createBinding(battery, "isPresent")

  const icon = createComputed(() => {
    let icon = "󰂎"
    const percent = Math.round(percentage() * 100)
    const isCharging = charging()
    
    if (isCharging) {
      icon = "󰂄"
    } else {
      if (percent > 90) icon = "󰁹"
      else if (percent > 80) icon = "󰂂"
      else if (percent > 70) icon = "󰂁"
      else if (percent > 60) icon = "󰂀"
      else if (percent > 50) icon = "󰁿"
      else if (percent > 40) icon = "󰁾"
      else if (percent > 30) icon = "󰁽"
      else if (percent > 20) icon = "󰁼"
      else if (percent > 10) icon = "󰁻"
      else icon = "󰁺"
    }
    return icon
  })

  const text = createComputed(() => {
    return `${Math.round(percentage() * 100)}%`
  })

  const className = createComputed(() => {
    const isCharging = charging()
    const percent = Math.round(percentage() * 100)
    if (isCharging) return "battery-widget charging"
    if (percent <= 20) return "battery-widget low"
    return "battery-widget"
  })

  return (
    <box 
      class={className}
      visible={isPresent}
    >
      <label class="battery-icon" label={icon} />
      <label class="battery-text" label={text} />
    </box>
  )
}
