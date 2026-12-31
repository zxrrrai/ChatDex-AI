/**
 * @fileoverview Finds or creates the "AI Chats" Notion database.
 * Shared by the options page (first connection) and notionSync.js (recovery).
 */
const CHATS_DB_TITLE = 'AI Chats';

/** True when a search result is a database this extension can write to. */
function isChatsDatabase(result) {
  const props = result.properties || {};
  return result.object === 'database' &&
    !result.archived && !result.in_trash &&
    result.title?.[0]?.plain_text === CHATS_DB_TITLE &&
    props.Name?.type === 'title' &&
    props.Platform?.type === 'select' &&
    props.Date?.type === 'date';
}

/**
 * Picks the page that will hold a new database.
 * A personal access token sees the user's whole workspace, so it gets its own
 * private page rather than an arbitrary existing one. An internal integration
 * cannot create workspace-level pages; it uses a page shared with it.
 */
async function getDatabaseParentId(request) {
  const me = await request('GET', '/users/me');
  if (me.bot?.owner?.type === 'user') {
    const page = await request('POST', '/pages', {
      parent: { type: 'workspace', workspace: true },
      properties: { title: { title: [{ type: 'text', text: { content: 'ChatDex AI' } }] } }
    });
    return page.id;
  }

  const pages = await request('POST', '/search', {
    filter: { value: 'page', property: 'object' },
    page_size: 1
  });
  const parentId = pages.results?.[0]?.id;
  if (!parentId) {
    throw new Error('This integration has no access to any page. In Notion, open a page → ••• → Connections, add the integration, then try again.');
  }
  return parentId;
}

/**
 * @param {(method: string, endpoint: string, body?: object) => Promise<object>} request
 * @returns {Promise<string>} Database ID.
 */
async function findOrCreateChatsDatabase(request) {
  const found = await request('POST', '/search', {
    query: CHATS_DB_TITLE,
    filter: { value: 'database', property: 'object' },
    page_size: 100
  });
  const existing = (found.results || []).find(isChatsDatabase);
  if (existing) return existing.id;

  const created = await request('POST', '/databases', {
    parent: { type: 'page_id', page_id: await getDatabaseParentId(request) },
    title: [{ type: 'text', text: { content: CHATS_DB_TITLE } }],
    properties: {
      'Name': { title: {} },
      'Platform': { select: {
        options: [
          { name: 'chatgpt', color: 'green' },
          { name: 'gemini', color: 'blue' },
          { name: 'claude', color: 'orange' }
        ]
      }},
      'Tags': { multi_select: {} },
      'Date': { date: {} }
    }
  });
  return created.id;
}
