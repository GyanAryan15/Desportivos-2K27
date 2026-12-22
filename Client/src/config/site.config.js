// Site settings. Edit this file, then run `npm run build`.
window.DESPO_CONFIG = {
  // Google Apps Script web-app URL(s) for INDIVIDUAL registrations.
  // Use a SINGLE authoritative URL from Client/scripts/google-apps-script.gs
  // (multiple URLs are treated as failover only, so only ONE HEX code & email
  // are ever generated per submission).
  // NOTE: these are the endpoints from the 2026 site. Replace them with the
  // 2027 deployed Web App URL before going live.
  formEndpoints: [
    'https://script.google.com/macros/s/AKfycby1L5rCk1-TSmV0vZuVlY15A_1QVSXFYbNVgyWVJOfe8xNRlB4aoczes3niV2lL8n10/exec'],

  // Google Apps Script web-app URL(s) for TEAM registrations.
  // Deploy Client/scripts/google-apps-script.gs as a Web App and paste the URL(s) here.
  // Left empty intentionally so team payloads are NOT sent to the legacy 2026
  // individual-only endpoints above.
  teamFormEndpoints: ['https://script.google.com/macros/s/AKfycby1L5rCk1-TSmV0vZuVlY15A_1QVSXFYbNVgyWVJOfe8xNRlB4aoczes3niV2lL8n10/exec'],

  // The 3D engine (three.js r160) is loaded from this address.
  threeUrl: 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'
};
