const backButton = document.getElementById("backBtn");
const newTabButton = document.getElementById("newTabBtn");

function openNewTab() {
  if (globalThis.chrome && chrome.tabs && typeof chrome.tabs.create === "function") {
    chrome.tabs.create({ url: "chrome://newtab/" });
    return;
  }

  window.location.href = "about:blank";
}

backButton.addEventListener("click", () => {
  if (window.history.length > 1) {
    window.history.back();
    return;
  }

  openNewTab();
});

newTabButton.addEventListener("click", openNewTab);
