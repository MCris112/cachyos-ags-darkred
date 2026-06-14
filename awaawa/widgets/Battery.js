import Widget from 'resource:///com/github/Aylur/ags/widget.js';
import Battery from 'resource:///com/github/Aylur/ags/service/battery.js';

export const BatteryIndicator = () => Widget.Box({
    className: 'battery-widget',
    visible: Battery.bind('available'),
    children: [
        Widget.Label({
            className: 'battery-icon',
            setup: self => self.hook(Battery, () => {
                let icon = '󰂎';
                const percent = Battery.percent;
                const charging = Battery.charging;
                
                if (charging) {
                    icon = '󰂄';
                } else {
                    if (percent > 90) icon = '󰁹';
                    else if (percent > 80) icon = '󰂂';
                    else if (percent > 70) icon = '󰂁';
                    else if (percent > 60) icon = '󰂀';
                    else if (percent > 50) icon = '󰁿';
                    else if (percent > 40) icon = '󰁾';
                    else if (percent > 30) icon = '󰁽';
                    else if (percent > 20) icon = '󰁼';
                    else if (percent > 10) icon = '󰁻';
                    else icon = '󰁺';
                }
                self.label = icon;
            }),
        }),
        Widget.Label({
            className: 'battery-text',
            label: Battery.bind('percent').transform(p => `${p}%`),
        }),
    ],
    setup: self => self.hook(Battery, () => {
        self.toggleClassName('charging', Battery.charging);
        self.toggleClassName('low', Battery.percent <= 20 && !Battery.charging);
    }),
});
