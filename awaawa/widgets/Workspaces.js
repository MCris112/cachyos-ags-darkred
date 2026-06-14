import Widget from 'resource:///com/github/Aylur/ags/widget.js';
import Hyprland from 'resource:///com/github/Aylur/ags/service/hyprland.js';

export const Workspaces = () => Widget.Box({
    className: 'workspaces',
    children: Array.from({ length: 7 }, (_, i) => i + 1).map(id => Widget.Button({
        onClicked: () => Hyprland.sendMessage(`dispatch workspace ${id}`),
        className: 'workspace-btn',
        child: Widget.Box({
            className: 'workspace-dot',
        }),
        setup: self => self.hook(Hyprland, () => {
            const active = Hyprland.active.workspace.id === id;
            const occupied = Hyprland.getWorkspace(id)?.windows > 0;
            self.toggleClassName('active', active);
            self.toggleClassName('occupied', occupied && !active);
            self.toggleClassName('empty', !occupied && !active);
        }),
    })),
});
