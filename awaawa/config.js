import App from 'resource:///com/github/Aylur/ags/app.js';
import Hyprland from 'resource:///com/github/Aylur/ags/service/hyprland.js';
import { Bar } from './widgets/Bar.js';
import { PowerMenuWindow } from './widgets/PowerMenu.js';

const getBars = () => {
    try {
        if (Hyprland.monitors && Hyprland.monitors.length > 0) {
            return Hyprland.monitors.map(m => Bar(m.id));
        }
    } catch (e) {
        console.error(e);
    }
    return [Bar(0)];
};

export default {
    style: App.configDir + '/style.css',
    windows: [
        ...getBars(),
        PowerMenuWindow(),
    ],
};
