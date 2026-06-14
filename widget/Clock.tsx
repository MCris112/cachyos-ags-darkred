import { createPoll } from "ags/time"

export default function Clock() {
  const time = createPoll("", 1000, "date '+   %a %b %d  %I:%M %p'")
  
  return (
    <label
      class="clock"
      label={time}
    />
  )
}
