/**
 * Desportivos 2K27 — Google Apps Script Web App Handler (Code.gs)
 *
 * Matches the Desportivos 2K27 frontend exactly:
 *  - Individual Registration:
 *      name, phone, college, email, state, city, domain, sport, submissionKey
 *  - Team Registration:
 *      registrationType="team", submissionKey, domain, sport,
 *      leaderName, leaderEmail, leaderPhone, leaderAltPhone,
 *      leaderCollege, leaderState, leaderCity, totalTeamSize,
 *      membersJson = [{ memberNumber, role, name }, ...]
 *      (2–20 total people = 1 leader + 1 to 19 additional members; names only;
 *       leader's college, domain, and sport automatically apply to the entire team)
 *  - Email-only safe retry:
 *      action="retryEmail", registrationType, hexCode, submissionKey
 *
 * Reliability & Security:
 *  - Backend-only unique 8-character uppercase HEX codes (0–9, A–F)
 *  - Global uniqueness checked across BOTH Individual & Team sheets
 *  - Formula-safe cell writing (prevents "+91..." phone numbers turning into #ERROR!)
 *  - LockService + Submission Key idempotency (prevents duplicate rows & emails)
 *  - Partial-write rollback if Team Members write fails after Team Registrations append
 *  - Preserves all existing spreadsheet records (ensureHeaders only appends missing cols)
 *  - Leader-only confirmation email for Team; participant email for Individual
 *
 * Deployment & Permissions:
 *  1. Open your Desportivos 2K27 Google Sheet -> Extensions -> Apps Script.
 *  2. Replace Code.gs with this entire file and Save.
 *  3. Run setupSheets() once and approve:
 *       - Google Sheets access (read/write spreadsheet)
 *       - Send email as you (MailApp.sendEmail)
 *  4. Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy
 *     (or New deployment -> Web app: Execute as = Me, Who has access = Anyone).
 *  5. Put the SINGLE authoritative Web App URL into Client/src/config/site.config.js:
 *       formEndpoints: [ 'https://script.google.com/macros/s/.../exec' ]
 *       teamFormEndpoints: [ 'https://script.google.com/macros/s/.../exec' ]
 */

const SHEETS = {
  INDIVIDUAL: 'Individual Registrations',
  TEAM: 'Team Registrations',
  MEMBERS: 'Team Members'
};

const HEADERS = {
  INDIVIDUAL: [
    'Timestamp',
    'Name',
    'Phone',
    'College',
    'Email',
    'State',
    'City',
    'Domain',
    'Sport',
    'Registration HEX Code',
    'Email Status',
    'Submission Key'
  ],
  TEAM: [
    'Timestamp',
    'Team ID',
    'Registration Type',
    'Domain',
    'Sport / Game',
    'Leader Name',
    'Leader Email',
    'Leader Primary Phone',
    'Leader Alternate Phone',
    'Leader College',
    'Leader State',
    'Leader City',
    'Total Team Size',
    'Registration HEX Code',
    'Email Status',
    'Submission Key'
  ],
  MEMBERS: [
    'Timestamp',
    'Team ID',
    'Member Number',
    'Role',
    'Member Name',
    'College',
    'Domain',
    'Sport / Game'
  ]
};

const MIN_TEAM_SIZE = 2;
const MAX_TEAM_SIZE = 20;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HEX_RE = /^[0-9A-F]{8}$/;

function isValidEmail(v) {
  return EMAIL_RE.test(String(v || '').trim());
}

function isValidPhone(v) {
  const d = String(v || '').replace(/\D/g, '');
  return d.length >= 10 && d.length <= 15;
}

/**
 * Prevents Google Sheets from interpreting phone numbers like "+91 70586 09072"
 * or user text starting with =, +, -, @ as formulas (#ERROR! / formula injection).
 */
function safeCell(v) {
  const s = String(v == null ? '' : v).trim();
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function getOrCreateSheet(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
    return sh;
  }
  ensureHeaders(sh, headers);
  return sh;
}

/**
 * Appends any missing header columns without modifying or erasing existing rows.
 */
function ensureHeaders(sh, headers) {
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.setFrozenRows(1);
    return;
  }
  const lastCol = Math.max(1, sh.getLastColumn());
  const existing = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h || '').trim());
  headers.forEach(h => {
    if (existing.indexOf(h) === -1) {
      sh.getRange(1, existing.length + 1).setValue(h);
      existing.push(h);
    }
  });
}

function getColMap(sh) {
  const lastCol = Math.max(1, sh.getLastColumn());
  const row = sh.getRange(1, 1, 1, lastCol).getValues()[0];
  const map = {};
  row.forEach((h, idx) => {
    const key = String(h || '').trim();
    if (key && !map[key]) map[key] = idx + 1; // 1-indexed
  });
  return map;
}

function collectExistingHexCodes(ss) {
  const used = new Set();
  [SHEETS.INDIVIDUAL, SHEETS.TEAM].forEach(name => {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return;
    const cols = getColMap(sh);
    const hexCol = cols['Registration HEX Code'];
    if (!hexCol) return;
    const vals = sh.getRange(2, hexCol, sh.getLastRow() - 1, 1).getValues();
    vals.forEach(r => {
      const code = String(r[0] || '').trim().toUpperCase();
      if (code) used.add(code);
    });
  });
  return used;
}

function generateUniqueHexCode(ss) {
  const used = collectExistingHexCodes(ss);
  for (let attempt = 0; attempt < 100; attempt++) {
    const code = Utilities.getUuid().replace(/-/g, '').toUpperCase().slice(0, 8);
    if (HEX_RE.test(code) && !used.has(code)) return code;
  }
  throw new Error('Could not generate a unique registration HEX code.');
}

function generateTeamId(hexCode) {
  return 'D27-T-' + hexCode;
}

function findRowByValue(sh, colIndex, value) {
  if (!colIndex || !value || sh.getLastRow() < 2) return -1;
  const target = String(value).trim();
  const vals = sh.getRange(2, colIndex, sh.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < vals.length; i++) {
    if (String(vals[i][0] || '').trim() === target) return i + 2; // 1-indexed row
  }
  return -1;
}

function readRowObj(sh, rowIdx, cols) {
  const vals = sh.getRange(rowIdx, 1, 1, sh.getLastColumn()).getValues()[0];
  const get = (...names) => {
    for (let i = 0; i < names.length; i++) {
      const c = cols[names[i]];
      if (c) {
        const v = vals[c - 1];
        if (v !== '' && v !== null && v !== undefined) return v;
      }
    }
    return '';
  };
  return { get };
}

function buildRow(sh, cols, valuesObj) {
  const width = Math.max(1, sh.getLastColumn());
  const row = new Array(width).fill('');
  Object.keys(valuesObj).forEach(h => {
    if (cols[h]) row[cols[h] - 1] = valuesObj[h];
  });
  return row;
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sendConfirmationEmail(opts) {
  // opts: { to, name, registrationType, hexCode, domain, sport, teamId, totalTeamSize, leaderPhone, leaderAltPhone }
  const isTeam = opts.registrationType === 'team';
  const typeLabel = isTeam ? 'Team Registration' : 'Individual Registration';
  const subject = 'Desportivos 2K27 — ' + typeLabel + ' Confirmed (' + opts.hexCode + ')';

  const lines = [
    'Hello ' + opts.name + ',',
    '',
    'Your ' + typeLabel + ' for Desportivos 2K27 (29–31 January 2027, LNMIIT Jaipur) is confirmed!',
    '',
    'Registration HEX Code: ' + opts.hexCode,
    'Registration Type: ' + typeLabel,
    'Domain: ' + opts.domain,
    'Sport / Game: ' + opts.sport
  ];
  if (isTeam) {
    lines.push('Team ID: ' + opts.teamId);
    lines.push('Total Team Size: ' + opts.totalTeamSize);
    if (opts.leaderPhone) lines.push('Primary Phone: ' + opts.leaderPhone);
    if (opts.leaderAltPhone) lines.push('Alternate Phone: ' + opts.leaderAltPhone);
  }
  lines.push(
    '',
    'Please keep this HEX code safe and present it at the Desportivos 2K27 registration desk during check-in.',
    '',
    'See you in the arena!',
    'Team Desportivos 2K27 · LNMIIT Jaipur'
  );
  const plainBody = lines.join('\n');

  const metaRows = [
    ['Registration Type', typeLabel],
    ['Domain', opts.domain],
    ['Sport / Game', opts.sport]
  ];
  if (isTeam) {
    metaRows.push(['Team ID', opts.teamId]);
    metaRows.push(['Total Team Size', String(opts.totalTeamSize)]);
    if (opts.leaderPhone) metaRows.push(['Primary Phone', opts.leaderPhone]);
    if (opts.leaderAltPhone) metaRows.push(['Alternate Phone', opts.leaderAltPhone]);
  }
  const metaHtml = metaRows
    .map(([k, v]) =>
      '<tr>' +
        '<td style="padding:6px 0;color:#6E6257;font-size:13px;border-bottom:1px solid #E4D8BE">' + escapeHtml(k) + '</td>' +
        '<td style="padding:6px 0;color:#1D1713;font-size:13px;font-weight:700;text-align:right;border-bottom:1px solid #E4D8BE">' + escapeHtml(v) + '</td>' +
      '</tr>'
    )
    .join('');

  const htmlBody =
    '<div style="font-family:Arial,Helvetica,sans-serif;background:#F3E9D2;padding:24px;color:#1D1713">' +
      '<div style="max-width:540px;margin:0 auto;background:#FFFFFF;border:3px solid #1D1713">' +
        '<div style="background:#C4321F;color:#F3E9D2;padding:18px 24px;border-bottom:3px solid #1D1713">' +
          '<div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#F2C230;font-weight:700">LNMIIT Jaipur · 29–31 Jan 2027</div>' +
          '<div style="font-size:28px;font-weight:900;letter-spacing:1px;text-transform:uppercase;margin-top:4px">Desportivos 2K27</div>' +
        '</div>' +
        '<div style="padding:24px">' +
          '<p style="margin:0 0 12px;font-size:15px">Hello <strong>' + escapeHtml(opts.name) + '</strong>,</p>' +
          '<p style="margin:0 0 18px;font-size:14px;line-height:1.5;color:#3A302A">Your <strong>' + escapeHtml(typeLabel) + '</strong> for Desportivos 2K27 is confirmed! Keep the unique code below safe for check-in at the registration desk.</p>' +
          '<div style="background:#1D1713;color:#F2C230;padding:16px;text-align:center;border:2px solid #F2C230;margin:0 0 20px">' +
            '<div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#EEE2C6;margin-bottom:6px">Registration HEX Code</div>' +
            '<div style="font-family:Consolas,Courier New,monospace;font-size:30px;font-weight:700;letter-spacing:4px">' + escapeHtml(opts.hexCode) + '</div>' +
          '</div>' +
          '<table style="width:100%;border-collapse:collapse;margin:0 0 20px">' + metaHtml + '</table>' +
          '<p style="margin:0;font-size:13px;color:#55483F">See you in the arena!<br><strong>Team Desportivos 2K27</strong></p>' +
        '</div>' +
      '</div>' +
    '</div>';

  MailApp.sendEmail({
    to: opts.to,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody,
    name: 'Desportivos 2K27'
  });
}

function trySendAndMark(sh, rowIdx, cols, emailOpts) {
  const statusCol = cols['Email Status'];
  try {
    sendConfirmationEmail(emailOpts);
    if (statusCol) sh.getRange(rowIdx, statusCol).setValue('SENT');
    return { sent: true, error: '' };
  } catch (err) {
    const msg = String(err || 'Email error').slice(0, 120);
    if (statusCol) sh.getRange(rowIdx, statusCol).setValue('FAILED: ' + msg);
    return { sent: false, error: msg };
  }
}

function teamEmailOptsFromRow(row, hexCode) {
  return {
    to: String(row.get('Leader Email') || '').trim(),
    name: String(row.get('Leader Name') || '').trim(),
    registrationType: 'team',
    hexCode: hexCode,
    domain: String(row.get('Domain') || '').trim(),
    sport: String(row.get('Sport / Game', 'Sport') || '').trim(),
    teamId: String(row.get('Team ID') || '').trim(),
    totalTeamSize: Number(row.get('Total Team Size') || 0),
    leaderPhone: String(row.get('Leader Primary Phone', 'Leader Phone') || '').trim(),
    leaderAltPhone: String(row.get('Leader Alternate Phone') || '').trim()
  };
}

function indEmailOptsFromRow(row, hexCode) {
  return {
    to: String(row.get('Email') || '').trim(),
    name: String(row.get('Name') || '').trim(),
    registrationType: 'individual',
    hexCode: hexCode,
    domain: String(row.get('Domain') || '').trim(),
    sport: String(row.get('Sport', 'Sport / Game') || '').trim()
  };
}

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  getOrCreateSheet(ss, SHEETS.INDIVIDUAL, HEADERS.INDIVIDUAL);
  getOrCreateSheet(ss, SHEETS.TEAM, HEADERS.TEAM);
  getOrCreateSheet(ss, SHEETS.MEMBERS, HEADERS.MEMBERS);
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function handleRetryEmail(ss, p) {
  const type = p.registrationType === 'team' ? 'team' : 'individual';
  const hexCode = String(p.hexCode || '').trim().toUpperCase();
  const submissionKey = String(p.submissionKey || '').trim();
  if (!HEX_RE.test(hexCode) || !submissionKey) {
    return jsonOut({ status: 'error', message: 'Missing valid HEX code or submission key for retry.' });
  }

  const sh = getOrCreateSheet(
    ss,
    type === 'team' ? SHEETS.TEAM : SHEETS.INDIVIDUAL,
    type === 'team' ? HEADERS.TEAM : HEADERS.INDIVIDUAL
  );
  const cols = getColMap(sh);
  const rowIdx = findRowByValue(sh, cols['Registration HEX Code'], hexCode);
  if (rowIdx === -1) {
    return jsonOut({ status: 'error', message: 'Registration record not found.' });
  }

  const row = readRowObj(sh, rowIdx, cols);
  if (String(row.get('Submission Key') || '').trim() !== submissionKey) {
    return jsonOut({ status: 'error', message: 'Retry verification failed.' });
  }

  const emailOpts = type === 'team'
    ? teamEmailOptsFromRow(row, hexCode)
    : indEmailOptsFromRow(row, hexCode);

  const emailStatus = String(row.get('Email Status') || '').trim().toUpperCase();
  if (emailStatus === 'SENT') {
    return jsonOut({
      status: 'ok',
      registrationType: type,
      hexCode: hexCode,
      teamId: emailOpts.teamId || '',
      emailSent: true,
      alreadySent: true
    });
  }

  const mail = trySendAndMark(sh, rowIdx, cols, emailOpts);
  if (mail.sent) {
    return jsonOut({
      status: 'ok',
      registrationType: type,
      hexCode: hexCode,
      teamId: emailOpts.teamId || '',
      emailSent: true
    });
  }
  return jsonOut({
    status: 'email_failed',
    registrationType: type,
    hexCode: hexCode,
    submissionKey: submissionKey,
    teamId: emailOpts.teamId || '',
    emailSent: false,
    message: 'Registration is saved, but confirmation email still could not be sent. Please try again.'
  });
}

function handleTeamRegistration(ss, p, now) {
  const domain = String(p.domain || '').trim();
  const sport = String(p.sport || '').trim();
  const leaderName = String(p.leaderName || '').trim();
  const leaderEmail = String(p.leaderEmail || '').trim();
  const leaderPhone = String(p.leaderPhone || '').trim();
  const leaderAltPhone = String(p.leaderAltPhone || '').trim();
  const leaderCollege = String(p.leaderCollege || '').trim();
  const leaderState = String(p.leaderState || '').trim();
  const leaderCity = String(p.leaderCity || '').trim();
  const submissionKey = String(p.submissionKey || '').trim();

  if (!leaderName || !leaderEmail || !leaderPhone || !leaderAltPhone || !leaderCollege || !leaderState || !leaderCity || !domain || !sport) {
    return jsonOut({ status: 'error', message: 'All group leader details (including alternate phone), domain, and sport are required.' });
  }
  if (!isValidEmail(leaderEmail)) {
    return jsonOut({ status: 'error', message: 'Invalid group leader email address.' });
  }
  if (!isValidPhone(leaderPhone)) {
    return jsonOut({ status: 'error', message: 'Invalid group leader primary phone number.' });
  }
  if (!isValidPhone(leaderAltPhone)) {
    return jsonOut({ status: 'error', message: 'Invalid group leader alternate phone number.' });
  }

  let members;
  try {
    members = JSON.parse(p.membersJson || '[]');
  } catch (err) {
    return jsonOut({ status: 'error', message: 'Invalid team members payload.' });
  }

  if (!Array.isArray(members) || members.length < MIN_TEAM_SIZE || members.length > MAX_TEAM_SIZE) {
    return jsonOut({
      status: 'error',
      message: 'Team size must be between ' + MIN_TEAM_SIZE + ' and ' + MAX_TEAM_SIZE + ' total people (1 leader + 1 to ' + (MAX_TEAM_SIZE - 1) + ' additional members).'
    });
  }

  const leaderCollegeNorm = leaderCollege.toLowerCase();
  for (let i = 0; i < members.length; i++) {
    const m = members[i] || {};
    const mName = String(m.name || '').trim();
    if (!mName) {
      return jsonOut({ status: 'error', message: 'Member #' + (i + 1) + ' name is required.' });
    }
    if (m.college !== undefined && String(m.college || '').trim() && String(m.college).trim().toLowerCase() !== leaderCollegeNorm) {
      return jsonOut({ status: 'error', message: 'All team members, including the team leader, must belong to the same college/institute.' });
    }
  }

  const teamSh = getOrCreateSheet(ss, SHEETS.TEAM, HEADERS.TEAM);
  const memSh = getOrCreateSheet(ss, SHEETS.MEMBERS, HEADERS.MEMBERS);
  const cols = getColMap(teamSh);

  // Idempotency: if this Submission Key was already saved, reuse stored row & HEX code
  if (submissionKey) {
    const existingRow = findRowByValue(teamSh, cols['Submission Key'], submissionKey);
    if (existingRow !== -1) {
      const row = readRowObj(teamSh, existingRow, cols);
      const exHex = String(row.get('Registration HEX Code') || '').trim().toUpperCase();
      const emailOpts = teamEmailOptsFromRow(row, exHex);
      const exStatus = String(row.get('Email Status') || '').trim().toUpperCase();
      if (exStatus === 'SENT') {
        return jsonOut({
          status: 'ok',
          duplicate: true,
          registrationType: 'team',
          hexCode: exHex,
          teamId: emailOpts.teamId,
          totalTeamSize: emailOpts.totalTeamSize,
          emailSent: true
        });
      }
      const retry = trySendAndMark(teamSh, existingRow, cols, emailOpts);
      return jsonOut(retry.sent
        ? {
            status: 'ok',
            duplicate: true,
            registrationType: 'team',
            hexCode: exHex,
            teamId: emailOpts.teamId,
            totalTeamSize: emailOpts.totalTeamSize,
            emailSent: true
          }
        : {
            status: 'email_failed',
            duplicate: true,
            registrationType: 'team',
            hexCode: exHex,
            teamId: emailOpts.teamId,
            totalTeamSize: emailOpts.totalTeamSize,
            submissionKey: submissionKey,
            emailSent: false,
            message: 'Team registration is saved, but confirmation email could not be sent.'
          }
      );
    }
  }

  // Validation passed & not a duplicate -> generate unique backend HEX code
  const hexCode = generateUniqueHexCode(ss);
  const teamId = generateTeamId(hexCode);

  const newRow = buildRow(teamSh, cols, {
    'Timestamp': now,
    'Team ID': teamId,
    'Registration Type': 'team',
    'Domain': safeCell(domain),
    'Sport / Game': safeCell(sport),
    'Leader Name': safeCell(leaderName),
    'Leader Email': safeCell(leaderEmail),
    'Leader Primary Phone': safeCell(leaderPhone),
    'Leader Alternate Phone': safeCell(leaderAltPhone),
    'Leader College': safeCell(leaderCollege),
    'Leader State': safeCell(leaderState),
    'Leader City': safeCell(leaderCity),
    'Total Team Size': members.length,
    'Registration HEX Code': hexCode,
    'Email Status': 'PENDING',
    'Submission Key': submissionKey
  });

  teamSh.appendRow(newRow);
  const savedRowIdx = teamSh.getLastRow();

  // Write team members atomically; roll back parent row if this write fails
  const memCols = getColMap(memSh);
  const memRows = members.map((m, i) => buildRow(memSh, memCols, {
    'Timestamp': now,
    'Team ID': teamId,
    'Member Number': Number(m.memberNumber) || (i + 1),
    'Role': String(m.role || (i === 0 ? 'Leader' : 'Member')).trim(),
    'Member Name': safeCell(m.name),
    'College': safeCell(leaderCollege),
    'Domain': safeCell(domain),
    'Sport / Game': safeCell(sport)
  }));

  try {
    memSh.getRange(memSh.getLastRow() + 1, 1, memRows.length, Math.max(1, memSh.getLastColumn())).setValues(memRows);
  } catch (err) {
    try { teamSh.deleteRow(savedRowIdx); } catch (_) {}
    throw err;
  }

  // Leader-only confirmation email
  const mail = trySendAndMark(teamSh, savedRowIdx, cols, {
    to: leaderEmail,
    name: leaderName,
    registrationType: 'team',
    hexCode: hexCode,
    domain: domain,
    sport: sport,
    teamId: teamId,
    totalTeamSize: members.length,
    leaderPhone: leaderPhone,
    leaderAltPhone: leaderAltPhone
  });

  if (mail.sent) {
    return jsonOut({
      status: 'ok',
      registrationType: 'team',
      hexCode: hexCode,
      teamId: teamId,
      totalTeamSize: members.length,
      emailSent: true
    });
  }
  return jsonOut({
    status: 'email_failed',
    registrationType: 'team',
    hexCode: hexCode,
    teamId: teamId,
    totalTeamSize: members.length,
    submissionKey: submissionKey,
    emailSent: false,
    message: 'Team registration is saved, but the confirmation email could not be sent.'
  });
}

function handleIndividualRegistration(ss, p, now) {
  const name = String(p.name || '').trim();
  const phone = String(p.phone || '').trim();
  const college = String(p.college || '').trim();
  const email = String(p.email || '').trim();
  const state = String(p.state || '').trim();
  const city = String(p.city || '').trim();
  const domain = String(p.domain || '').trim();
  const sport = String(p.sport || '').trim();
  const submissionKey = String(p.submissionKey || '').trim();

  if (!name || !phone || !college || !email || !state || !city || !domain || !sport) {
    return jsonOut({ status: 'error', message: 'All fields are required.' });
  }
  if (!isValidEmail(email)) {
    return jsonOut({ status: 'error', message: 'Invalid email address.' });
  }
  if (!isValidPhone(phone)) {
    return jsonOut({ status: 'error', message: 'Invalid phone number.' });
  }

  const indSh = getOrCreateSheet(ss, SHEETS.INDIVIDUAL, HEADERS.INDIVIDUAL);
  const cols = getColMap(indSh);

  // Idempotency: reuse existing row & HEX code if Submission Key already saved
  if (submissionKey) {
    const existingRow = findRowByValue(indSh, cols['Submission Key'], submissionKey);
    if (existingRow !== -1) {
      const row = readRowObj(indSh, existingRow, cols);
      const exHex = String(row.get('Registration HEX Code') || '').trim().toUpperCase();
      const emailOpts = indEmailOptsFromRow(row, exHex);
      const exStatus = String(row.get('Email Status') || '').trim().toUpperCase();
      if (exStatus === 'SENT') {
        return jsonOut({ status: 'ok', duplicate: true, registrationType: 'individual', hexCode: exHex, emailSent: true });
      }
      const retry = trySendAndMark(indSh, existingRow, cols, emailOpts);
      return jsonOut(retry.sent
        ? { status: 'ok', duplicate: true, registrationType: 'individual', hexCode: exHex, emailSent: true }
        : { status: 'email_failed', duplicate: true, registrationType: 'individual', hexCode: exHex, submissionKey: submissionKey, emailSent: false, message: 'Registration is saved, but confirmation email could not be sent.' }
      );
    }
  }

  // Validation passed & not a duplicate -> generate unique backend HEX code
  const hexCode = generateUniqueHexCode(ss);
  const newRow = buildRow(indSh, cols, {
    'Timestamp': now,
    'Name': safeCell(name),
    'Phone': safeCell(phone),
    'College': safeCell(college),
    'Email': safeCell(email),
    'State': safeCell(state),
    'City': safeCell(city),
    'Domain': safeCell(domain),
    'Sport': safeCell(sport),
    'Registration HEX Code': hexCode,
    'Email Status': 'PENDING',
    'Submission Key': submissionKey
  });
  indSh.appendRow(newRow);
  const savedRowIdx = indSh.getLastRow();

  const mail = trySendAndMark(indSh, savedRowIdx, cols, {
    to: email,
    name: name,
    registrationType: 'individual',
    hexCode: hexCode,
    domain: domain,
    sport: sport
  });

  if (mail.sent) {
    return jsonOut({ status: 'ok', registrationType: 'individual', hexCode: hexCode, emailSent: true });
  }
  return jsonOut({
    status: 'email_failed',
    registrationType: 'individual',
    hexCode: hexCode,
    submissionKey: submissionKey,
    emailSent: false,
    message: 'Registration is saved, but the confirmation email could not be sent.'
  });
}

function doGet() {
  return jsonOut({
    status: 'ok',
    service: 'Desportivos 2K27 Registration API',
    maxTeamSize: MAX_TEAM_SIZE
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const p = (e && e.parameter) || {};
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const now = new Date().toISOString();

    if (p.action === 'retryEmail') return handleRetryEmail(ss, p);
    if (p.registrationType === 'team') return handleTeamRegistration(ss, p, now);
    return handleIndividualRegistration(ss, p, now);
  } catch (err) {
    return jsonOut({ status: 'error', message: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
