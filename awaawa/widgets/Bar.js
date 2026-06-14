import Widget from 'resource:///com/github/Aylur/ags/widget.js';
import { Workspaces } from './Workspaces.js';
import { ClientTitle } from './ClientTitle.js';
import { Clock } from './Clock.js';
import { Volume } from './Volume.js';
import { NetworkIndicator } from './Network.js';
import { BatteryIndicator } from './Battery.js';
import { SysTray } from './SysTray.js';
import { PowerMenu } from './PowerMenu.js';

export const Bar = (monitor = 0) => Widget.Window({
    name: `bar-${monitor}`,
    monitor,
    anchor: ['top', 'left', 'right'],
    exclusivity: 'exclusive',
    className: 'bar-window',
    child: Widget.CenterBox({
        className: 'bar-container',
        startWidget: Widget.Box({
            spacing: 8,
            children: [
                Workspaces(),
                ClientTitle(),
            ],
        }),
        centerWidget: Widget.Box({
            spacing: 8,
            children: [
                Clock(),
            ],
        }),
        endWidget: Widget.Box({
            hpack: 'end',
            spacing: 8,
            children: [
                SysTray(),
                NetworkIndicator(),
                Volume(),
                BatteryIndicator(),
                PowerMenu(),
            ],
        }),
    }),
});
