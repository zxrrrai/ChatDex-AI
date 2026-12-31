/**
 * ChatDex AI — Configuration (public values only, no secrets).
 *
 * Notion is connected with a token the user pastes on the options page;
 * it is stored locally and sent only to api.notion.com.
 */
const ACS_CONFIG = Object.freeze({
  // Hosted server used only for PDF export (/api/generate-pdf)
  SERVER_URL: 'https://server-ochre-nine-97.vercel.app',

  // Where users create a Notion personal access token
  NOTION_TOKENS_URL: 'https://www.notion.so/developers/tokens',

  // Notion API version
  NOTION_API_VERSION: '2022-06-28',
});
