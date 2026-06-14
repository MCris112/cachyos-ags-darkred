import App from 'resource:///com/github/Aylur/ags/app.js';
import Widget from 'resource:///com/github/Aylur/ags/widget.js';
import Utils from 'resource:///com/github/Aylur/ags/utils.js';

// Status Bar Trigger Button
export const PowerMenu = () => Widget.Button({
    className: 'powermenu-btn',
    child: Widget.Label(''),
    onClicked: () => App.toggleWindow('powermenu'),
});

// Dropdown Menu Window
export const PowerMenuWindow = () => Widget.Window({
    name: 'powermenu',
    anchor: ['top', 'right'],
    className: 'powermenu-window',
    visible: false,
    child: Widget.Box({
        vertical: true,
        className: 'powermenu-container',
        children: [
            Widget.Button({
                className: 'power-btn shutdown',
                child: Widget.Box({
                    children: [
                        Widget.Label({ label: '󰐥', className: 'power-icon' }),
                        Widget.Label({ label: 'Shutdown', className: 'power-label' })
                    ]
                }),
                onClicked: () => {
                    App.closeWindow('powermenu');
                    Utils.exec('systemctl poweroff');
                },
            }),
            Widget.Button({
                className: 'power-btn reboot',
                child: Widget.Box({
                    children: [
                        Widget.Label({ label: '󰜉', className: 'power-icon' }),
                        Widget.Label({ label: 'Reboot', className: 'power-label' })
                    ]
                }),
                onClicked: () => {
                    App.closeWindow('powermenu');
                    Utils.exec('systemctl reboot');
                },
            }),
            Widget.Button({
                className: 'power-btn suspend',
                child: Widget.Box({
                    children: [
                        Widget.Label({ label: '󰤄', className: 'power-icon' }),
                        Widget.Label({ label: 'Suspend', className: 'power-label' })
                    ]
                }),
                onClicked: () => {
                    App.closeWindow('powermenu');
                    Utils.exec('systemctl suspend');
                },
            }),
            Widget.Button({
                className: 'power-btn logout',
                child: Widget.Box({
                    children: [
                        Widget.Label({ label: '󰍃', className: 'power-icon' }),
                        Widget.Label({ label: 'Log Out', className: 'power-label' })
                    ]
                }),
                onClicked: () => {
                    App.closeWindow('powermenu');
                    Utils.exec('hyprctl dispatch exit');
                },
            }),
        ],
        setup: self => self.on('leave-notify-event', () => App.closeWindow('powermenu'))
    }),
});
