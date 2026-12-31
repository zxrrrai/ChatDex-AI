/* options.js — ChatDex AI options page logic (Notion token + settings) */

(function () {
  const $ = (s) => document.querySelector(s);

  const NOTION_API = 'https://api.notion.com/v1';

  const KEYS = {
    token: 'acs_notion_token',
    chatsDb: 'acs_notion_db_id',
    dbName: 'acs_notion_db_name',
    workspace: 'acs_notion_workspace',
    settings: 'acs_settings'
  };

  const DEFAULTS = {
    autoOpenPanel: true,
    showTimestamps: true,
    addYamlFrontMatter: false
  };

  /* ── Load ────────────────────────────── */
  function load() {
    chrome.storage.local.get(
      [KEYS.token, KEYS.chatsDb, KEYS.dbName, KEYS.workspace, KEYS.settings],
      (data) => {
        if (data[KEYS.token] && data[KEYS.chatsDb]) {
          showConnected(
            data[KEYS.dbName] || 'AI Chats',
            data[KEYS.workspace] || ''
          );
        }

        const s = Object.assign({}, DEFAULTS, data[KEYS.settings] || {});
        $('#opt-autoopen').checked = s.autoOpenPanel;
        $('#opt-timestamps').checked = s.showTimestamps;
        $('#opt-yaml').checked = s.addYamlFrontMatter;
      }
    );
  }

  /* ── Connect with a Notion token ────── */
  async function connect(event) {
    event.preventDefault();

    const token = $('#notion-token').value.trim();
    if (!token) {
      showConnectStatus('Paste your Notion token first.', 'error');
      return;
    }

    const btn = $('#btn-login');
    btn.disabled = true;
    btn.textContent = 'Connecting...';
    showConnectStatus('Checking the token and setting up the AI Chats database...', 'info');

    try {
      const request = (method, endpoint, body) => notionFetch(method, endpoint, token, body);
      const me = await request('GET', '/users/me');
      const workspaceName = me.bot?.workspace_name || '';
      const dbId = await findOrCreateChatsDatabase(request);

      await chrome.storage.local.set({
        [KEYS.token]: btoa(token),
        [KEYS.chatsDb]: btoa(dbId),
        [KEYS.dbName]: CHATS_DB_TITLE,
        [KEYS.workspace]: workspaceName
      });

      $('#notion-token').value = '';
      showConnectStatus('', '');
      showConnected(CHATS_DB_TITLE, workspaceName);
      chrome.tabs.create({ url: 'https://www.notion.so/' + dbId.replace(/-/g, '') });
    } catch (e) {
      showConnectStatus('Could not connect: ' + e.message, 'error');
    } finally {
      resetLoginButton();
    }
  }

  function resetLoginButton() {
    const btn = $('#btn-login');
    btn.disabled = false;
    btn.textContent = 'Connect to Notion';
  }

  function disconnect() {
    chrome.storage.local.remove(
      [KEYS.token, KEYS.chatsDb, KEYS.dbName, KEYS.workspace],
      () => { showDisconnected(); }
    );
  }

  /* ── Save Settings ──────────────────── */
  function save() {
    const payload = {};
    payload[KEYS.settings] = {
      autoOpenPanel: $('#opt-autoopen').checked,
      showTimestamps: $('#opt-timestamps').checked,
      addYamlFrontMatter: $('#opt-yaml').checked
    };

    chrome.storage.local.set(payload, () => {
      showSaveStatus('Settings saved ✓', 'success');
    });
  }

  /* ── Notion API Helper ──────────────── */
  async function notionFetch(method, endpoint, token, body) {
    let resp;
    try {
      resp = await fetch(NOTION_API + endpoint, {
        method,
        headers: {
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/json',
          'Notion-Version': ACS_CONFIG.NOTION_API_VERSION
        },
        body: body && JSON.stringify(body)
      });
    } catch (e) {
      throw new Error('Notion is unreachable. Check your internet connection. (' + e.message + ')');
    }

    if (resp.status === 401) {
      throw new Error('Notion rejected this token. Copy it again, or create a new one if it expired.');
    }
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.message || 'Notion API error: ' + resp.status);
    }
    return resp.json();
  }

  /* ── UI Helpers ─────────────────────── */
  function showConnected(dbName, workspaceName) {
    $('#state-disconnected').classList.add('hidden');
    $('#state-connected').classList.remove('hidden');
    $('#connected-db-name').textContent = 'Database: ' + dbName;
    $('#connected-workspace').textContent = workspaceName ? 'Workspace: ' + workspaceName : '';
  }

  function showDisconnected() {
    $('#state-connected').classList.add('hidden');
    $('#state-disconnected').classList.remove('hidden');
  }

  function showConnectStatus(msg, type) {
    const el = $('#connect-status');
    el.textContent = msg;
    el.className = 'connect-status ' + (type || '');
  }

  function showSaveStatus(msg, type) {
    const el = $('#save-status');
    el.textContent = msg;
    el.className = 'save-status ' + type;
    setTimeout(() => { el.textContent = ''; el.className = 'save-status'; }, 2500);
  }

  /* ── Events ──────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    load();

    $('#connect-form').addEventListener('submit', connect);
    $('#btn-get-token').addEventListener('click', () => {
      chrome.tabs.create({ url: ACS_CONFIG.NOTION_TOKENS_URL });
    });
    $('#btn-disconnect').addEventListener('click', disconnect);
    $('#btn-save').addEventListener('click', save);

    // Review button
    $('#btn-review')?.addEventListener('click', () => {
      chrome.tabs.create({ url: 'https://chromewebstore.google.com/detail/ai-chat-suite' });
    });

    // Feedback button
    $('#btn-feedback')?.addEventListener('click', () => {
      chrome.tabs.create({ url: 'https://github.com/AIChatSuite/feedback/issues' });
    });
  });
})();
