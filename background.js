// ---------- WEBSITE BLOCKER ----------
function updateBlockRules(sites) {
  chrome.declarativeNetRequest.getDynamicRules((existingRules) => {
    const oldRuleIds = existingRules.map(rule => rule.id);

    chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: oldRuleIds
    }, () => {
      const newRules = sites.map((site, index) => ({
        id: index + 1,
        priority: 1,
        action: { type: "block" },
        condition: {
          requestDomains: [site],
          resourceTypes: ["main_frame"]
        }
      }));

      if (newRules.length > 0) {
        chrome.declarativeNetRequest.updateDynamicRules({
          addRules: newRules
        }, () => {
          if (chrome.runtime.lastError) {
            console.error("Rule add error:", chrome.runtime.lastError);
          }
        });
      }
    });
  });
}
// Load blocklist on startup
chrome.storage.local.get({ blockedSites: [] }, (data) => {
  updateBlockRules(data.blockedSites);
});

// ---------- MESSAGE LISTENER (popup talks to background) ----------
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "UPDATE_BLOCKLIST") {
    updateBlockRules(message.sites);
  }
  if (message.type === "SET_REMINDER") {
    chrome.alarms.create(message.id, { when: message.time });
  }
});

// ---------- REMINDER ALARM TRIGGER ----------
chrome.alarms.onAlarm.addListener((alarm) => {
  chrome.storage.local.get({ reminders: [] }, (data) => {
    const reminder = data.reminders.find(r => r.id === alarm.name);
    if (reminder) {
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icon.png",
        title: "📌 Assignment Reminder",
        message: reminder.text,
        priority: 2
      });
    }
  });
});