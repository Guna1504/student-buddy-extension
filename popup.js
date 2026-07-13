// ---------- TAB SWITCHING ----------
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

document.addEventListener('DOMContentLoaded', () => {
  loadNotes();
  loadSites();
  loadReminders();
});

// ---------- NOTES ----------
document.getElementById('saveBtn').addEventListener('click', () => {
  const text = document.getElementById('noteText').value.trim();
  if (!text) return;
  chrome.storage.local.get({ notes: [] }, (data) => {
    data.notes.push(text);
    chrome.storage.local.set({ notes: data.notes }, () => {
      document.getElementById('noteText').value = '';
      loadNotes();
    });
  });
});

function loadNotes() {
  chrome.storage.local.get({ notes: [] }, (data) => {
    const list = document.getElementById('notesList');
    list.innerHTML = '';
    data.notes.forEach((note, i) => {
      const li = document.createElement('li');

      const span = document.createElement('span');
      span.textContent = note;

      const btn = document.createElement('button');
      btn.textContent = '✕';
      btn.className = 'delete-btn';
      btn.addEventListener('click', () => deleteNote(i));

      li.appendChild(span);
      li.appendChild(btn);
      list.appendChild(li);
    });
  });
}

function deleteNote(index) {
  chrome.storage.local.get({ notes: [] }, (data) => {
    data.notes.splice(index, 1);
    chrome.storage.local.set({ notes: data.notes }, loadNotes);
  });
}

// ---------- BLOCK SITES ----------
document.getElementById('addSiteBtn').addEventListener('click', () => {
  let site = document.getElementById('siteInput').value.trim();
  if (!site) return;

  // Remove protocol, www, and trailing slash/paths
  site = site.replace(/^https?:\/\//, '');
  site = site.replace(/^www\./, '');
  site = site.split('/')[0];
  chrome.storage.local.get({ blockedSites: [] }, (data) => {
    data.blockedSites.push(site);
    chrome.storage.local.set({ blockedSites: data.blockedSites }, () => {
      chrome.runtime.sendMessage({ type: "UPDATE_BLOCKLIST", sites: data.blockedSites });
      document.getElementById('siteInput').value = '';
      loadSites();
    });
  });
});

function loadSites() {
  chrome.storage.local.get({ blockedSites: [] }, (data) => {
    const list = document.getElementById('siteList');
    list.innerHTML = '';
    data.blockedSites.forEach((site, i) => {
      const li = document.createElement('li');

      const span = document.createElement('span');
      span.textContent = site;

      const btn = document.createElement('button');
      btn.textContent = '✕';
      btn.className = 'delete-btn';
      btn.addEventListener('click', () => deleteSite(i));

      li.appendChild(span);
      li.appendChild(btn);
      list.appendChild(li);
    });
  });
}

function deleteSite(index) {
  chrome.storage.local.get({ blockedSites: [] }, (data) => {
    data.blockedSites.splice(index, 1);
    chrome.storage.local.set({ blockedSites: data.blockedSites }, () => {
      chrome.runtime.sendMessage({ type: "UPDATE_BLOCKLIST", sites: data.blockedSites });
      loadSites();
    });
  });
}

// ---------- REMINDERS ----------
document.getElementById('addReminderBtn').addEventListener('click', () => {
  const text = document.getElementById('reminderText').value.trim();
  const timeStr = document.getElementById('reminderTime').value;
  if (!text || !timeStr) return;

  const time = new Date(timeStr).getTime();
  const id = "reminder_" + Date.now();

  chrome.storage.local.get({ reminders: [] }, (data) => {
    data.reminders.push({ id, text, time });
    chrome.storage.local.set({ reminders: data.reminders }, () => {
      chrome.runtime.sendMessage({ type: "SET_REMINDER", id, time });
      document.getElementById('reminderText').value = '';
      document.getElementById('reminderTime').value = '';
      loadReminders();
    });
  });
});

function loadReminders() {
  chrome.storage.local.get({ reminders: [] }, (data) => {
    const list = document.getElementById('reminderList');
    list.innerHTML = '';
    data.reminders.forEach((r, i) => {
      const li = document.createElement('li');
      const dateStr = new Date(r.time).toLocaleString();

      const span = document.createElement('span');
      span.textContent = `${r.text} (${dateStr})`;

      const btn = document.createElement('button');
      btn.textContent = '✕';
      btn.className = 'delete-btn';
      btn.addEventListener('click', () => deleteReminder(i));

      li.appendChild(span);
      li.appendChild(btn);
      list.appendChild(li);
    });
  });
}

function deleteReminder(index) {
  chrome.storage.local.get({ reminders: [] }, (data) => {
    data.reminders.splice(index, 1);
    chrome.storage.local.set({ reminders: data.reminders }, loadReminders);
  });
}