# RURL: A firefox Add-on for rotating through a list of websites

RURL (short for Rotate URL) is a Firefox add-on that automatically rotates through a list of websites in one tab. It is built for info and monitoring screens that run all day, for example a screen that shows a few news homepages one after the other.

## Features

- Rotates through your URLs in a single tab
- Set the URL list and the minutes per page (1–10) on a settings page
- Start and stop from the toolbar popup, which also shows the current site and a countdown to the next page
- Keeps running for as long as Firefox is open
- Opens a new tab if the rotation tab was closed
- Follows the system's light or dark mode
- Collects no data; only needs the `storage` and `alarms` permissions

## Installation

The add-on is not on addons.mozilla.org. You can load it as a temporary add-on:

1. Download or clone this repository.
2. Open `about:debugging` in Firefox.
3. Click **This Firefox** → **Load Temporary Add-on…**
4. Select the `manifest.json` file in the project folder.

A temporary add-on is removed when Firefox closes. To keep it installed permanently, the add-on must be signed by Mozilla, for example as an unlisted add-on with [web-ext](https://extensionworkshop.com/documentation/develop/getting-started-with-web-ext/) (`web-ext sign`).

## Usage

1. Click the RURL icon in the toolbar. If you don't see it, open the extensions menu (puzzle icon) and pin it.
2. Click **Settings**.
3. Enter your URLs, one per line, as full addresses including `https://`.
4. Set the minutes per page (1–10, default 2) and click **Save**.
5. Go to the tab you want to use for the rotation.
6. Open the popup and click the power button.

The rotation always starts with the first URL. Changes to the settings take effect with the next page change; you don't need to restart the rotation.

To stop, click the power button again, or click **Stop** on the settings page.

If no URLs are saved, the add-on shows `https://www.wikipedia.com/`.

## Tips

- **Cookie banners:** Use [uBlock Origin](https://addons.mozilla.org/firefox/addon/ublock-origin/) together with this add-on. In the uBlock Origin dashboard, go to **Filter lists** and enable the lists under **Cookie notices**.
- **Bot protection:** Some websites show a bot check if a page is reloaded too often. Keep at least 2 minutes per page.
- **Full screen:** Press F11 to show the pages without the browser toolbars.
- **After restarting Firefox:** Start the rotation again from the popup.

## Project structure

| Path | Content |
| --- | --- |
| `manifest.json` | Add-on configuration and permissions |
| `rurl.js` | Background script: runs the rotation |
| `popup/` | Toolbar popup with start/stop and status |
| `options/` | Settings page |
| `icons/` | Add-on icon |

## License

[MIT](LICENSE) © 2026 Nils Rechberger
