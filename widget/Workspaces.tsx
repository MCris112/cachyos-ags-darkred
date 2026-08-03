import { Gtk } from "ags/gtk4"
import Hyprland from "gi://AstalHyprland"
import { createBinding, createComputed, createState } from "ags"
import { execAsync } from "ags/process"

function HyprlandWorkspaces({ hypr }: { hypr: any }) {
  const focusedWorkspace = createBinding(hypr, "focusedWorkspace")
  const workspaces = createBinding(hypr, "workspaces")
  
  const ids = [1, 2, 3, 4, 5, 6, 7]
  
  return (
    <box class="workspaces">
      {ids.map(id => {
        const className = createComputed(() => {
          const focused = focusedWorkspace()
          const list = workspaces()
          
          const isActive = focused && focused.id === id
          const isOccupied = list ? list.some((ws: any) => ws.id === id) : false
          
          if (isActive) return "workspace-btn active"
          if (isOccupied) return "workspace-btn occupied"
          return "workspace-btn empty"
        })
        
        return (
          <button
            class={className}
            onClicked={() => {
              execAsync(`hyprctl dispatch "hl.dsp.focus({ workspace = ${id} })"`).catch(err => {
                console.error(`Failed to switch to workspace ${id}:`, err)
              })
            }}
          >
            <box class="workspace-dot" />
          </button>
        )
      })}
    </box>
  )
}

function NiriWorkspaces() {
  const ids = [1, 2, 3, 4, 5, 6, 7]
  const [activeWs, setActiveWs] = createState(1)
  
  return (
    <box class="workspaces">
      {ids.map(id => {
        const className = createComputed(() => {
          return activeWs() === id ? "workspace-btn active" : "workspace-btn occupied"
        })
        
        return (
          <button
            class={className}
            onClicked={() => {
              setActiveWs(id)
              execAsync(`niri msg action focus-workspace ${id}`).catch(err => {
                console.error(`Failed to switch Niri workspace ${id}:`, err)
              })
            }}
          >
            <box class="workspace-dot" />
          </button>
        )
      })}
    </box>
  )
}

export default function Workspaces() {
  const hypr = Hyprland.get_default()
  if (hypr) {
    return <HyprlandWorkspaces hypr={hypr} />
  }
  return <NiriWorkspaces />
}
