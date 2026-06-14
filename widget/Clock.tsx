import { Gtk } from "ags/gtk4"
import { createPoll } from "ags/time"
import { createState, createComputed } from "ags"

interface CalendarDay {
  day: number
  monthOffset: number // -1 for prev, 0 for current, 1 for next
  isToday: boolean
}

function getCalendarGrid(date: Date): CalendarDay[] {
  const year = date.getFullYear()
  const month = date.getMonth()
  
  const today = new Date()
  
  const daysInCurrent = new Date(year, month + 1, 0).getDate()
  const firstDayIndex = new Date(year, month, 1).getDay()
  
  const prevMonthDate = new Date(year, month, 0)
  const daysInPrev = prevMonthDate.getDate()
  
  const grid: CalendarDay[] = []
  
  // Prev month padding
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const d = daysInPrev - i
    grid.push({
      day: d,
      monthOffset: -1,
      isToday: false,
    })
  }
  
  // Current month
  for (let d = 1; d <= daysInCurrent; d++) {
    const isToday = today.getDate() === d && 
                    today.getMonth() === month && 
                    today.getFullYear() === year
    grid.push({
      day: d,
      monthOffset: 0,
      isToday,
    })
  }
  
  // Next month padding
  const remaining = 42 - grid.length
  for (let d = 1; d <= remaining; d++) {
    grid.push({
      day: d,
      monthOffset: 1,
      isToday: false,
    })
  }
  
  return grid
}

export default function Clock() {
  // Pill display updates every second on status bar
  const timeBarText = createPoll("", 1000, "date '+   %a %b %d  %I:%M %p'")
  
  // Popover detailed real-time clock (seconds) and full date string
  const timeSecondsText = createPoll("", 1000, "date '+%I:%M:%S %p'")
  const dateFullText = createPoll("", 60000, "date '+%A, %B %d, %Y'")

  // Calendar viewed month state
  const [viewDate, setViewDate] = createState(new Date())

  const prevMonth = () => {
    const d = viewDate()
    setViewDate(new Date(d.getFullYear(), d.getMonth() - 1, 1))
  }
  
  const nextMonth = () => {
    const d = viewDate()
    setViewDate(new Date(d.getFullYear(), d.getMonth() + 1, 1))
  }

  const monthTitle = createComputed(() => {
    const d = viewDate()
    return d.toLocaleDateString("en-US", { month: "long", year: "numeric" })
  })

  const grid = createComputed(() => {
    return getCalendarGrid(viewDate())
  })

  // Pre-create 42 cells with reactive property bindings
  const cells = Array.from({ length: 42 }, (_, index) => {
    const label = createComputed(() => {
      const gridData = grid()
      return String(gridData[index]?.day || "")
    })
    
    const className = createComputed(() => {
      const gridData = grid()
      const cell = gridData[index]
      if (!cell) return "calendar-day"
      let cls = "calendar-day"
      if (cell.monthOffset !== 0) cls += " out-of-month"
      if (cell.isToday) cls += " today"
      return cls
    })
    
    return { label, className }
  })

  // Slice into 6 rows of 7 days
  const rows = []
  for (let i = 0; i < 42; i += 7) {
    rows.push(cells.slice(i, i + 7))
  }

  const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]

  return (
    <menubutton class="clock-widget">
      <box class="clock-btn-content">
        <label label={timeBarText} />
      </box>
      
      <popover class="calendar-popover" halign={Gtk.Align.CENTER}>
        <box orientation={Gtk.Orientation.VERTICAL} class="calendar-popover-container" spacing={4} halign={Gtk.Align.CENTER}>
          
          {/* Top Clock Display */}
          <box orientation={Gtk.Orientation.VERTICAL} halign={Gtk.Align.CENTER} class="popover-clock-box">
            <label class="popover-clock-large" label={timeSecondsText} halign={Gtk.Align.CENTER} />
            <label class="popover-date-small" label={dateFullText} halign={Gtk.Align.CENTER} />
          </box>
          
          {/* Separator line */}
          <box class="calendar-divider" />
          
          {/* Month Navigator Header */}
          <box class="calendar-header-box" spacing={12} valign={Gtk.Align.CENTER}>
            <button class="calendar-nav-btn" onClicked={prevMonth}>
              <label label="◀" />
            </button>
            <label class="calendar-month-title" label={monthTitle} hexpand valign={Gtk.Align.CENTER} halign={Gtk.Align.CENTER} />
            <button class="calendar-nav-btn" onClicked={nextMonth}>
              <label label="▶" />
            </button>
          </box>
          
          {/* Weekdays Row */}
          <box orientation={Gtk.Orientation.HORIZONTAL} spacing={6} class="calendar-weekdays-row" halign={Gtk.Align.CENTER}>
            {weekdays.map(day => (
              <label label={day} xalign={0.5} halign={Gtk.Align.CENTER} />
            ))}
          </box>
          
          {/* Days Grid Rows */}
          <box orientation={Gtk.Orientation.VERTICAL} spacing={6} class="calendar-days-grid" halign={Gtk.Align.CENTER}>
            {rows.map((row, rowIndex) => (
              <box orientation={Gtk.Orientation.HORIZONTAL} spacing={6}>
                {row.map((cell, cellIndex) => (
                  <button 
                    class={cell.className}
                  >
                    <label label={cell.label} xalign={0.5} halign={Gtk.Align.CENTER} />
                  </button>
                ))}
              </box>
            ))}
          </box>
          
        </box>
      </popover>
    </menubutton>
  )
}
