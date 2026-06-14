import Widget from 'resource:///com/github/Aylur/ags/widget.js';
import Audio from 'resource:///com/github/Aylur/ags/service/audio.js';

export const Volume = () => Widget.Box({
    className: 'volume-widget',
    children: [
        Widget.Button({
            className: 'volume-btn',
            onClicked: () => {
                if (Audio.speaker) {
                    Audio.speaker.is_muted = !Audio.speaker.is_muted;
                }
            },
            onScrollUp: () => {
                if (Audio.speaker && Audio.speaker.volume < 1) {
                    Audio.speaker.volume = Math.min(1, Audio.speaker.volume + 0.02);
                }
            },
            onScrollDown: () => {
                if (Audio.speaker && Audio.speaker.volume > 0) {
                    Audio.speaker.volume = Math.max(0, Audio.speaker.volume - 0.02);
                }
            },
            child: Widget.Label({
                className: 'volume-icon',
                setup: self => self.hook(Audio, () => {
                    if (!Audio.speaker) return;
                    if (Audio.speaker.is_muted) {
                        self.label = '󰝟';
                    } else {
                        const vol = Math.round(Audio.speaker.volume * 100);
                        if (vol === 0) self.label = '󰝟';
                        else if (vol < 30) self.label = '󰕿';
                        else if (vol < 70) self.label = '󰖀';
                        else self.label = '󰕾';
                    }
                }),
            }),
        }),
        Widget.Label({
            className: 'volume-text',
            setup: self => self.hook(Audio, () => {
                if (!Audio.speaker) {
                    self.label = '0%';
                    return;
                }
                const vol = Math.round(Audio.speaker.volume * 100);
                self.label = `${vol}%`;
            }),
        }),
    ],
});
