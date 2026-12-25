const powerButton = document.getElementById("powerButton");
const statusText = document.getElementById("status");
const detailsText = document.getElementById("details");
const settingsButton = document.getElementById("settingsButton");

let running = false;

/**
    * Formats a duration as minutes:seconds, e.g. 83000 ms -> "1:23".
    * @param {number} ms - Duration in milliseconds; negative values count as 0.
    * @returns {string} The formatted countdown.
*/
function formatCountdown(ms) {
    const totalSeconds = Math.max(0, Math.round(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
}

/**
    * Asks the background script for the current state and updates the popup.
    * @returns {Promise<void>} Resolves when the popup is updated.
*/
async function refresh() {
    const status = await browser.runtime.sendMessage({ action: "status" });
    running = status.running;

    powerButton.setAttribute("aria-pressed", String(running));
    powerButton.setAttribute("aria-label", running ? "Stop rotation" : "Start rotation");

    if (running) {
        const host = new URL(status.url).hostname;
        statusText.textContent = "Running";
        detailsText.textContent = `${host} · next page in ${formatCountdown(status.nextAt - Date.now())}`;
    } else {
        statusText.textContent = "Stopped";
        detailsText.textContent = "Start rotates through your URLs in this tab.";
    }
}

powerButton.addEventListener("click", async () => {
    if (running) {
        await browser.runtime.sendMessage({ action: "stop" });
    } else {
        // The popup has no "tab" parameter like onClicked had: ask for the current tab.
        const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
        await browser.runtime.sendMessage({ action: "start", tabId: tab.id });
    }
    await refresh();
});

settingsButton.addEventListener("click", () => {
    browser.runtime.openOptionsPage();
    window.close();
});

// The popup is rebuilt every time it opens: load the state now, then keep the countdown live.
refresh();
setInterval(refresh, 1000);
