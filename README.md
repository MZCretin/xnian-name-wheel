# Name Wheel

A spinning name wheel for random classroom picks, with saved lists and optional winner removal.

**[Try the live online demo](https://xnian.app/classroom/name-wheel/?utm_source=github&utm_medium=referral&utm_campaign=name_wheel)**

Built by [XNian Studio](https://xnian.app/). The hosted demo provides a quick way to try the tool before downloading the source.

## Features

- Paste newline-, comma-, or semicolon-separated names with duplicate removal.
- Browser random selection followed by a wheel animation that lands on the chosen name.
- Optional winner removal, sound effects, and colored sections.
- Save, reload, and delete multiple named lists in this browser.
- Fullscreen presentation and reduced-motion support.

## Run locally

Download this repository as a ZIP, extract it, and open `index.html` in a modern browser. Keep `app.js` and `styles.css` alongside it. The application has no build step or runtime dependencies.

For a stable local origin and clipboard support, serve the directory using Python 3.

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). You can also host the three application files on any static web server.

## Source files

- `index.html` contains the English interface and accessible form controls.
- `app.js` contains the complete readable browser logic and required utility functions.
- `styles.css` contains the responsive layout and tool styles.
- `LICENSE` grants permission to use, modify, and redistribute the code under MIT.

## Privacy

Names and saved lists are kept in localStorage on your own browser origin. Storage access is best-effort, so the current tool remains usable when storage is blocked. Clear site data to remove saved names. URL-fragment name imports are supported for compatibility. Imported data and generated results are displayed as text. All processing runs locally. The application makes no network requests for names, files, timing, or results, and includes no analytics or third-party scripts. Opening the online-demo link visits xnian.app and includes referral parameters for GitHub attribution. The hosted site's privacy behavior is separate from this local application.

## Browser support and limitations

Use a current Chrome, Edge, Firefox, or Safari browser. Fullscreen is available where the browser supports it. Sound requires a user interaction and an unmuted tab. Very large name lists produce smaller wheel labels. Enter at least two unique names before spinning.

## How to use the name wheel

1. **Add your names.** One name per line, or a comma-separated list. Every name becomes a section of the wheel. Save the list under a name such as Class 5B to use it again.
2. **Press Spin.** The wheel turns five to seven times and slows down over about four and a half seconds. A click sounds each time a section passes the pointer.
3. **Read the result.** The name under the pointer is shown below the wheel. With Remove the winner switched on, that name leaves the wheel after each spin. Press Fullscreen to show the wheel on the board.

## Frequently asked questions

### Is the result really random?

Yes. The winner is chosen with the random generator that browsers provide for cryptography before the wheel starts to move. The animation then turns the wheel until the pointer stops on that name, so what you see is always the real result.

### Can a name come up twice?

That is up to you. With Remove the winner switched on, each name can only win once until you add it again. Switch it off to leave every name on the wheel.

### Can I save more than one list?

Yes. Type a name for the list and press Save list. Saved lists appear in the menu and are kept in your browser. Delete list removes the selected one.

### How many names fit on a wheel?

The wheel works with a handful of names or with a whole school. From about thirty names the labels become small, and on a big screen they stay readable.

### Does it work on a phone or a tablet?

Yes. Tap the wheel or the Spin button. For a class, a tablet or a laptop connected to a projector with fullscreen works best.

## License

MIT © 2026 MZCretin. See [LICENSE](LICENSE).
