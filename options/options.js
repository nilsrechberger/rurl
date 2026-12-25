// Read Add-on options from options
const urlListInput = document.getElementById("urlList");
const timeOnPageInput = document.getElementById("timeOnPage");
const saveButton = document.getElementById("saveButton");
const stopButton = document.getElementById("stopButton");

// Set default options if no options where set by user
const defaultTimeOnPage = 2;
const minTimeOnPage = 1;
const maxTimeOnPage = 10;

/**
    * Shows a message on the given button for 3 seconds, then restores its label.
    * @param {Element} button - The button which was clicked.
    * @param {string} text - New button text after clicked.
    * @returns {void} No return value.
*/
function showButtonMessage(button, text) {
    // Remember the original label once, so a second click within 3 seconds
    // doesn't save the message as the "original" text.
    if (!button.dataset.label) {
        button.dataset.label = button.textContent.trim();
    }
    button.textContent = text;
    setTimeout(() => {
        button.textContent = button.dataset.label;
    }, 3000);
}

/**
    * Fills the form with the saved URL list and minutes per page.
    * @returns {Promise<void>} Resolves when the form is filled.
*/
async function loadOptions() {
    const storedOptions = await browser.storage.local.get(["urls", "timeOnPage"]);

    const urls = storedOptions.urls || [];
    urlListInput.value = urls.join("\n");

    timeOnPageInput.value = storedOptions.timeOnPage || defaultTimeOnPage;
}

saveButton.addEventListener("click", async () => {
    const urls = urlListInput.value
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line !== "");

    const timeOnPage = Number(timeOnPageInput.value);

    if (Number.isNaN(timeOnPage) || timeOnPage < minTimeOnPage || timeOnPage > maxTimeOnPage) {
        showButtonMessage(saveButton, `Minutes must be ${minTimeOnPage}–${maxTimeOnPage} ❌`);
        return;
    }

    await browser.storage.local.set({urls: urls, timeOnPage: timeOnPage});
    showButtonMessage(saveButton, "Saved ✅");
});

// Stop: the background script owns the rotation, so ask it to stop.
stopButton.addEventListener("click", async () => {
    await browser.runtime.sendMessage({ action: "stop" });
    showButtonMessage(stopButton, "Stopped 🛑");
});

loadOptions();
