import Widget from 'resource:///com/github/Aylur/ags/widget.js';
import Hyprland from 'resource:///com/github/Aylur/ags/service/hyprland.js';

export const ClientTitle = () => Widget.Label({
    className: 'client-title',
    label: Hyprland.active.client.bind('title').transform(title => {
        if (!title) return 'Desktop';
        return title.length > 40 ? title.substring(0, 37) + '...' : title;
    }),
});
