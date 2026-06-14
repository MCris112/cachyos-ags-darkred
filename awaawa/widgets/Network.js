import Widget from 'resource:///com/github/Aylur/ags/widget.js';
import Network from 'resource:///com/github/Aylur/ags/service/network.js';

export const NetworkIndicator = () => Widget.Box({
    className: 'network-widget',
    children: [
        Widget.Label({
            className: 'network-icon',
            setup: self => self.hook(Network, () => {
                let icon = '󰖪';
                if (Network.primary === 'wifi') {
                    if (Network.wifi.internet === 'connected') icon = '󰖩';
                    else if (Network.wifi.internet === 'connecting') icon = '󱛇';
                } else if (Network.primary === 'wired') {
                    if (Network.wired.internet === 'connected') icon = '󰈀';
                }
                self.label = icon;
            }),
        }),
        Widget.Label({
            className: 'network-text',
            setup: self => self.hook(Network, () => {
                let text = 'Disconnected';
                if (Network.primary === 'wifi') {
                    text = Network.wifi.ssid || 'Wifi';
                } else if (Network.primary === 'wired') {
                    text = 'Wired';
                }
                self.label = text.length > 12 ? text.substring(0, 10) + '..' : text;
            }),
        }),
    ],
});
