const defaultUrlList = [
    "https://www.wikipedia.com/"
];

const defaultTimeOnPage = 2;
const minTimeOnPage = 1;
const maxTimeOnPage = 10;

/**
    * Reads the URL list from the options; falls back to the default list if none is saved.
    * @returns {Promise<string[]>} The URLs to rotate over.
*/
async function getUrls() {
    const storedUrls = await browser.storage.local.get("urls");
    const urls = storedUrls.urls || [];

    if (urls.length === 0) {
        return defaultUrlList;
    }
    return urls;
}

/**
    * Reads the minutes per page from the options; falls back to the default if missing or out of range.
    * @returns {Promise<number>} Minutes each page stays on screen.
*/
async function getTimeOnPage() {
    const storedTimeOnPage = await browser.storage.local.get("timeOnPage");
    const timeOnPage = storedTimeOnPage.timeOnPage;

    if (typeof timeOnPage !== "number" || Number.isNaN(timeOnPage)
        || timeOnPage < minTimeOnPage || timeOnPage > maxTimeOnPage) {
        return defaultTimeOnPage;
    }
    return timeOnPage;
}

/**
    * One rotation step: shows the next URL, saves the state and schedules the next step.
    * Everything it needs is read from storage, so it also works after Firefox
    * suspended the background script and an alarm woke it up again.
    * @returns {Promise<void>} Resolves when the step is done.
*/
async function rotate() {
    const storedRotationState = await browser.storage.local.get("rotationState");
    const rotationState = storedRotationState.rotationState;

    // Nobody started the rotation yet: nothing to do.
    if (!rotationState) {
        return;
    }

    const urls = await getUrls();
    const index = rotationState.index;
    const url = urls[index % urls.length];

    let tabId = rotationState.tabId;
    try {
        await browser.tabs.update(tabId, {url});
    }
    catch(error) {
        console.error(error.message);
        let freshTab = await browser.tabs.create({url});
        tabId = freshTab.id;
    }

    await browser.storage.local.set({
        rotationState: { tabId: tabId, index: index + 1 }
    });

    const minutes = await getTimeOnPage();
    browser.alarms.create("rotate", { delayInMinutes: minutes });

    console.log(`Showing ${url} (index ${index}), next in ${minutes} min`);
}

/**
    * Starts (or restarts) the rotation in the given tab, beginning with the first URL.
    * @param {number} tabId - ID of the tab to rotate in.
    * @returns {Promise<void>} Resolves when the first page is shown.
*/
async function startRotation(tabId) {
    await browser.storage.local.set({
        rotationState: { tabId: tabId, index: 0 }
    });
    await rotate();
}

/**
    * Stops the rotation: removes the alarm (so Firefox stops waking the background script)
    * and the state (so a step that is running right now can't continue).
    * @returns {Promise<void>} Resolves when the rotation is stopped.
*/
async function stopRotation() {
    await browser.alarms.clear("rotate");
    await browser.storage.local.remove("rotationState");
}

/**
    * Tells the popup whether the rotation runs, which URL is shown and when the next change is.
    * @returns {Promise<{running: boolean, url?: string, nextAt?: number}>} The status;
    * url and nextAt (timestamp in ms) only while running.
*/
async function getStatus() {
    const alarm = await browser.alarms.get("rotate");
    const storedRotationState = await browser.storage.local.get("rotationState");
    const rotationState = storedRotationState.rotationState;

    if (!alarm || !rotationState) {
        return { running: false };
    }

    // index already points to the next URL, so the current one is index - 1.
    const urls = await getUrls();
    const currentUrl = urls[(rotationState.index - 1) % urls.length];

    return { running: true, url: currentUrl, nextAt: alarm.scheduledTime };
}

/**
    * Registers the message and alarm listeners.
    * @returns {void} No return value.
*/
function main() {
    // All listeners are registered right when the script loads,
    // so Firefox can deliver the event after waking the script up.

    // Messages from the popup and the options page.
    // Returning the Promise sends its result back as the answer.
    browser.runtime.onMessage.addListener(
        (message) => {
            if (message.action === "start") {
                return startRotation(message.tabId);
            }
            if (message.action === "stop") {
                return stopRotation();
            }
            if (message.action === "status") {
                return getStatus();
            }
        }
    );

    browser.alarms.onAlarm.addListener(
        (alarm) => {
            if (alarm.name === "rotate") {
                rotate();
            }
        }
    );
}

main();
