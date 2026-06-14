import Widget from 'resource:///com/github/Aylur/ags/widget.js';

export const Clock = () => Widget.Label({
    className: 'clock',
    setup: self => self.poll(1000, self => {
        const date = new Date();
        const options = { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit', 
            hour12: true 
        };
        self.label = "   " + date.toLocaleString('en-US', options);
    }),
});
