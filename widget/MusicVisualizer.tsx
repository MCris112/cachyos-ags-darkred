import { Gtk } from "ags/gtk4"
import Mpris from "gi://AstalMpris"
import { createState, createComputed, createEffect } from "ags"
import GdkPixbuf from "gi://GdkPixbuf"
import { execAsync } from "ags/process"

export default function MusicVisualizer() {
  const mpris = Mpris.Mpris.get_default()
  const [isPlaying, setIsPlaying] = createState(false)
  const [pixbufs, setPixbufs] = createState<GdkPixbuf.Pixbuf[]>([])
  const connections = new Map<any, number[]>()

  const gifPath = "/home/mcris112/.config/ags/assets/kasane-teto-utau.gif"
  const cacheBaseDir = "/tmp/kasane_teto"
  
  // Dynamically hash the GIF to detect replacements and extract frames
  execAsync(["bash", "-c", `
    gif_md5=$(md5sum ${gifPath} | cut -d' ' -f1)
    unique_cache="${cacheBaseDir}_\${gif_md5}"
    mkdir -p \$unique_cache
    if [ ! -f "\$unique_cache/ready" ]; then
      rm -f \$unique_cache/frame_*.png
      magick ${gifPath} \$unique_cache/frame_%03d.png
      touch \$unique_cache/ready
    fi
    ls \$unique_cache/frame_*.png | wc -l
    echo "\$unique_cache"
  `])
    .then(out => {
      const lines = out.trim().split("\n")
      const frameCount = parseInt(lines[0], 10)
      const cachePath = lines[1]
      
      const loaded: GdkPixbuf.Pixbuf[] = []
      for (let i = 0; i < frameCount; i++) {
        const frameNum = String(i).padStart(3, "0")
        const framePath = `${cachePath}/frame_${frameNum}.png`
        try {
          // Scale to height 220px to fit the vertical layout height of the popover
          const pb = GdkPixbuf.Pixbuf.new_from_file_at_scale(framePath, -1, 220, true)
          loaded.push(pb)
        } catch (e) {
          console.error("Failed to load frame " + i + ":", e)
        }
      }
      setPixbufs(loaded)
    })
    .catch(console.error)

  function cleanPlayerConnections(player: any) {
    const ids = connections.get(player)
    if (ids) {
      ids.forEach(id => {
        try {
          player.disconnect(id)
        } catch (e) {
          // ignore
        }
      })
      connections.delete(player)
    }
  }

  function updatePlayback() {
    const playing = mpris.players.some(p => p.playback_status === Mpris.PlaybackStatus.PLAYING)
    setIsPlaying(playing)
  }

  function setupPlayer(player: any) {
    if (connections.has(player)) return
    
    const ids: number[] = []
    const onNotify = () => {
      updatePlayback()
    }
    
    try {
      ids.push(player.connect("notify::playback-status", onNotify))
    } catch (e) {
      try {
        ids.push(player.connect("notify::playback_status", onNotify))
      } catch (err) {
        console.error("Failed to connect playback-status notify:", err)
      }
    }
    
    connections.set(player, ids)
  }

  // Monitor players list changes
  mpris.connect("notify::players", () => {
    mpris.players.forEach(setupPlayer)
    for (const player of connections.keys()) {
      if (!mpris.players.includes(player)) {
        cleanPlayerConnections(player)
      }
    }
    updatePlayback()
  })

  // Initial setup for existing players
  mpris.players.forEach(setupPlayer)
  updatePlayback()

  let imageRef: Gtk.Image | null = null
  let currentFrame = 0

  createEffect(() => {
    const playing = isPlaying()
    const frames = pixbufs()
    
    if (playing && frames.length > 0) {
      // Set first frame instantly
      if (imageRef) {
        imageRef.set_from_pixbuf(frames[currentFrame])
      }
      
      const id = setInterval(() => {
        currentFrame = (currentFrame + 1) % frames.length
        if (imageRef) {
          imageRef.set_from_pixbuf(frames[currentFrame])
        }
      }, 80) // 12 FPS (80ms interval)
      
      return () => {
        clearInterval(id)
      }
    } else if (frames.length > 0) {
      // Show first frame as static pose when music is stopped/paused
      currentFrame = 0
      if (imageRef) {
        imageRef.set_from_pixbuf(frames[0])
      }
    }
  })

  return (
    <box class="music-visualizer" halign={Gtk.Align.CENTER} valign={Gtk.Align.CENTER}>
      <Gtk.Image 
        $={self => {
          imageRef = self
          const frames = pixbufs()
          if (frames.length > 0) {
            self.set_from_pixbuf(frames[0])
          }
        }}
        halign={Gtk.Align.CENTER}
        valign={Gtk.Align.CENTER}
      />
    </box>
  )
}
