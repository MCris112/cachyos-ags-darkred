import app from "ags/gtk4/app"
import style from "./style.scss"
import Bar from "./widget/Bar"
import { PowerMenuWindow } from "./widget/PowerMenu"
import AppLauncher from "./widget/AppLauncher"
import DevLauncher from "./widget/DevLauncher"

app.start({
  css: style,
  main() {
    app.get_monitors().map(Bar)
    PowerMenuWindow()
    AppLauncher()
    DevLauncher()
  },
})
