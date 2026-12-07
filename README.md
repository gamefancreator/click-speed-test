# click-speed-test

A click speed test in plain JavaScript that keeps the timestamp of every press and reports more than clicks per second: rhythm score, best one-second burst, fatigue, a per-second bar chart, and a guess at the clicking technique.

**[Live demo](https://gamefancreator.github.io/click-speed-test/)**

No dependencies and no build step. Open `index.html` in a browser.

## Files

- `index.html`: the page
- `style.css`: styles
- `stats.js`: functions that turn an array of timestamps into statistics
- `app.js`: input handling, timing, and rendering

## How it measures

- Presses are stamped on `pointerdown`, not `click`.
- Keyboard auto-repeat is ignored.
- Time comes from `performance.now()`.
- Each press decides by its own timestamp whether it falls inside the run. Timers and animation frames only update the screen.

A larger version with more modes and leaderboards runs at [cpsbench.com](https://cpsbench.com/).

## License

MIT
