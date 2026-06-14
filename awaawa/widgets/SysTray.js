import Widget from 'resource:///com/github/Aylur/ags/widget.js';
import SystemTray from 'resource:///com/github/Aylur/ags/service/systemtray.js';

export const SysTray = () => Widget.Box({
    className: 'system-tray',
    children: SystemTray.bind('items').transform(items => {
        return items.map(item => Widget.Button({
            child: Widget.Icon().bind('icon', item, 'icon'),
            onPrimaryClick: (_, event) => item.activate(event),
            onSecondaryClick: (_, event) => item.openMenu(event),
            tooltipMarkup: item.bind('tooltip-markup'),
            className: 'tray-item',
        }));
    }),
});
