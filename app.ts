import app from "ags/gtk4/app"
import style from "./style.scss"
import Bar, { BarTrigger } from "./widget/Bar"
import { PowerMenuWindow } from "./widget/PowerMenu"
import AppLauncher from "./widget/AppLauncher"
import DevLauncher from "./widget/DevLauncher"
import Clipboard from "./widget/Clipboard"
import BluetoothPanel from "./widget/Bluetooth"
import { createState } from "ags"

app.start({
  css: style,
  main() {
    app.get_monitors().map(monitor => {
      const [hovered, setHovered] = createState(false)
      Bar(monitor, hovered, setHovered)
      BarTrigger(monitor, hovered, setHovered)
    })
    PowerMenuWindow()
    AppLauncher()
    DevLauncher()
    Clipboard()
    BluetoothPanel()
  },
})
