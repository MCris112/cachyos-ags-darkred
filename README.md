# Cyber-Red Modular AGS v2 Status Bar & Desktop Widgets

A premium, highly customized Wayland status bar and widget environment built using **Aylur's GTK Shell v2 (Astal)**, **TypeScript + TSX**, and **SCSS**. It features a modern dark-red glassmorphic theme, responsive animations, and fully interactive utility dropdowns.

---

## 🌟 Key Features

1. **Floating Glassmorphic Bar**: A floating top bar with dynamic window title truncation, workspace indicator dots, and interactive pills. Includes a Wayland-native **Fullscreen Auto-Hide Trigger** that slides the bar out of view when active client windows go fullscreen, revealing it only when the mouse hovers at the top 2px screen edge.
2. **Music Playback GIF Visualizer**: Integrated inside the Volume popover, it runs a frame-cycling animation engine using a vertical GIF (`kasane-teto-utau.gif`). Frame-cycling is managed in memory via pre-extracted PNGs and play status checks, eliminating GJS GIF-engine memory leaks.
3. **Interactive Calendar & Clock**: Clicking the center clock pill launches a digital clock display with real-time seconds, along with a navigation-enabled monthly calendar grid highlighting the current day.
4. **Quick Connections Popover**: Access hardware toggles for Wi-Fi and Bluetooth, see active device summaries, and launch terminal config tools (`nmtui` and `bluetoothctl`) inside Kitty terminal.
5. **Clipboard History Dialog**: Stores copying history, supports fuzzy search, decodes image thumbnails asynchronously in the background, and allows pasting items via arrow/mouse selection.
6. **Developer HUD & Tool Launcher**: Displays system resource meters (CPU & Memory loads), directory config shortcuts, and terminal-style console output.

---

## 🛠️ Installation & Setup Guide

To get all components functioning correctly, follow this step-by-step setup list:

### Step 1: Install System Dependencies

Open your terminal and install the required packages. Under **Arch Linux / CachyOS**, execute:

```bash
# 1. Install Aylur's GTK Shell (AGS) and the Astal Meta package (GObject Introspection Typelibs)
paru -S ags-git libastal-meta

# 2. Install background CLI utilities and helpers used by the widgets
sudo pacman -S cliphist wl-clipboard pavucontrol kitty imagemagick networkmanager bluez bluez-utils
```

*   `cliphist` & `wl-clipboard`: Clipboard manager backend.
*   `pavucontrol`: Advanced sound mixer panel.
*   `kitty`: Spawns terminal wrappers for quick configuration.
*   `imagemagick` (`magick` command): Decodes visualizer GIF frames.

### Step 2: Install Icon and Text Fonts

The status bar uses Nerd Fonts for glyphs and modern sans-serif typography for labels. Install them using Pacman:

```bash
sudo pacman -S ttf-meslo-nerd otf-fantasque-sans-mono-nerd ttf-inter
```
*Make sure to reload your font cache afterward by running `fc-cache -fv`.*

### Step 3: Enable Bluetooth & Network Daemons

Ensure the background system services are enabled and running:

```bash
sudo systemctl enable --now bluetooth
sudo systemctl enable --now NetworkManager
```

---

## ⚙️ Configuration & Keybindings

To make the widgets accessible via keyboard shortcuts in your window manager (e.g., **Hyprland**), append the following bindings to your configuration file:

### Hyprland Config (`~/.config/hypr/hyprland.conf`)

```ini

-- Requires playerctl
hl.bind("XF86AudioNext",  hl.dsp.exec_cmd("playerctl next"),       { locked = true })
hl.bind("XF86AudioPause", hl.dsp.exec_cmd("playerctl play-pause"), { locked = true })
hl.bind("XF86AudioPlay",  hl.dsp.exec_cmd("playerctl play-pause"), { locked = true })
hl.bind("XF86AudioPrev",  hl.dsp.exec_cmd("playerctl previous"),   { locked = true })
hl.bind("XF86PowerOff",   hl.dsp.exec_cmd("ags toggle powermenu"), { locked = true })

-- Toggle my custom launcher from ags:
hl.bind(mainMod .. " + TAB", hl.dsp.exec_cmd("ags toggle applauncher"))
hl.bind(mainMod .. " + space", hl.dsp.exec_cmd("ags toggle devlauncher"))
-- Reload AGS instantly
hl.bind(mainMod .. " + SHIFT + R", hl.dsp.exec_cmd("ags quit; ags run"))

-- Historial con widget nativo en AGS
hl.bind(mainMod .. " + SHIFT + V", hl.dsp.exec_cmd("ags toggle clipboard"))
```

---

## 🚀 Running the Status Bar

Start the status bar environment by running the launcher command in your terminal:

```bash
ags run --gtk 4
```

To reload or refresh the layout after making style adjustments:
```bash
ags -r
```

---

## 📂 Project Architecture

*   [app.ts](file:///home/mcris112/.config/ags/app.ts): Main setup file that builds and mounts windows.
*   [widget/](file:///home/mcris112/.config/ags/widget/):
    *   [Bar.tsx](file:///home/mcris112/.config/ags/widget/Bar.tsx): Assembles floating panel components and handles auto-hide listeners.
    *   [Clock.tsx](file:///home/mcris112/.config/ags/widget/Clock.tsx): Dynamic clock and monthly calendar popover.
    *   [Volume.tsx](file:///home/mcris112/.config/ags/widget/Volume.tsx): Vertically aligned scale and mute buttons.
    *   [MusicVisualizer.tsx](file:///home/mcris112/.config/ags/widget/MusicVisualizer.tsx): Extracted frame-rendering engine for the visualizer.
    *   [Network.tsx](file:///home/mcris112/.config/ags/widget/Network.tsx): Popover showing Wi-Fi details and Bluetooth managers.
    *   [Clipboard.tsx](file:///home/mcris112/.config/ags/widget/Clipboard.tsx): History database manager dialog.
*   [styles/](file:///home/mcris112/.config/ags/styles/): Contains variables, layout shapes, animations, and typography rules.
