const RULESET_ID = "youtube_blocklist";

const statusBadge = document.getElementById("statusBadge");
const statusText = document.getElementById("statusText");
const ruleCount = document.getElementById("ruleCount");
const note = document.getElementById("note");
const testButton = document.getElementById("testBtn");

function setBadge(state, label) {
  statusBadge.classList.remove("badge--off", "badge--checking");
  if (state === "off") statusBadge.classList.add("badge--off");
  if (state === "checking") statusBadge.classList.add("badge--checking");
  statusText.textContent = label;
}

async function refreshStatus() {
  try {
    const enabledRulesets = await chrome.declarativeNetRequest.getEnabledRulesets();
    const isActive = enabledRulesets.includes(RULESET_ID);

    if (!isActive) {
      setBadge("off", "Выключен");
      ruleCount.textContent = "0";
      note.textContent = "Расширение отключено. Включите его в chrome://extensions.";
      testButton.disabled = true;
      return;
    }

    let activeRules = 3;
    try {
      const response = await fetch(chrome.runtime.getURL("rules.json"));
      const rules = await response.json();
      let disabledCount = 0;

      if (typeof chrome.declarativeNetRequest.getDisabledRuleIds === "function") {
        const disabledIds = await chrome.declarativeNetRequest.getDisabledRuleIds({
          rulesetId: RULESET_ID
        });
        disabledCount = disabledIds.length;
      }

      activeRules = Math.max(0, rules.length - disabledCount);
    } catch (error) {
      console.warn("Не удалось прочитать rules.json:", error);
    }

    setBadge("on", "Активен");
    ruleCount.textContent = String(activeRules);
    testButton.disabled = false;
  } catch (error) {
    console.error("Ошибка проверки статуса:", error);
    setBadge("off", "Ошибка");
    note.textContent = "Не удалось проверить состояние правил. Перезагрузите расширение.";
    testButton.disabled = true;
  }
}

testButton.addEventListener("click", () => {
  chrome.tabs.create({ url: "https://www.youtube.com/" });
  window.close();
});

setBadge("checking", "Проверка…");
refreshStatus();
