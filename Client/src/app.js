const L = 84.39, R0 = 36.5, LW = 1.22, NL = 8, SPX = 650;
const C0 = Math.PI * R0, PER = 2 * L + 2 * C0;
function tp(u, r) {
  u = ((u % 1) + 1) % 1; let d = u * PER;
  if (d < L) return { x: -L / 2 + d, z: r, tx: 1, tz: 0 };
  d -= L;
  if (d < C0) { const th = d / C0 * Math.PI; return { x: L / 2 + r * Math.sin(th), z: r * Math.cos(th), tx: Math.cos(th), tz: -Math.sin(th) }; }
  d -= C0;
  if (d < L) return { x: L / 2 - d, z: -r, tx: -1, tz: 0 };
  d -= L;
  const th = d / C0 * Math.PI; return { x: -L / 2 - r * Math.sin(th), z: -r * Math.cos(th), tx: -Math.cos(th), tz: Math.sin(th) };
}
const laneR = k => R0 + (k - 0.5) * LW;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const wrapD = d => { d = ((d % 1) + 1.5) % 1 - 0.5; return d; };
const STOPS = [
  { name: 'Start', path: '/', u: 0, kind: 'gantry', gu: 0.035 },
  { name: 'The Fest', path: '/fest', u: 0.10, kind: 'in' },
  { name: 'Aftermovie', path: '/aftermovie', u: 0.26, kind: 'out' },
  { name: 'Artists', path: '/artists', u: 0.37, kind: 'in' },
  { name: 'About OC', path: '/oc', u: 0.47, kind: 'out' },
  { name: 'Gallery', path: '/gallery', u: 0.56, kind: 'in' },
  { name: 'Rulebook', path: '/rulebook', u: 0.665, kind: 'out' },
  { name: 'Team', path: '/team', u: 0.76, kind: 'in' },
  { name: 'Sponsors', path: '/sponsors', u: 0.87, kind: 'out' },
  { name: 'Register', path: '/register', u: 0.962, kind: 'gantry', gu: 0.99 }
];
const normPath = p => { p = String(p || '/').replace(/\/+$/, ''); return p ? p.toLowerCase() : '/'; };
const stopIndexFromPath = p => { const np = normPath(p); return STOPS.findIndex(s => s.path === np); };
const buildStopUrl = i => (STOPS[i] || STOPS[0]).path + ((window.location && window.location.search) || '') + ((window.location && window.location.hash) || '');
const MEDALS = [];
const HURDLES = [0.59, 0.61, 0.63];
const MM_PATH = (() => { let d = ''; for (let i = 0; i <= 120; i++) { const p = tp(i / 120, R0 + NL * LW / 2); d += (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.z.toFixed(1); } return d + 'Z'; })();
const MM_STOPS = STOPS.map(s => { const p = tp(s.kind === 'gantry' ? s.gu : s.u, s.kind === 'in' ? R0 - 6 : s.kind === 'out' ? R0 + NL * LW + 6 : R0 + NL * LW / 2); return 'M' + (p.x - 2.5).toFixed(1) + ' ' + (p.z - 2.5).toFixed(1) + 'h5v5h-5Z'; }).join('');

const TINTS = { red: ['#C4321F', 'multiply'], mus: ['#F2C230', 'multiply'], kraft: ['#D7B98C', 'multiply'], ind: ['#22408F', 'screen'] };
const CL = (u, w) => u;
const SCRIPT_URLS = (window.DESPO_CONFIG && window.DESPO_CONFIG.formEndpoints) || [];
const TEAM_SCRIPT_URLS = (window.DESPO_CONFIG && window.DESPO_CONFIG.teamFormEndpoints) || [];
const EMPTY = { name: '', phone: '', college: '', email: '', state: '', city: '', domain: '', sport: '' };
const EMPTY_LEADER = { name: '', email: '', phone: '', altPhone: '', college: '', state: '', city: '', domain: '', sport: '' };
const EMPTY_MEMBER = () => ({ name: '' });
const MAX_EXTRA_MEMBERS = 19;
const isValidEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());
const isValidPhone = v => { const d = String(v || '').replace(/\D/g, ''); return d.length >= 10 && d.length <= 15; };
const makeSubmissionKey = () => 'sk-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
const postForm = async (urls, body) => {
  let lastErr = null;
  for (const u of urls) {
    try {
      const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body });
      const text = await r.text();
      let data;
      try { data = JSON.parse(text); } catch (_) { data = { status: 'error', message: 'Unexpected server response.' }; }
      return { url: u, data };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('No endpoint configured');
};
const SPORTS = ['Cricket', 'Football', 'Kabaddi', 'Badminton', 'Futsal', 'Lawn Tennis', 'Table Tennis', 'Carrom', 'Squash', 'Chess', 'Volleyball', 'Basketball', 'Powerlifting', 'Arm Wrestling'];
const ESPORTS = ['BGMI', 'Smash Karts', 'FIFA', 'Real Cricket'];
const EVENTS = [
  {
    no: '01', name: 'Sports', hi: 'खेल', bg: '#C4321F', fg: '#EEE2C6', accent: '#F2C230', t: 'mus', img: CL('img/photo-1_dejtib.webp', 700),
    text: "Desportivos 2027 brings an electrifying array of sports competitions, featuring thrilling matches in various sports like cricket, football, tennis, badminton, etc. Athletes from across the country will battle it out, showcasing their talent, grit, and determination. Whether you're on the field or cheering from the stands, get ready for heart-pounding excitement and unforgettable moments!"
  },
  {
    no: '02', name: 'E-Sports', hi: 'ई-खेल', bg: '#22408F', fg: '#EEE2C6', accent: '#F2C230', t: 'red', img: CL('img/photo-2_aayurw.webp', 700),
    text: "Step into the virtual arena at Desportivos 2027 and experience Rajasthan's Biggest BGMI LAN Event! From the chaotic mayhem of Smash Karts to the adrenaline of FIFA and the battlegrounds of BGMI, this is the ultimate stage for gamers to shine. With mega LAN setups and top-tier competition, it's a paradise for every e-sports enthusiast. Are you ready to game?"
  },
  {
    no: '03', name: 'Pronite', hi: 'संगीत', bg: '#6E1C1F', fg: '#EEE2C6', accent: '#F2C230', t: 'ind', lead: 'Unforgettable Nights, Electrifying Performances!', img: CL('img/photo-3_h2gku4.webp', 700),
    text: "When the day ends, the stage comes alive! Desportivos 2027 promises unforgettable ProNites with India's biggest artists setting the stage ablaze. From soul-stirring melodies to high-energy performances, immerse yourself in concerts that will leave you mesmerized. Let's create memories under the stars!"
  },
  {
    no: '04', name: 'Food Festival', hi: 'स्वाद', bg: '#F2C230', fg: '#1D1713', accent: '#C4321F', t: 'red', img: CL('img/photo-4_ljvfvz.webp', 700),
    text: "Savor the flavors of Desportivos 2027! Indulge in a delightful journey through multiple food stalls featuring your favorite brands and cuisines. From spicy to sweet, tangy to savory – there's something to satisfy every palate. Bring your appetite and let the food vibes take over!"
  }
];
const ARTISTS = [
  { name: 'Seedhe Maut', tint: '#C4321F', img: CL('img/Frame_40_i55ze1.webp', 700) },
  { name: 'Darshan Rawal', tint: '#F2C230', img: CL('img/Darshan_Rawal_pjcn70.webp', 700) },
  { name: 'Sachin-Jigar', tint: '#D7B98C', img: 'img/sachin_jigar.webp' }
];
const HEADS = [
  { name: 'Janmesh Patil', role: 'Fest Head', phone: '+91 70586 09072', tel: 'tel:+917058609072', img: CL('img/janmesh.webp', 400), insta: 'https://www.instagram.com/janmeshhhhh/', mail: '', wa: 'https://wa.me/917058609072', tint: '#F2C230' },
  { name: 'Saurav Singh', role: 'Fest Head', phone: '+91 91160 67041', tel: 'tel:+919116067041', img: CL('img/saurav.webp', 400), insta: 'https://www.instagram.com/saurav.singh_777/', mail: '', wa: 'https://wa.me/919116067041', tint: '#D7B98C' }
];
const SEG = [["The fields and courts of ", 0], ["Desportivos were shaped by your passion,", 1], [" your dedication, and your unyielding drive. You built a legacy of ", 0], ["true sportsmanship", 1], [" that we, your juniors, are proud to carry forward. Thank you ", 0], ["Seniors, for the mentorship, the memories, and for showing us", 1], [" how to play with ", 0], ["heart", 1], [". This fest is for you.", 0]];
const WORDS = (() => { let t = '', em = []; SEG.forEach(([s, e]) => { for (const ch of s) { t += ch; em.push(e); } }); const out = []; let i = 0; t.split(' ').forEach(w => { if (w) out.push({ w, color: em[i] ? '#F2C230' : '#F3E9D2' }); i += w.length + 1; }); return out; })();
const RB_PAGES = { "badminton": ["rulebook/pages/badminton-1.webp", "rulebook/pages/badminton-2.webp"], "basketball": ["rulebook/pages/basketball-1.webp"], "carrom": ["rulebook/pages/carrom-1.webp", "rulebook/pages/carrom-2.webp"], "chess": ["rulebook/pages/chess-1.webp", "rulebook/pages/chess-2.webp"], "cricket": ["rulebook/pages/cricket-1.webp"], "football": ["rulebook/pages/football-1.webp", "rulebook/pages/football-2.webp"], "futsal": ["rulebook/pages/futsal-1.webp", "rulebook/pages/futsal-2.webp", "rulebook/pages/futsal-3.webp"], "kabaddi": ["rulebook/pages/kabaddi-1.webp"], "lawn-tennis": ["rulebook/pages/lawn-tennis-1.webp", "rulebook/pages/lawn-tennis-2.webp"], "power-lifting": ["rulebook/pages/power-lifting-1.webp", "rulebook/pages/power-lifting-2.webp"], "shooting": ["rulebook/pages/shooting-1.webp", "rulebook/pages/shooting-2.webp", "rulebook/pages/shooting-3.webp"], "squash": ["rulebook/pages/squash-1.webp", "rulebook/pages/squash-2.webp"], "table-tennis": ["rulebook/pages/table-tennis-1.webp", "rulebook/pages/table-tennis-2.webp"], "volleyball": ["rulebook/pages/volleyball-1.webp", "rulebook/pages/volleyball-2.webp"] };
const GTABS = [['sports', 'Sports'], ['esports', 'E-Sports'], ['pronite', 'Pronite'], ['food', 'Food Festival']];
const MKEY = 'despo26.track.medals';
const PAL = ['#C4321F', '#F2C230', '#22408F', '#EEE2C6', '#D7B98C', '#6E1C1F', '#1D1713', '#E07A3F'];

class Component extends DCLogic {
  state = {
    w: window.innerWidth, now: Date.now(), ready: false, failed: false, prog: 0, ldPhase: 0, spacerH: 0,
    active: Math.max(0, window.location ? stopIndexFromPath(window.location.pathname) : 0),
    visited: [Math.max(0, window.location ? stopIndexFromPath(window.location.pathname) : 0)],
    lane: 4,
    medals: (() => { try { return JSON.parse(localStorage.getItem(MKEY) || '[]'); } catch (e) { return []; } })(),
    toast: '', menu: false, team: 'sports-council', tmMenu: false, gtab: 'sports', gp: 0, lb: -1, rb: -1,
    form: { ...EMPTY }, sending: false, status: '', indErr: '', indHex: '', indEmail: '', indRetry: null,
    regMode: 'individual', teamForm: { ...EMPTY_LEADER }, teamMembers: [EMPTY_MEMBER()], teamSending: false, teamStatus: '', teamErr: '', teamErrFields: { leader: {}, members: [] }, teamId: '', teamHex: '', teamEmail: '', teamRetry: null
  };
  kb = {}; sCur = 0; sT = 0; laneCur = 4; dist = 0; lastU = 0;

  async componentDidMount() {
    this.t1 = setInterval(() => this.setState({ now: Date.now() }), 1000);
    // loader: fake progress that eases toward 92% while the 3D loads, then completes and splits open
    this.ldT0 = Date.now();
    this.pt = setInterval(() => {
      const s = this.state; if (s.ldPhase) return;
      const done = s.ready || s.failed, p = done ? Math.min(100, s.prog + 6) : Math.min(92, s.prog + (92 - s.prog) * 0.05 + 0.15);
      if (p !== s.prog) this.setState({ prog: p });
      if (s.ready && p >= 100 && Date.now() - this.ldT0 > 2600) { clearInterval(this.pt); this.setState({ ldPhase: 1 }); this.ldX = setTimeout(() => this.setState({ ldPhase: 2 }), 950); }
    }, 60);
    this.onKD = e => {
      if (this.state.rb >= 0) { if (e.key === 'Escape') this.setState({ rb: -1 }); if (e.key === 'ArrowRight') this.rbStep(1); if (e.key === 'ArrowLeft') this.rbStep(-1); return; }
      if (this.state.lb >= 0) { if (e.key === 'Escape') this.setState({ lb: -1 }); if (e.key === 'ArrowRight') this.step(1); if (e.key === 'ArrowLeft') this.step(-1); return; }
      if (this.state.tmMenu && e.key === 'Escape') { this.setState({ tmMenu: false }); return; }
      const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') { e.preventDefault(); this.kb.w = 1; } if (k === 's' || e.key === 'ArrowDown') { e.preventDefault(); this.kb.s = 1; } if (e.shiftKey) this.kb.shift = 1;
      if (e.key === 'PageDown' || (e.key === ' ' && tg !== 'BUTTON' && tg !== 'A')) { e.preventDefault(); this.jump(Math.min(STOPS.length - 1, this.state.active + 1)); }
      if (e.key === 'PageUp') { e.preventDefault(); this.jump(Math.max(0, this.state.active - 1)); }
      if (e.key === 'Home') { e.preventDefault(); this.jump(0); } if (e.key === 'End') { e.preventDefault(); this.jump(STOPS.length - 1); }
      if (k === 'a' || e.key === 'ArrowLeft') { e.preventDefault(); this.setLane(-1); }
      if (k === 'd' || e.key === 'ArrowRight') { e.preventDefault(); this.setLane(1); }
    };
    this.onKU = e => { const k = e.key.toLowerCase(); if (k === 'w' || e.key === 'ArrowUp') this.kb.w = 0; if (k === 's' || e.key === 'ArrowDown') this.kb.s = 0; if (!e.shiftKey) this.kb.shift = 0; };
    this.onR = () => { const w = window.innerWidth; clearTimeout(this.rT); const go = () => { this.setState({ w: window.innerWidth }); if (this.r3) this.resize3d(); }; if (w !== this.lastW) { this.lastW = w; go(); } else this.rT = setTimeout(go, 200); };
    this.onWh = e => {
      if (e.target && e.target.closest) {
        if (e.target.closest('.tm-grid,.tm-chips') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        const ml = e.target.closest('.rg-members-list,.tm-nav');
        if (ml && ml.scrollHeight > ml.clientHeight) { const atTop = ml.scrollTop <= 0 && e.deltaY < 0, atBot = ml.scrollTop + ml.clientHeight >= ml.scrollHeight - 1 && e.deltaY > 0; if (!atTop && !atBot) return; }
      }
      if (this.state.lb >= 0 || this.state.rb >= 0 || this.state.menu || !this.total) return; e.preventDefault(); const d = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 600 : 1); this.sT += clamp(d, -240, 240) / SPX;
    };
    this.onTS = e => { this.ty = e.touches[0].clientY; this.tx = e.touches[0].clientX; this.tAxis = null; this.tStrip = !!(e.target && e.target.closest && e.target.closest('.tm-grid,.tm-chips')); this.tList = e.target && e.target.closest ? e.target.closest('.rg-members-list,.tm-nav') : null; this.tOrb = e.target && e.target.tagName === 'CANVAS'; };
    this.onTM = e => { if (this.state.lb >= 0 || this.state.rb >= 0 || this.state.menu || !this.total || this.ty == null) return; const y = e.touches[0].clientY, x = e.touches[0].clientX, dx = x - this.tx, dy = this.ty - y; if (this.tStrip) { if (!this.tAxis && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) this.tAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'; if (this.tAxis === 'x' || (!this.tAxis && Math.abs(dx) > Math.abs(dy))) { this.tx = x; this.ty = y; return; } } if (this.tList && this.tList.scrollHeight > this.tList.clientHeight && Math.abs(dy) >= Math.abs(dx)) { this.tx = x; this.ty = y; return; } this.tx = x; this.ty = y; if (this.tOrb && Math.abs(dx) > Math.abs(dy) * 1.2) { this.orbY -= dx * 0.008; this.orbHold = performance.now(); } else this.sT += dy * 1.6 / SPX; e.preventDefault(); };
    // drag the scene (or right-drag anywhere) to swing the camera 360° around the runner; double-click to reset
    this.orbY = 0; this.orbP = 0;
    this.onPD = e => { if (e.pointerType === 'touch' || this.state.lb >= 0 || this.state.rb >= 0) return; const cv = e.target && e.target.tagName === 'CANVAS'; if (!((e.button === 0 && cv) || e.button === 2)) return; this.drag = { x: e.clientX, y: e.clientY, moved: 0 }; document.body.style.cursor = 'grabbing'; document.body.style.userSelect = 'none'; if (cv) e.preventDefault(); };
    this.onPM = e => { const d = this.drag; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy); this.orbY -= dx * 0.006; this.orbP = clamp(this.orbP + dy * 0.004, -0.3, 1.05); this.orbHold = performance.now(); };
    this.onPU = () => { if (this.drag) { this.dragMoved = this.drag.moved > 6; this.drag = null; document.body.style.cursor = ''; document.body.style.userSelect = ''; } };
    this.onCM = e => { if (this.dragMoved) { e.preventDefault(); this.dragMoved = false; } };
    this.onDC = e => { if (e.target && e.target.tagName === 'CANVAS') { this.orbReset = true; } };
    this.onPop = () => { const idx = stopIndexFromPath(window.location.pathname); this.jump(idx >= 0 ? idx : 0, { history: false }); };
    window.addEventListener('pointerdown', this.onPD); window.addEventListener('pointermove', this.onPM); window.addEventListener('pointerup', this.onPU); window.addEventListener('pointercancel', this.onPU); window.addEventListener('contextmenu', this.onCM); window.addEventListener('dblclick', this.onDC);
    window.addEventListener('wheel', this.onWh, { passive: false }); window.addEventListener('touchstart', this.onTS, { passive: true }); window.addEventListener('touchmove', this.onTM, { passive: false });
    window.addEventListener('keydown', this.onKD); window.addEventListener('keyup', this.onKU); window.addEventListener('resize', this.onR); window.addEventListener('popstate', this.onPop);
    // Custom retro racing cursor (desktop fine-pointer only)
    const fineMq = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)');
    if (fineMq && fineMq.matches) {
      const cur = document.createElement('div');
      cur.id = 'dcur'; cur.setAttribute('aria-hidden', 'true'); cur.dataset.cur = '';
      cur.innerHTML =
        '<svg class="dcur-def" viewBox="0 0 22 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M2 1.5L19.5 11.2L11.2 13L7.2 21.5L2 1.5Z" fill="#1D1713" stroke="#F2C230" stroke-width="1.8" stroke-linejoin="round"/>' +
          '<path d="M5.4 6.1L12.6 10.6L8.7 11.6L5.4 6.1Z" fill="#F2C230"/>' +
        '</svg>' +
        '<svg class="dcur-btn" viewBox="0 0 24 26" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M2 1.5L21.5 12L12.2 14L8.2 23.5L2 1.5Z" fill="#F2C230" stroke="#1D1713" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M6.2 6.8L14.3 11.4L9.9 12.4L6.2 6.8Z" fill="#1D1713"/>' +
        '</svg>' +
        '<span class="dcur-ring"></span>';
      document.body.appendChild(cur);
      document.documentElement.classList.add('has-dcur');
      this.curEl = cur; this.curX = -100; this.curY = -100; this.curRaf = 0;
      const setCurMode = el => {
        if (!el || !el.closest) { cur.dataset.cur = ''; cur.classList.remove('is-text'); return; }
        if (el.closest('input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]),textarea')) {
          cur.dataset.cur = ''; cur.classList.add('is-text'); return;
        }
        cur.classList.remove('is-text');
        if (el.closest('.tm-ig,.tm-ph-link,.oc-ico,.oc-ph')) { cur.dataset.cur = 'btn'; return; }
        if (el.closest('.fx-card,.pa-card,.ga-tile,.tm-card')) { cur.dataset.cur = 'card'; return; }
        if (el.closest('button:not(:disabled),a[href],select:not(:disabled),[role="button"],[role="tab"]')) { cur.dataset.cur = 'btn'; return; }
        cur.dataset.cur = '';
      };
      this.onCurMove = e => {
        if (e.pointerType === 'touch') { cur.classList.remove('is-vis'); return; }
        this.curX = e.clientX; this.curY = e.clientY;
        cur.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
        cur.classList.add('is-vis');
        setCurMode(e.target);
      };
      this.onCurDown = e => { if (e.pointerType !== 'touch') cur.classList.add('is-down'); };
      this.onCurUp = () => cur.classList.remove('is-down');
      this.onCurLeave = e => { if (!e.relatedTarget) cur.classList.remove('is-vis'); };
      this.onCurBlur = () => cur.classList.remove('is-vis', 'is-down');
      this.onCurWheel = () => {
        if (this.curRaf || !cur.classList.contains('is-vis')) return;
        this.curRaf = requestAnimationFrame(() => { this.curRaf = 0; setCurMode(document.elementFromPoint(this.curX, this.curY)); });
      };
      window.addEventListener('pointermove', this.onCurMove, { passive: true });
      window.addEventListener('pointerdown', this.onCurDown, { passive: true });
      window.addEventListener('pointerup', this.onCurUp, { passive: true });
      window.addEventListener('pointercancel', this.onCurUp, { passive: true });
      window.addEventListener('wheel', this.onCurWheel, { passive: true });
      document.addEventListener('mouseout', this.onCurLeave, { passive: true });
      window.addEventListener('blur', this.onCurBlur, { passive: true });
    }
    let n = 0; while (!window.DESPO_DATA && n++ < 80) await new Promise(r => setTimeout(r, 100));
    this.forceUpdate();
    try { this.T = await import((window.DESPO_CONFIG && window.DESPO_CONFIG.threeUrl) || 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'); }
    catch (e) { this.setState({ failed: true }); return; }
    if (this.dead) return;
    try { this.init3d(); } catch (e) { console.error(e); this.setState({ failed: true }); }
  }
  componentWillUnmount() {
    this.dead = true; clearInterval(this.t1); clearInterval(this.pt); clearTimeout(this.ldX); cancelAnimationFrame(this.raf); clearTimeout(this.toastT); clearTimeout(this.layT);
    window.removeEventListener('wheel', this.onWh); window.removeEventListener('touchstart', this.onTS); window.removeEventListener('touchmove', this.onTM); window.removeEventListener('keydown', this.onKD); window.removeEventListener('keyup', this.onKU); window.removeEventListener('resize', this.onR); window.removeEventListener('popstate', this.onPop); window.removeEventListener('pointerdown', this.onPD); window.removeEventListener('pointermove', this.onPM); window.removeEventListener('pointerup', this.onPU); window.removeEventListener('pointercancel', this.onPU); window.removeEventListener('contextmenu', this.onCM); window.removeEventListener('dblclick', this.onDC);
    if (this.curEl) {
      cancelAnimationFrame(this.curRaf);
      window.removeEventListener('pointermove', this.onCurMove);
      window.removeEventListener('pointerdown', this.onCurDown);
      window.removeEventListener('pointerup', this.onCurUp);
      window.removeEventListener('pointercancel', this.onCurUp);
      window.removeEventListener('wheel', this.onCurWheel);
      document.removeEventListener('mouseout', this.onCurLeave);
      window.removeEventListener('blur', this.onCurBlur);
      document.documentElement.classList.remove('has-dcur');
      this.curEl.remove();
      this.curEl = null;
    }
    if (this.ro) this.ro.disconnect();
    if (this.r3) { this.r3.dispose(); this.r3.domElement.remove(); } if (this.r4) { this.r4.dispose(); this.r4.domElement.remove(); }
  }
  componentDidUpdate(pp, ps) { if (!ps) return; if (ps.w !== this.state.w || ps.team !== this.state.team || ps.gtab !== this.state.gtab || ps.regMode !== this.state.regMode || ps.teamMembers.length !== this.state.teamMembers.length) this.layoutSoon(); }

  setLane(d) { this.setState(s => ({ lane: Math.min(NL, Math.max(1, s.lane + d)) })); }

  init3d() {
    const T = this.T, q = this.props.quality || 'auto';
    const low = q === 'low' || (q === 'auto' && (window.innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4));
    this.low = low;
    const r = new T.WebGLRenderer({ antialias: !low, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 2));
    r.setSize(document.documentElement.clientWidth, window.innerHeight);
    r.shadowMap.enabled = !low; r.shadowMap.type = T.PCFSoftShadowMap;
    document.getElementById('gl').appendChild(r.domElement);
    this.r3 = r;
    // second, transparent layer above the HTML billboards: only the runner is drawn here, so boards never cover him
    const r2 = new T.WebGLRenderer({ antialias: !low, alpha: true }); r2.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 2)); r2.setSize(document.documentElement.clientWidth, window.innerHeight); r2.setClearColor(0x000000, 0);
    r2.domElement.style.transition = 'opacity .25s'; document.getElementById('gl2').appendChild(r2.domElement); this.r4 = r2;
    const sc = new T.Scene(); this.sc = sc;
    sc.background = new T.Color('#FBE6C0'); sc.fog = new T.Fog('#FBE6C0', 170, 470);
    const cam = new T.PerspectiveCamera(window.innerWidth < 760 ? 60 : 52, document.documentElement.clientWidth / window.innerHeight, 0.1, 900); this.cam = cam;
    const hemi = new T.HemisphereLight('#FFE9C4', '#8C6440', 1.75); hemi.layers.enable(2); sc.add(hemi);
    const sun = new T.DirectionalLight('#FFE2B0', 2.35); sun.position.set(60, 95, 80);
    if (!low) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3; const sh = sun.shadow.camera; sh.left = -130; sh.right = 130; sh.top = 100; sh.bottom = -100; sh.far = 400; sun.shadow.bias = -0.0005; }
    sun.layers.enable(2); sc.add(sun);
    this.build();
    this.backdrop(); this.mela(); this.mascot(); this.rig.root.traverse(o => o.layers.enable(2)); this.spd = 0; this.yaw = 0;
    this.view = document.getElementById('view'); this.camEl = document.getElementById('cam');
    this.boards = STOPS.map((st, i) => {
      const el = document.querySelector('[data-board="' + i + '"]');
      const o = new T.Object3D(); sc.add(o);
      const back = new T.Mesh(this.box, this.backMats()); back.castShadow = !low; sc.add(back);
      const posts = [0, 1].map(() => { const p = new T.Mesh(this.cyl, this.mat('#1D1713')); p.castShadow = !low; sc.add(p); return p; });
      if (el) { el.style.visibility = 'hidden'; el.style.transformOrigin = '0 0'; el.style.willChange = 'transform'; el.style.backfaceVisibility = 'hidden'; }
      return { st, el, o, back, posts, fit: null, vis: false };
    });
    this.layout();
    this.ro = new ResizeObserver(() => this.layoutSoon());
    this.boards.forEach(b => b.el && this.ro.observe(b.el));
    this.clock = new T.Clock();
    const initialIdx = this.resolveInitialRoute();
    if (initialIdx > 0 && this.mid) {
      this.sT = this.mid[initialIdx];
      this.lastU = STOPS[initialIdx].u;
      this.setState({ active: initialIdx, visited: [initialIdx] });
    }
    this.sCur = this.sT;
    this.loop();
    this.setState({ ready: true });
  }

  backMats() {
    if (this._bm) return this._bm;
    const T = this.T, cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640; const c = cv.getContext('2d');
    c.fillStyle = '#E9DCBE'; c.fillRect(0, 0, 1024, 640);
    for (let i = -8; i < 30; i++) { c.fillStyle = i % 2 ? '#C4321F' : '#E9DCBE'; c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64 + 32, 0); c.lineTo(i * 64 + 32 - 640, 640); c.lineTo(i * 64 - 640, 640); c.fill(); }
    c.fillStyle = '#1D1713'; c.fillRect(120, 200, 784, 240); c.strokeStyle = '#F2C230'; c.lineWidth = 10; c.strokeRect(140, 220, 744, 200);
    c.fillStyle = '#F2C230'; c.font = '900 120px "Big Shoulders Display", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DESPORTIVOS 27', 512, 322);
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
    const ink = this.mat('#1D1713'), bk = new T.MeshLambertMaterial({ map: tx });
    return (this._bm = [ink, ink, ink, ink, bk, bk]);
  }
  rbox(w, h, d, r) {
    const k = [w, h, d, r].map(v => v.toFixed(3)).join(); this._rb = this._rb || {}; if (this._rb[k]) return this._rb[k];
    const T = this.T, g = new T.BoxGeometry(w, h, d, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3();
    r = Math.min(r, w / 2, h / 2, d / 2) * 0.999; const ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); q.set(clamp(v.x, -ix, ix), clamp(v.y, -iy, iy), clamp(v.z, -iz, iz)); const dlt = v.clone().sub(q); if (dlt.lengthSq() < 1e-12) continue; dlt.normalize(); p.setXYZ(i, q.x + dlt.x * r, q.y + dlt.y * r, q.z + dlt.z * r); n.setXYZ(i, dlt.x, dlt.y, dlt.z); }
    return (this._rb[k] = g);
  }
  person(o) {
    const T = this.T, low = this.low, g = new T.Group(), M = c => this.mat(c);
    const bx = (par, c, w, h, d, x, y, z) => { const m = new T.Mesh(this.rbox(w, h, d, Math.min(w, h, d) * 0.35), M(c)); m.position.set(x, y, z); m.castShadow = !low; par.add(m); return m; };
    const body = new T.Group(); g.add(body);
    [-1, 1].forEach(sx => { bx(body, o.legs, 0.17, 0.78, 0.2, sx * 0.11, 0.42, 0); bx(body, o.shoe || '#1D1713', 0.18, 0.09, 0.28, sx * 0.11, 0.05, 0.04); });
    bx(body, o.top, 0.44, 0.58, 0.26, 0, 1.08, 0);
    if (o.skirt) { const sk = new T.Mesh(new T.CylinderGeometry(0.2, 0.34, 0.26, 16), M(o.skirt)); sk.position.y = 0.78; body.add(sk); }
    if (o.stripe) bx(body, o.stripe, 0.45, 0.07, 0.27, 0, 1.2, 0);
    const head = new T.Mesh(new T.SphereGeometry(0.17, 16, 12), M(o.skin)); head.scale.set(1, 1.12, 1); head.position.y = 1.58; body.add(head);
    const hair = new T.Mesh(new T.SphereGeometry(0.18, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), M(o.hair || '#1D1713')); hair.position.y = 1.61; body.add(hair);
    if (o.pony) bx(body, o.hair, 0.08, 0.26, 0.08, 0, 1.52, -0.18);
    if (o.cap) { bx(body, o.cap, 0.36, 0.08, 0.36, 0, 1.73, 0); bx(body, o.cap, 0.26, 0.03, 0.18, 0, 1.69, 0.2); }
    const arms = [-1, 1].map(sx => {
      const sh = new T.Group(); sh.position.set(sx * 0.29, 1.32, 0); body.add(sh);
      bx(sh, o.sleeve || o.top, 0.13, 0.32, 0.14, 0, -0.14, 0); bx(sh, o.skin, 0.11, 0.26, 0.12, 0, -0.42, 0);
      const hand = new T.Group(); hand.position.y = -0.58; sh.add(hand); return { sh, hand, sx };
    });
    g.userData = { body, arms, head };
    return g;
  }
  staffs() {
    const T = this.T, TW = NL * LW, list = [];
    const place = (g, u, r, inner, kind, ph) => {
      const p = tp(u, r), out = new T.Vector3(-p.tz, 0, p.tx), f = inner ? out : out.clone().negate();
      g.position.set(p.x, 0, p.z); g.rotation.y = Math.atan2(f.x, f.z); this.sc.add(g); list.push({ g, kind, ph: ph || Math.random() * 6, base: g.rotation.y, u });
    };
    const SK = ['#F2B98E', '#D99A6C', '#B97A52', '#8C5A3A'];
    // cheer squads on the apron
    [[0.06, 0], [0.215, 1], [0.52, 0], [0.81, 1]].forEach(([u0, v]) => {
      for (let i = 0; i < 6; i++) {
        const top = v ? '#22408F' : '#C4321F', acc = v ? '#F2C230' : '#EEE2C6';
        const g = this.person({ top, stripe: acc, skirt: acc, legs: SK[i % 4], skin: SK[(i + 1) % 4], hair: ['#1D1713', '#3A2618', '#6E1C1F'][i % 3], pony: true, shoe: '#EEE2C6', sleeve: SK[(i + 1) % 4] });
        g.userData.arms.forEach((a, k) => { const pm = new T.Mesh(new T.IcosahedronGeometry(0.17, 1), this.mat(k ? '#F2C230' : '#C4321F')); a.hand.add(pm); });
        place(g, u0 + (i - 2.5) * 0.0055, R0 + TW + 1.6 + (i % 2) * 0.7, false, 'cheer', i * 0.9);
      }
    });
    // coaches in the infield
    [[0.14, '#1D1713', '#F2C230'], [0.42, '#22408F', '#EEE2C6'], [0.72, '#6E1C1F', '#F2C230'], [0.305, '#1D1713', '#C4321F']].forEach(([u0, suit, cap], i) => {
      const g = this.person({ top: suit, stripe: cap, legs: suit, skin: SK[i % 4], cap, shoe: '#EEE2C6' });
      const cb = new T.Mesh(this.box, this.mat('#D7B98C')); cb.scale.set(0.24, 0.32, 0.03); cb.position.set(0, -0.05, 0.08); g.userData.arms[0].hand.add(cb);
      const wh = new T.Mesh(new T.SphereGeometry(0.04, 8, 6), this.mat('#C8CCD0')); wh.position.set(0, 1.4, 0.15); g.userData.body.add(wh);
      place(g, u0, R0 - 1.6, true, 'coach');
    });
    // officials with flags at the line
    [[0.004, R0 - 1.4, true], [0.004, R0 + TW + 1.4, false], [0.5, R0 - 1.4, true]].forEach(([u0, r, inn]) => {
      const g = this.person({ top: '#F3E9D2', stripe: '#1D1713', legs: '#1D1713', skin: SK[1], cap: '#F3E9D2' });
      const pole = new T.Mesh(this.cyl, this.mat('#1D1713')); pole.scale.set(0.03, 0.7, 0.03); pole.position.y = -0.2; g.userData.arms[1].hand.add(pole);
      const fl = new T.Mesh(this.box, this.mat('#C4321F')); fl.scale.set(0.03, 0.26, 0.36); fl.position.set(0, 0.06, 0.18); g.userData.arms[1].hand.add(fl);
      place(g, u0, r, inn, 'official');
    });
    // photographers
    [[0.3, false], [0.62, true], [0.9, false], [0.18, true]].forEach(([u0, inn], i) => {
      const g = this.person({ top: ['#3A3330', '#5F7D43', '#D7B98C', '#22408F'][i], legs: '#46505E', skin: SK[(i + 2) % 4], cap: i % 2 ? '#1D1713' : null });
      const cam = new T.Mesh(this.rbox(0.22, 0.15, 0.16, 0.03), this.mat('#1D1713')); cam.position.set(0, 1.56, 0.24); g.userData.body.add(cam);
      const lens = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.12, 14), this.mat('#3A3330')); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.56, 0.36); g.userData.body.add(lens);
      const fx = new T.Mesh(new T.SphereGeometry(0.09, 10, 8), new T.MeshBasicMaterial({ color: '#FFF8D8' })); fx.position.set(0.06, 1.68, 0.3); fx.visible = false; g.userData.body.add(fx); g.userData.flash = fx;
      g.userData.arms.forEach(a => { a.sh.rotation.x = -1.2; a.sh.rotation.z = -a.sx * 0.35; });
      place(g, u0, inn ? R0 - 1.5 : R0 + TW + 1.6, inn, 'photo');
    });
    // water / medic tent
    const tent = new T.Group(), tp0 = tp(0.45, R0 - 9);
    [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(([x, z]) => { const p = new T.Mesh(this.cyl, this.mat('#1D1713')); p.scale.set(0.08, 2.4, 0.08); p.position.set(x, 1.2, z); tent.add(p); });
    const roof = new T.Mesh(new T.ConeGeometry(2.6, 1, 4), this.mat('#EEE2C6')); roof.rotation.y = Math.PI / 4; roof.position.y = 2.9; roof.castShadow = !this.low; tent.add(roof);
    const tb = new T.Mesh(this.rbox(2.6, 0.9, 0.9, 0.08), this.mat('#C4321F')); tb.position.y = 0.45; tent.add(tb);
    for (let i = 0; i < 5; i++) { const bt = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.26, 10), this.mat('#8FB6C9')); bt.position.set(-1 + i * 0.5, 1.03, 0); tent.add(bt); }
    tent.position.set(tp0.x, 0, tp0.z); this.sc.add(tent);
    this.staffL = list;
  }
  animStaff(t, dt, rp) {
    if (!this.staffL) return;
    this.staffL.forEach(s => {
      const ud = s.g.userData, A = ud.arms, b = ud.body;
      const near = Math.hypot(s.g.position.x - rp.x, s.g.position.z - rp.z) < 22, boost = near ? 1 : 0.4;
      if (s.kind === 'cheer') {
        const c = t * (near ? 6 : 3.5) + s.ph, jp = Math.abs(Math.sin(c));
        b.position.y = jp * 0.35 * boost; A.forEach(a => { a.sh.rotation.z = a.sx * (2.3 + Math.sin(c * 2 + a.sx) * 0.5 * boost); a.sh.rotation.x = Math.sin(c + a.sx) * 0.3; });
      }
      else if (s.kind === 'coach') {
        const ty = Math.atan2(rp.x - s.g.position.x, rp.z - s.g.position.z); let d = wrapD((ty - s.g.rotation.y) / (2 * Math.PI)) * 2 * Math.PI; if (!near) d = wrapD((s.base - s.g.rotation.y) / (2 * Math.PI)) * 2 * Math.PI;
        s.g.rotation.y += d * (1 - Math.exp(-dt * 3)); A[0].sh.rotation.x = -0.9; A[0].sh.rotation.z = -0.2;
        A[1].sh.rotation.x = near ? -2.6 + Math.sin(t * 8) * 0.3 : -0.1; A[1].sh.rotation.z = near ? 0.2 : 0.08;
      }
      else if (s.kind === 'official') { A[1].sh.rotation.z = 0.2 + (near ? 2.6 : 0.4) + Math.sin(t * 5) * 0.15; A[0].sh.rotation.z = -0.1; }
      else if (s.kind === 'photo') {
        const ty = Math.atan2(rp.x - s.g.position.x, rp.z - s.g.position.z); let d = wrapD((ty - s.g.rotation.y) / (2 * Math.PI)) * 2 * Math.PI; s.g.rotation.y += d * (1 - Math.exp(-dt * 4));
        ud.flash.visible = near && ((t * 1.3 + s.ph) % 1.6) < 0.06; b.rotation.x = 0.1;
      }
    });
  }
  backdrop() {
    const T = this.T, low = this.low, sc = this.sc;
    // Aravalli hills ring
    const hg = new T.SphereGeometry(1, low ? 12 : 24, low ? 8 : 14, 0, Math.PI * 2, 0, Math.PI / 2);
    for (let i = 0; i < (low ? 14 : 24); i++) {
      const a = i / (low ? 14 : 24) * Math.PI * 2 + Math.random() * 0.2, rr = 330 + Math.random() * 60, s = 40 + Math.random() * 50;
      const m = new T.Mesh(hg, this.mat(['#B79A6C', '#A88B60', '#C2A777'][i % 3])); m.position.set(Math.cos(a) * rr * 1.2, -4, Math.sin(a) * rr); m.scale.set(s * 1.6, s * (0.35 + Math.random() * 0.25), s); sc.add(m);
    }
    // fort on the hills
    const fx = -40, fz = -360, fort = new T.Group(); fort.position.set(fx, 10, fz);
    const fm = this.mat('#D8A35A'), fd = this.mat('#B9803F');
    const wall = new T.Mesh(this.box, fm); wall.scale.set(90, 12, 6); wall.position.y = 6; fort.add(wall);
    for (let i = 0; i < 7; i++) {
      const tw = new T.Mesh(this.cyl, fd); tw.scale.set(7, 18, 7); tw.position.set(-45 + i * 15, 9, 0); fort.add(tw);
      const dome = new T.Mesh(new T.SphereGeometry(3.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), this.mat('#EEE2C6')); dome.position.set(-45 + i * 15, 18, 0); fort.add(dome);
      if (i < 6) for (let j = 0; j < 3; j++) { const cr = new T.Mesh(this.box, fm); cr.scale.set(2, 2, 6.4); cr.position.set(-40 + i * 15 + j * 4, 13, 0); fort.add(cr); }
    }
    sc.add(fort);
    // scoreboard behind the west curve
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
    c.fillStyle = '#1D1713'; c.fillRect(0, 0, 1024, 512); c.strokeStyle = '#F2C230'; c.lineWidth = 14; c.strokeRect(20, 20, 984, 472);
    c.fillStyle = '#F2C230'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 150px "Big Shoulders Display", Impact, sans-serif'; c.fillText('DESPORTIVOS', 512, 190);
    c.fillStyle = '#EEE2C6'; c.font = '800 70px "Big Shoulders Display", Impact, sans-serif'; c.fillText('LNMIIT · JAIPUR · 2027', 512, 350);
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
    const sb = new T.Group(), X = -(L / 2 + R0 + NL * LW + 22); sb.position.set(X, 0, 0); sb.rotation.y = Math.PI / 2;
    [-9, 9].forEach(x => { const p = new T.Mesh(this.cyl, this.mat('#1D1713')); p.scale.set(1, 14, 1); p.position.set(x, 7, 0); p.castShadow = !low; sb.add(p); });
    const fr = new T.Mesh(this.box, this.mat('#6E1C1F')); fr.scale.set(24, 12.5, 1); fr.position.y = 18; fr.castShadow = !low; sb.add(fr);
    const scr = new T.Mesh(new T.PlaneGeometry(23, 11.5), new T.MeshBasicMaterial({ map: tx })); scr.position.set(0, 18, 0.51); sb.add(scr); sc.add(sb);
    // bunting between floodlight masts
    const flagG = new T.BufferGeometry(); flagG.setAttribute('position', new T.Float32BufferAttribute([-0.6, 0, 0, 0.6, 0, 0, 0, -1.2, 0], 3)); flagG.computeVertexNormals();
    const masts = [[78, 54], [78, -54], [-78, -54], [-78, 54]]; this.flags = [];
    masts.forEach((a, i) => {
      const b = masts[(i + 1) % 4]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(len / 2.4);
      for (let k = 1; k < n; k++) {
        const f = k / n, sag = Math.sin(f * Math.PI) * 6; const m = new T.Mesh(flagG, new T.MeshLambertMaterial({ color: PAL[k % 5], side: T.DoubleSide }));
        m.position.set(a[0] + (b[0] - a[0]) * f, 24 - sag, a[1] + (b[1] - a[1]) * f); m.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); sc.add(m); this.flags.push(m);
      }
    });
    // kites over the city
    const kg = new T.BufferGeometry(); kg.setAttribute('position', new T.Float32BufferAttribute([0, 1.6, 0, 1.1, 0, 0, 0, -1.6, 0, 0, 1.6, 0, 0, -1.6, 0, -1.1, 0, 0], 3)); kg.computeVertexNormals();
    this.kites = [];
    for (let i = 0; i < (low ? 6 : 12); i++) {
      const a = Math.random() * Math.PI * 2, rr = 120 + Math.random() * 120, m = new T.Mesh(kg, new T.MeshBasicMaterial({ color: PAL[i % 6], side: T.DoubleSide }));
      m.position.set(Math.cos(a) * rr * 1.2, 38 + Math.random() * 30, Math.sin(a) * rr); m.scale.setScalar(1.6 + Math.random()); m.lookAt(0, m.position.y, 0); sc.add(m); this.kites.push({ m, y: m.position.y, ph: Math.random() * 6 });
    }
    // bleachers on the curves
    [-1, 1].forEach(sx => {
      for (let k = 0; k < (low ? 2 : 4); k++) {
        const r0 = R0 + NL * LW + 8 + k * 2, h = (k + 1) * 0.75;
        for (let j = 0; j < 14; j++) {
          const th = (j + 0.5) / 14 * Math.PI, x = sx * (L / 2 + r0 * Math.sin(th)), z = r0 * Math.cos(th);
          const m = this.add(this.box, k % 2 ? '#22408F' : '#2F4E9C', x, h / 2, z, { s: [2, h, r0 * Math.PI / 14 + 0.1] }); m.rotation.y = sx > 0 ? th + Math.PI / 2 : Math.PI / 2 - th;
        }
      }
    });
  }
  mat(c, extra) {
    this.mats = this.mats || {};
    const k = c + (extra ? JSON.stringify(extra) : '');
    if (!this.mats[k]) this.mats[k] = new this.T.MeshLambertMaterial(Object.assign({ color: c }, extra || {}));
    return this.mats[k];
  }
  ribbon(r1, r2, y, color, N) {
    const T = this.T, pos = [], idx = []; N = N || 360;
    for (let i = 0; i <= N; i++) { const a = tp(i / N, r1), b = tp(i / N, r2); pos.push(a.x, y, a.z, b.x, y, b.z); }
    for (let i = 0; i < N; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, this.mat(color)); m.receiveShadow = !this.low; this.sc.add(m); return m;
  }
  add(geo, color, x, y, z, opt) {
    const m = new this.T.Mesh(geo, this.mat(color)); m.position.set(x, y, z);
    if (opt && opt.ry) m.rotation.y = opt.ry; if (opt && opt.rx) m.rotation.x = opt.rx; if (opt && opt.s) m.scale.set(opt.s[0], opt.s[1], opt.s[2]);
    m.castShadow = !this.low; m.receiveShadow = !this.low; this.sc.add(m); return m;
  }

  build() {
    const T = this.T, sc = this.sc, low = this.low;
    this.box = new T.BoxGeometry(1, 1, 1); this.cyl = new T.CylinderGeometry(0.5, 0.5, 1, low ? 10 : 18);
    const B = this.box, TW = NL * LW, RO = R0 + TW;
    const ground = new T.Mesh(new T.CircleGeometry(700, 64), this.mat('#D9C49A')); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = !low; sc.add(ground);
    this.ribbon(0.01, R0 - 0.3, 0.008, '#5F7D43', 240);
    for (let i = 0; i < 12; i++) if (i % 2) { const p = new T.Mesh(new T.PlaneGeometry(8, 60), this.mat('#557238')); p.rotation.x = -Math.PI / 2; p.position.set(-48 + i * 8 + 4, 0.012, 0); p.receiveShadow = !low; sc.add(p); }
    const line = (x, z, w, d) => { const p = new T.Mesh(new T.PlaneGeometry(w, d), this.mat('#F3E9D2')); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.016, z); sc.add(p); };
    line(0, 30, 96, 0.14); line(0, -30, 96, 0.14); line(48, 0, 0.14, 60); line(-48, 0, 0.14, 60); line(0, 0, 0.14, 60);
    line(48 - 8.25, 0, 0.14, 40.3); line(-48 + 8.25, 0, 0.14, 40.3); line(48 - 4.1, 20.15, 8.25, 0.14); line(48 - 4.1, -20.15, 8.25, 0.14); line(-48 + 4.1, 20.15, 8.25, 0.14); line(-48 + 4.1, -20.15, 8.25, 0.14);
    const ring = new T.Mesh(new T.RingGeometry(9.08, 9.22, 48), this.mat('#F3E9D2')); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.016; sc.add(ring);
    [-1, 1].forEach(sx => {
      this.add(B, '#F3E9D2', sx * 48, 1.22, 3.66, { s: [0.15, 2.44, 0.15] }); this.add(B, '#F3E9D2', sx * 48, 1.22, -3.66, { s: [0.15, 2.44, 0.15] });
      this.add(B, '#F3E9D2', sx * 48, 2.44, 0, { s: [0.15, 0.15, 7.47] });
    });
    this.ribbon(R0 - 0.3, R0, 0.07, '#F3E9D2', 240);
    this.ribbon(R0, RO, 0.01, '#B9472C', 360);
    for (let k = 1; k <= NL; k++) this.ribbon(R0 + k * LW - 0.035, R0 + k * LW + 0.035, 0.022, '#F3E9D2', 360);
    this.ribbon(RO, RO + 3.8, 0.006, '#E6D3A9', 200);
    const sl = new T.Mesh(new T.PlaneGeometry(0.4, TW), this.mat('#F3E9D2')); sl.rotation.x = -Math.PI / 2; sl.position.set(-L / 2, 0.026, R0 + TW / 2); sc.add(sl);
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 140; const cx = cv.getContext('2d');
    cx.fillStyle = '#F3E9D2'; cx.font = '900 110px "Big Shoulders Display", Impact, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    for (let k = 0; k < 8; k++) cx.fillText(String(k + 1), (k + 0.5) * 128, 74);
    const nt = new T.CanvasTexture(cv); nt.colorSpace = T.SRGBColorSpace;
    const nums = new T.Mesh(new T.PlaneGeometry(TW, 1.4), new T.MeshBasicMaterial({ map: nt, transparent: true })); nums.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); nums.position.set(-L / 2 + 2.2, 0.03, R0 + TW / 2); sc.add(nums);

    const tiers = low ? 3 : 5, crowd = [];
    [1, -1].forEach(sg => {
      for (let k = 0; k < tiers; k++) {
        const h = (k + 1) * 0.75, z = sg * (51 + k * 2);
        this.add(B, k % 2 ? '#22408F' : '#2F4E9C', 0, h / 2, z, { s: [L + 12, h, 2] });
        for (let x = -L / 2 - 5; x <= L / 2 + 5; x += low ? 0.95 : 0.56) if (Math.random() > 0.02) crowd.push({ x: x + (Math.random() - 0.5) * 0.3, y: h + 0.45, z: z + (Math.random() - 0.5) * 0.4, sg });
      }
      const zb = sg * (51 + tiers * 2 + 0.2);
      this.add(B, '#6E1C1F', 0, (tiers * 0.75 + 2.5) / 2, zb, { s: [L + 12, tiers * 0.75 + 2.5, 0.6] });
      if (sg < 0) {
        const ry = tiers * 0.75 + 6;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) {
          const m = this.add(B, j % 2 ? '#C4321F' : '#EEE2C6', -L / 2 - 6 + (L + 12) * (i + 0.5) / 4, ry, sg * (50.5 + j * tiers * 2 / 6 + tiers / 6), { s: [(L + 12) / 4 + 0.02, 0.3, tiers * 2 / 6 + 0.02] });
          m.rotation.x = sg * 0.08;
        }
        [-1, -0.33, 0.33, 1].forEach(f => this.add(this.cyl, '#1D1713', f * (L / 2 + 4), ry / 2, zb, { s: [0.5, ry, 0.5] }));
      }
      this.hoardings(sg);
    });
    [-1, 1].forEach(sx => {
      for (let k = 0; k < (low ? 2 : 4); k++) {
        const r0 = R0 + NL * LW + 8 + k * 2, h = (k + 1) * 0.75, n = Math.round(r0 * Math.PI / (low ? 0.95 : 0.56));
        for (let j = 0; j < n; j++) {
          if (Math.random() < 0.02) continue; const th = (j + 0.5) / n * Math.PI, rr = r0 + (Math.random() - 0.5) * 0.4;
          crowd.push({ x: sx * (L / 2 + rr * Math.sin(th)), y: h + 0.45, z: rr * Math.cos(th), sg: 1, k: sx * (L / 2 + r0 * th) });
        }
      }
    });
    // standing fans packed along both curve aprons, between the track and the curve stands
    [-1, 1].forEach(sx => {
      for (let row = 0; row < (low ? 2 : 4); row++) {
        const r0 = R0 + NL * LW + 4.2 + row * 0.75, n = Math.round(r0 * Math.PI / (low ? 0.9 : 0.58));
        for (let j = 0; j < n; j++) {
          const th = (j + 0.5 + (row % 2) * 0.5) / n * Math.PI, rr = r0 + (Math.random() - 0.5) * 0.3; if (Math.random() < 0.04) continue;
          crowd.push({ x: sx * (L / 2 + rr * Math.sin(th)), y: 0.66, z: rr * Math.cos(th), sg: 1, k: sx * (L / 2 + r0 * th) });
        }
      }
    });
    const cg = new T.CapsuleGeometry(0.24, 0.42, 2, 6), cm = new T.MeshLambertMaterial({ color: '#ffffff' });
    const im = new T.InstancedMesh(cg, cm, crowd.length); im.castShadow = !low; im.frustumCulled = false;
    const col = new T.Color(); crowd.forEach((c, i) => { col.set(PAL[(Math.random() * PAL.length) | 0]); im.setColorAt(i, col); });
    sc.add(im); this.crowd = im; this.crowdData = crowd; this.dummy = new T.Object3D();
    const hm = new T.InstancedMesh(new T.SphereGeometry(0.19, 10, 8), new T.MeshLambertMaterial({ color: '#ffffff' }), crowd.length);
    const SK = ['#F2B98E', '#D99A6C', '#B97A52', '#8C5A3A', '#E8C3A0'], HC = ['#1D1713', '#3A2618', '#6E1C1F', '#F2C230', '#C4321F', '#EEE2C6'];
    crowd.forEach((c, i) => { col.set(Math.random() < 0.3 ? HC[(Math.random() * HC.length) | 0] : SK[(Math.random() * SK.length) | 0]); hm.setColorAt(i, col); });
    hm.frustumCulled = false; sc.add(hm); this.heads = hm;
    // one fan in seven waves a flag
    const fl = []; crowd.forEach((c, i) => { if (Math.random() < 0.14) { c.fi = fl.length; fl.push(i); } });
    const fm = new T.InstancedMesh(new T.PlaneGeometry(0.62, 0.4), new T.MeshLambertMaterial({ color: '#ffffff', side: T.DoubleSide }), Math.max(1, fl.length)); fm.frustumCulled = false;
    fl.forEach((ci, j) => fm.setColorAt(j, col.set(['#C4321F', '#F2C230', '#22408F', '#EEE2C6', '#E07A3F'][j % 5]))); sc.add(fm); this.cflags = fm;
    { const dm = new T.Object3D(); crowd.forEach((c, i) => { dm.position.set(c.x, c.y, c.z); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); dm.position.y += 0.6; dm.updateMatrix(); hm.setMatrixAt(i, dm.matrix); }); }
    this.staffs();

    [[78, 54], [-78, 54], [78, -54], [-78, -54]].forEach(([x, z]) => {
      this.add(this.cyl, '#1D1713', x, 14, z, { s: [0.9, 28, 0.9] });
      const hd = new T.Group(); hd.position.set(x, 28.5, z); hd.lookAt(0, 0, 0);
      const fr = new T.Mesh(B, this.mat('#1D1713')); fr.scale.set(7, 4.2, 0.8); hd.add(fr);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const lp = new T.Mesh(B, this.mat('#F2C230', { emissive: '#F2C230', emissiveIntensity: 0.9 })); lp.scale.set(1.3, 1, 0.3); lp.position.set(-2.4 + i * 1.6, -1.2 + j * 1.2, 0.45); hd.add(lp); }
      sc.add(hd);
    });
    const tg = new T.ConeGeometry(2.4, 4, low ? 8 : 14), tb = new T.IcosahedronGeometry(2.6, low ? 1 : 2);
    for (let i = 0, n = 0; n < (low ? 34 : 80) && i < 600; i++) {
      const a = Math.random() * Math.PI * 2, rr = 74 + Math.random() * 110, x = Math.cos(a) * rr * 1.25, z = Math.sin(a) * rr;
      if (Math.hypot(Math.max(0, Math.abs(x) - L / 2), z) < R0 + NL * LW + 33 || (Math.abs(x) < 56 && Math.abs(z) < 68) || (Math.abs(x) < 34 && z < -80 && z > -116) || Math.hypot(x - 132, z + 62) < 28) continue;
      n++; const s = 0.7 + Math.random() * 0.8, gc = ['#5F7D43', '#4C6A37', '#7C8F48'][n % 3];
      this.add(this.cyl, '#7A5533', x, 1.2 * s, z, { s: [0.6 * s, 2.4 * s, 0.6 * s] });
      if (n % 2) { [0, 1, 2].forEach(k => this.add(tg, gc, x, 2.4 * s + (2 + k * 1.7) * s, z, { s: [s * (1 - k * 0.22), s * (1 - k * 0.15), s * (1 - k * 0.22)] })); } else { this.add(tb, gc, x, 2.4 * s + 2.2 * s, z, { s: [s, s * 1.1, s] }); this.add(tb, gc, x + 1.2 * s, 2.4 * s + 1.4 * s, z + 0.6 * s, { s: [s * 0.6, s * 0.6, s * 0.6] }); }
    }
    const cgeo = new T.IcosahedronGeometry(1, 2); this.clouds = [];
    for (let i = 0; i < (low ? 6 : 11); i++) {
      const g = new T.Group(), a = Math.random() * Math.PI * 2, rr = 90 + Math.random() * 160;
      g.position.set(Math.cos(a) * rr, 42 + Math.random() * 28, Math.sin(a) * rr);
      for (let j = 0; j < 4; j++) { const m = new T.Mesh(cgeo, this.mat('#FBF4E4')); const s = 4 + Math.random() * 4; m.scale.set(s * 1.3, s * 0.8, s); m.position.set(j * 4.5 - 7, Math.random() * 2, Math.random() * 3); g.add(m); }
      sc.add(g); this.clouds.push(g);
    }
    HURDLES.forEach(hu => {
      for (let k = 1; k <= NL; k++) {
        const p = tp(hu, laneR(k)), g = new T.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = Math.atan2(-p.tx, -p.tz);
        const bar = new T.Mesh(B, this.mat('#F3E9D2')); bar.scale.set(1.05, 0.14, 0.05); bar.position.y = 0.9; g.add(bar);
        [-0.45, 0.45].forEach(x => {
          const s = new T.Mesh(B, this.mat('#1D1713')); s.scale.set(0.16, 0.15, 0.06); s.position.set(x, 0.9, 0.001); g.add(s);
          const lg = new T.Mesh(B, this.mat('#1D1713')); lg.scale.set(0.05, 0.9, 0.05); lg.position.set(x, 0.45, 0); g.add(lg);
          const ft = new T.Mesh(B, this.mat('#1D1713')); ft.scale.set(0.06, 0.05, 0.6); ft.position.set(x, 0.03, 0.25); g.add(ft);
        });
        g.traverse(o => { o.castShadow = !low; }); sc.add(g);
      }
    });
    const disc = new T.CylinderGeometry(0.46, 0.46, 0.1, 28), inner = new T.CylinderGeometry(0.28, 0.28, 0.12, 24), beam = new T.CylinderGeometry(0.55, 0.55, 14, 20, 1, true);
    const beamM = new T.MeshBasicMaterial({ color: '#F2C230', transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide });
    this.medalObjs = MEDALS.map(md => {
      const p = tp(md.u, laneR(md.lane)), g = new T.Group(); g.position.set(p.x, 1.9, p.z);
      const spin = new T.Group(); g.add(spin);
      const d = new T.Mesh(disc, this.mat('#F2C230', { emissive: '#7A5A00', emissiveIntensity: 0.5 })); d.rotation.x = Math.PI / 2; spin.add(d);
      const di = new T.Mesh(inner, this.mat('#C4321F')); di.rotation.x = Math.PI / 2; spin.add(di);
      [-1, 1].forEach(s => { const rb = new T.Mesh(B, this.mat(s < 0 ? '#22408F' : '#C4321F')); rb.scale.set(0.16, 0.7, 0.04); rb.position.set(s * 0.14, 0.75, 0); rb.rotation.z = s * 0.35; spin.add(rb); });
      const bm = new T.Mesh(beam, beamM); bm.position.y = 5; g.add(bm);
      const got = this.state.medals.includes(md.id); g.visible = !got;
      this.sc.add(g); return { md, g, spin, got, fly: 0 };
    });
  }

  ctex(w, h, fn) {
    const T = this.T, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
    fn(c, w, h); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; });
    return tx;
  }
  mascot() {
    // the original Desportivos mascot (red bandana, big grin, hoop earrings, light-blue tee, cargo pants, white sneakers) rebuilt in smooth 3D
    const T = this.T, low = this.low, root = new T.Group(), M = c => this.mat(c), seg = low ? 10 : 18;
    const SKIN = '#F2B98E', SKIND = '#E39F74', TEE = '#C4E2EE', TEED = '#9EC6D8', COL = '#4A5560', PANT = '#4A5868', PANTD = '#3A4552', SHOE = '#F4F1EA', SHOEG = '#A9ADB3', SOLE = '#8E949B', HAIR = '#8A4A2A', HAIRL = '#A9643A', BROW = '#5A2E18', BAND = '#D23A32', IRIS = '#7A4520', INK = '#1D1713', SILVER = '#C8CCD0';
    const cs = m => { m.castShadow = !low; return m; };
    const piv = (par, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
    const cap = (par, c, r, len, x, y, z) => { const m = cs(new T.Mesh(new T.CapsuleGeometry(r, len, low ? 3 : 6, seg), M(c))); m.position.set(x, y, z); par.add(m); return m; };
    const bx = (par, c, w, h, d, x, y, z, rr) => { const m = cs(new T.Mesh(this.rbox(w, h, d, rr), M(c))); m.position.set(x, y, z); par.add(m); return m; };
    const sph = (par, c, r, x, y, z, s) => { const m = cs(new T.Mesh(new T.SphereGeometry(r, seg + 6, seg), M(c))); m.position.set(x, y, z); if (s) m.scale.set(s[0], s[1], s[2]); par.add(m); return m; };
    const cyl = (par, c, r, h, x, y, z) => { const m = cs(new T.Mesh(new T.CylinderGeometry(r, r, h, seg), M(c))); m.position.set(x, y, z); par.add(m); return m; };
    // a strip that hugs the face sphere — used for the toothy grin
    const patch = (r, ph, t0, t1, k0, k1, c) => {
      const NX = 24, NY = 6, pos = [], idx = [];
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
        const p = (i / NX * 2 - 1) * ph, f = j / NY, th = (t0 - k0 * p * p) * (1 - f) + (t1 - k1 * p * p) * f, phi = Math.PI / 2 + p;
        pos.push(-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th));
      }
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new T.Mesh(g, this.mat(c, { side: T.DoubleSide })); m.scale.set(1, 1.04, 0.97); return m;
    };

    const hip = piv(root, 0, 0.98, 0), torso = piv(hip, 0, 0, 0);
    bx(hip, PANT, 0.47, 0.26, 0.31, 0, -0.03, 0, 0.09);
    // loose tee, longer than the waist like the drawing
    bx(torso, TEE, 0.54, 0.62, 0.33, 0, 0.31, 0, 0.12);
    bx(torso, TEED, 0.55, 0.05, 0.34, 0, 0.02, 0, 0.02);
    const col = cs(new T.Mesh(new T.TorusGeometry(0.105, 0.03, 8, 24), M(COL))); col.rotation.x = Math.PI / 2; col.position.y = 0.63; torso.add(col);
    cap(torso, SKIN, 0.075, 0.06, 0, 0.69, 0);

    const head = piv(torso, 0, 0.93, 0.01);
    sph(head, SKIN, 0.27, 0, 0, 0, [1, 1.04, 0.97]);
    [-1, 1].forEach(sx => {
      sph(head, SKIN, 0.085, sx * 0.262, -0.01, -0.01, [0.5, 1, 0.8]);
      sph(head, SKIND, 0.05, sx * 0.296, -0.01, 0.0, [0.3, 0.8, 0.6]);
      const hoop = cs(new T.Mesh(new T.TorusGeometry(0.03, 0.009, 8, 18), M(SILVER))); hoop.position.set(sx * 0.29, -0.095, 0.0); hoop.rotation.y = Math.PI / 2; head.add(hoop);
      sph(head, '#FFFFFF', 0.072, sx * 0.1, 0.035, 0.243, [0.9, 1.12, 0.45]);
      sph(head, IRIS, 0.045, sx * 0.1, 0.03, 0.258, [0.9, 1, 0.45]);
      sph(head, INK, 0.024, sx * 0.1, 0.03, 0.27, [0.9, 1, 0.45]);
      sph(head, '#FFFFFF', 0.011, sx * 0.1 + 0.014, 0.05, 0.283);
      const br = bx(head, BROW, 0.115, 0.032, 0.035, sx * 0.105, 0.112, 0.226, 0.014); br.rotation.z = sx * 0.32;
    });
    sph(head, SKIND, 0.032, 0, -0.03, 0.264, [1.1, 0.8, 0.8]);
    // wide toothy grin
    head.add(patch(0.2738, 0.47, Math.PI / 2 + 0.26, Math.PI / 2 + 0.6, 0.4, 1.5, '#7A2420'));
    head.add(patch(0.2748, 0.42, Math.PI / 2 + 0.29, Math.PI / 2 + 0.52, 0.4, 1.3, '#FFFFFF'));
    head.add(patch(0.2754, 0.41, Math.PI / 2 + 0.395, Math.PI / 2 + 0.41, 0.85, 0.85, '#7A2420'));
    for (let i = -3; i <= 3; i++) { const p = i * 0.105, l = patch(0.2754, 0.006, Math.PI / 2 + 0.3 - 0.4 * p * p, Math.PI / 2 + 0.5 - 1.3 * p * p, 0, 0, '#D9CFC8'); l.rotation.y = p; head.add(l); }

    // messy brown hair over a red bandana
    const hm = M(HAIR), hl = M(HAIRL);
    const hcap = cs(new T.Mesh(new T.SphereGeometry(0.29, 30, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), hm)); hcap.position.set(0, 0.015, -0.012); hcap.rotation.x = -0.62; head.add(hcap);
    const nape = cs(new T.Mesh(new T.SphereGeometry(0.279, 22, 8, Math.PI * 1.12, Math.PI * 0.76, Math.PI * 0.48, Math.PI * 0.2), hm)); head.add(nape);
    const lockG = (r, h, bend) => {
      const g = new T.ConeGeometry(r, h, 14, 8); g.translate(0, h / 2, 0); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; p.setZ(i, p.getZ(i) * 0.6 - bend * y * y * h); } g.computeVertexNormals(); return g;
    };
    const up = new T.Vector3(0, 1, 0), O = new T.Vector3(0, 0.015, -0.012);
    // [angle from crown (+ = back), side, radius, length, curl, lean back, highlight] — short messy tufts like the drawing
    [[-0.62, -0.32, 0.12, 0.14, 0.7, 0.1, 0], [-0.68, -0.12, 0.13, 0.15, 0.7, 0.05, 1], [-0.68, 0.12, 0.13, 0.15, 0.7, 0.05, 0], [-0.62, 0.32, 0.12, 0.14, 0.7, 0.1, 1],
    [-0.3, -0.36, 0.14, 0.15, 0.8, 0.4, 0], [-0.32, -0.12, 0.15, 0.17, 0.8, 0.45, 1], [-0.32, 0.12, 0.15, 0.17, 0.8, 0.45, 0], [-0.3, 0.36, 0.14, 0.15, 0.8, 0.4, 0],
    [0.05, -0.3, 0.15, 0.16, 0.9, 0.7, 0], [0.0, 0, 0.16, 0.18, 0.9, 0.75, 1], [0.05, 0.3, 0.15, 0.16, 0.9, 0.7, 0],
    [0.42, -0.26, 0.14, 0.15, 0.9, 0.9, 0], [0.42, 0, 0.15, 0.16, 0.9, 0.95, 0], [0.42, 0.26, 0.14, 0.15, 0.9, 0.9, 1],
    [0.78, -0.2, 0.12, 0.13, 0.8, 1.1, 0], [0.78, 0.2, 0.12, 0.13, 0.8, 1.1, 0],
    [-0.1, -0.58, 0.11, 0.12, 0.6, 0.3, 0], [-0.1, 0.58, 0.11, 0.12, 0.6, 0.3, 0], [0.35, -0.55, 0.11, 0.12, 0.7, 0.6, 0], [0.35, 0.55, 0.11, 0.12, 0.7, 0.6, 0]].forEach(([a, sx, r, h, bend, lean, light]) => {
      const d = new T.Vector3(sx, Math.cos(a), -Math.sin(a)).normalize(), tb = new T.Vector3(0, -Math.sin(a), -Math.cos(a));
      const ax = d.clone().add(tb.multiplyScalar(lean)).normalize();
      const m = cs(new T.Mesh(lockG(r, h, bend), light ? hl : hm)); m.quaternion.setFromUnitVectors(up, ax);
      m.position.copy(d).multiplyScalar(0.22).add(O); head.add(m);
    });
    const band = cs(new T.Mesh(new T.TorusGeometry(0.25, 0.04, 10, 44), M(BAND))); band.rotation.x = Math.PI / 2 - 0.12; band.scale.set(1, 0.97, 1.3); band.position.y = 0.175; head.add(band);

    const arms = [-1, 1].map(sx => {
      const s = piv(torso, sx * 0.31, 0.56, 0);
      sph(s, TEE, 0.09, 0, -0.04, 0);
      cap(s, TEE, 0.092, 0.1, 0, -0.11, 0);
      cap(s, SKIN, 0.06, 0.12, 0, -0.25, 0);
      const el = piv(s, 0, -0.32, 0);
      cap(el, SKIN, 0.058, 0.16, 0, -0.12, 0);
      if (sx < 0) { cyl(el, INK, 0.068, 0.06, 0, -0.2, 0); bx(el, '#2E3540', 0.05, 0.05, 0.03, 0, -0.2, 0.064, 0.008); }
      sph(el, SKIN, 0.068, 0, -0.29, 0.005, [0.9, 1, 1]);
      return { sh: s, el, sx };
    });
    const legs = [-1, 1].map(sx => {
      const th = piv(hip, sx * 0.12, -0.06, 0);
      cap(th, PANT, 0.13, 0.2, 0, -0.2, 0);
      bx(th, PANTD, 0.05, 0.17, 0.15, sx * 0.13, -0.27, 0, 0.02);
      bx(th, PANT, 0.056, 0.04, 0.16, sx * 0.134, -0.18, 0, 0.012);
      const kn = piv(th, 0, -0.44, 0);
      cap(kn, PANT, 0.118, 0.2, 0, -0.14, 0);
      cyl(kn, PANTD, 0.122, 0.07, 0, -0.33, 0);
      const an = piv(kn, 0, -0.42, 0);
      bx(an, SHOE, 0.21, 0.16, 0.4, 0, 0.0, 0.06, 0.07);
      bx(an, SHOEG, 0.216, 0.065, 0.17, 0, -0.02, -0.06, 0.02);
      bx(an, SHOEG, 0.1, 0.02, 0.13, 0, 0.075, 0.1, 0.008);
      bx(an, SOLE, 0.22, 0.05, 0.42, 0, -0.09, 0.06, 0.02);
      return { th, kn, an, sx };
    });
    this.sc.add(root);
    this.rig = { root, hip, torso, head, arms, legs, ph: 0 };
    return root;
  }
  // ---------- the mela: everything that makes the stadium feel like a fest ----------
  mela() {
    const T = this.T, sc = this.sc, low = this.low, TW = NL * LW, RO = R0 + TW, M = (c, e) => this.mat(c, e);
    const F = n => '900 ' + n + 'px "Big Shoulders Display", Impact, sans-serif';
    const cs = m => { m.castShadow = !low; return m; };
    const mel = this.mel = { gond: [], beams: [], banners: [], balloons: [], fw: [], fwT: 0 };
    const MG = [], LT = [];   // marigold beads and fairy bulbs, as [x, y, z, colour]
    const MGC = ['#EE7B12', '#F59E1B', '#F7C531', '#EE7B12', '#F59E1B', '#F7C531', '#E5531A', '#F7C531', '#3E7A34'];
    const LTC = ['#FFE7A0', '#FFD15C', '#FF8A3D', '#FFE7A0', '#7FD3FF', '#FF5A6E', '#FFE7A0', '#9BFF8A'];
    const string = (a, b, sag, step, out, cols) => {
      const n = Math.max(2, Math.round(a.distanceTo(b) / step));
      for (let k = 0; k <= n; k++) { const f = k / n; out.push([a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f - Math.sin(f * Math.PI) * sag, a.z + (b.z - a.z) * f, cols[(k + out.length) % cols.length]]); }
    };
    const V = (x, y, z) => new T.Vector3(x, y, z);

    // warm golden-hour sky dome
    const sg = new T.SphereGeometry(820, 32, 18), pa = sg.attributes.position, cols = [], c0 = new T.Color('#E98A3F'), c1 = new T.Color('#F6C46E'), c2 = new T.Color('#FBE6C0'), cc = new T.Color();
    for (let i = 0; i < pa.count; i++) { const y = pa.getY(i) / 820; if (y > 0.18) cc.copy(c1).lerp(c0, clamp((y - 0.18) / 0.6)); else cc.copy(c2).lerp(c1, clamp(y / 0.18)); cols.push(cc.r, cc.g, cc.b); }
    sg.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    const sky = new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -2; sc.add(sky); mel.sky = sky;

    // the poster's sunburst rising over the Aravallis
    const sunT = this.ctex(1024, 1024, (c) => {
      c.translate(512, 512); c.fillStyle = '#F2C230'; c.beginPath();
      for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2, r = i % 2 ? 300 : 505; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill();
      c.setLineDash([22, 16]); c.lineWidth = 9; c.strokeStyle = '#1D1713'; c.beginPath(); c.arc(0, 0, 250, 0, 7); c.stroke(); c.setLineDash([]);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#C4321F'; c.font = F(96); c.fillText('DESPORTIVOS', 0, -34); c.fillStyle = '#1D1713'; c.font = F(70); c.fillText('2027', 0, 56);
    });
    const sun = new T.Mesh(new T.PlaneGeometry(250, 250), new T.MeshBasicMaterial({ map: sunT, transparent: true, fog: false, depthWrite: false }));
    sun.position.set(-250, 105, -590); sun.lookAt(0, 70, 0); sun.renderOrder = -1; sc.add(sun);

    // ---- giant wheel (jhoola)
    {
      const fw = new T.Group(); fw.position.set(132, 0, -62); fw.rotation.y = -0.85; sc.add(fw);
      const R = 17, HUB = R + 4, dk = M('#1D1713');
      [-1, 1].forEach(s => [-1, 1].forEach(k => { const leg = cs(new T.Mesh(this.cyl, dk)); const len = Math.hypot(10, HUB); leg.scale.set(0.7, len, 0.7); leg.position.set(k * 5, HUB / 2, s * 2); leg.rotation.z = k * Math.atan(10 / HUB); fw.add(leg); }));
      const wh = new T.Group(); wh.position.y = HUB; fw.add(wh); mel.wheel = wh;
      const ax = new T.Mesh(this.cyl, dk); ax.scale.set(1.4, 5, 1.4); ax.rotation.x = Math.PI / 2; wh.add(ax);
      [-1.7, 1.7].forEach(z => {
        const rim = new T.Mesh(new T.TorusGeometry(R, 0.28, 6, 72), M('#C4321F')); rim.position.z = z; wh.add(rim);
        const rim2 = new T.Mesh(new T.TorusGeometry(R * 0.55, 0.18, 6, 48), M('#F2C230')); rim2.position.z = z; wh.add(rim2);
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, sp = new T.Mesh(this.box, M('#EEE2C6')); sp.scale.set(0.16, R, 0.16); sp.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, z); sp.rotation.z = a - Math.PI / 2; wh.add(sp); }
      });
      wh.updateMatrixWorld(true); fw.updateMatrixWorld(true);
      const bulbs = []; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2;[-1.7, 1.7].forEach(z => bulbs.push(V(Math.cos(a) * (R + 0.35), Math.sin(a) * (R + 0.35), z))); }
      const bg = new T.InstancedMesh(new T.SphereGeometry(0.22, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff' }), bulbs.length), dmy = new T.Object3D(), bc = new T.Color();
      bulbs.forEach((p, i) => { dmy.position.copy(p); dmy.updateMatrix(); bg.setMatrixAt(i, dmy.matrix); bg.setColorAt(i, bc.set(i % 4 ? '#FFE08A' : '#FF6A4D')); }); wh.add(bg); mel.wheelBulbs = bg;
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2, g = new T.Group(); g.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); wh.add(g);
        const cab = cs(new T.Mesh(this.rbox(2.2, 1.7, 2.6, 0.3), M(PAL[i % 6]))); cab.position.y = -1.6; g.add(cab);
        const roof = new T.Mesh(new T.ConeGeometry(1.7, 0.9, 4), M('#EEE2C6')); roof.rotation.y = Math.PI / 4; roof.position.y = -0.3; g.add(roof);
        const hang = new T.Mesh(this.cyl, dk); hang.scale.set(0.1, 0.6, 0.1); hang.position.y = 0.1; g.add(hang); mel.gond.push(g);
      }
    }

    // ---- pronite stage behind the north stand
    {
      const st = new T.Group(); st.position.set(0, 0, -98); sc.add(st); const dk = M('#1D1713'), tr = M('#2E2824');
      const deck = cs(new T.Mesh(this.box, dk)); deck.scale.set(44, 2.2, 14); deck.position.y = 1.1; st.add(deck);
      const skirt = new T.Mesh(this.box, M('#C4321F')); skirt.scale.set(44.2, 1.4, 0.2); skirt.position.set(0, 1.0, 7.05); st.add(skirt);
      [-21, 21].forEach(x => {
        const tw = cs(new T.Mesh(this.box, tr)); tw.scale.set(1.8, 30, 1.8); tw.position.set(x, 15, 3); st.add(tw);
        for (let y = 3; y < 30; y += 3) { const xb = new T.Mesh(this.box, M('#4A4440')); xb.scale.set(2.1, 0.18, 2.1); xb.position.set(x, y, 3); st.add(xb); }
        const spk = cs(new T.Mesh(this.box, dk)); spk.scale.set(4, 8, 3); spk.position.set(x + Math.sign(x) * 4, 6.2, 4); st.add(spk);
        for (let k = 0; k < 2; k++) { const cone = new T.Mesh(new T.CircleGeometry(1.1, 20), M('#5A5450')); cone.position.set(x + Math.sign(x) * 4, 4.4 + k * 3.6, 5.52); st.add(cone); }
      });
      const beam = cs(new T.Mesh(this.box, tr)); beam.scale.set(44, 2, 2); beam.position.set(0, 30, 3); st.add(beam);
      const scrT = this.ctex(1024, 448, (c, w, h) => {
        c.fillStyle = '#C4321F'; c.fillRect(0, 0, w, h);
        c.save(); c.translate(w / 2, h * 0.62); c.fillStyle = '#E04A2A'; for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -60); c.lineTo(900, 60); c.fill(); } c.restore();
        c.fillStyle = '#F2C230'; c.beginPath(); c.arc(w / 2, h * 0.62, 120, 0, 7); c.fill();
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1D1713'; c.font = F(170); c.fillText('PRONITE', w / 2, h * 0.47);
        c.fillStyle = '#EEE2C6'; c.font = F(48); c.fillText('DESPORTIVOS 27 · LNMIIT JAIPUR', w / 2, h * 0.86);
        c.strokeStyle = '#F2C230'; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16);
      });
      const scr = new T.Mesh(new T.PlaneGeometry(34, 14.9), new T.MeshBasicMaterial({ map: scrT })); scr.position.set(0, 17, 1.2); st.add(scr);
      const fr = cs(new T.Mesh(this.box, dk)); fr.scale.set(35.4, 16.2, 0.8); fr.position.set(0, 17, 0.7); st.add(fr);
      const bm = new T.ConeGeometry(3.6, 36, 18, 1, true); bm.translate(0, -18, 0);
      ['#FFF1B8', '#F2C230', '#FF6A4D', '#FFF1B8', '#7FD3FF', '#F2C230'].forEach((c, i) => {
        const b = new T.Mesh(bm, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
        b.position.set(-17.5 + i * 7, 29, 4); st.add(b); mel.beams.push(b);
      });
      st.updateMatrixWorld(true);
      for (let i = 0; i < 44; i++) { const p = V(-21 + i, 31.1, 4.1); st.localToWorld(p); LT.push([p.x, p.y, p.z, LTC[i % LTC.length]]); }
    }

    // ---- hot-air balloons and sky lanterns
    const balT = this.ctex(512, 256, (c, w, h) => {
      for (let i = 0; i < 8; i++) { c.fillStyle = ['#C4321F', '#F2C230', '#22408F', '#F2C230'][i % 4]; c.fillRect(i * 64, 0, 64, h); }
      c.fillStyle = '#1D1713'; c.fillRect(0, h * 0.42, w, h * 0.18); c.fillStyle = '#F2C230'; c.font = F(40); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DESPO 27  ·  DESPO 27', w / 2, h * 0.51);
    });
    for (let i = 0; i < (low ? 2 : 4); i++) {
      const g = new T.Group();
      const env = new T.Mesh(new T.SphereGeometry(6, 24, 16), new T.MeshLambertMaterial({ map: balT })); env.scale.set(1, 1.18, 1); g.add(env);
      const neck = new T.Mesh(new T.ConeGeometry(4.2, 4.4, 24, 1, true), M('#C4321F', { side: T.DoubleSide })); neck.rotation.x = Math.PI; neck.position.y = -7; g.add(neck);
      const bk = new T.Mesh(this.rbox(1.6, 1.2, 1.6, 0.2), M('#7A5533')); bk.position.y = -11; g.add(bk);
      sc.add(g); mel.balloons.push({ g, a: i * 1.7 + 0.4, r: 150 + i * 30, y: 58 + (i % 2) * 16, ph: i * 2 });
    }

    // ---- toran arches across the track between stops
    const archSign = ['DESPORTIVOS 27', 'RUN · PLAY · WIN', 'खेल उत्सव', 'LNMIIT JAIPUR', 'DESPORTIVOS 27', 'KEEP RUNNING'];
    [0.18, 0.315, 0.52, 0.715, 0.82, 0.915].forEach((u, ai) => {
      const p = tp(u, R0 + TW / 2), g = new T.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = Math.atan2(p.tx, p.tz); sc.add(g);
      const half = TW / 2 + 1.0, H = 7.2;
      [-1, 1].forEach(s => {
        const po = cs(new T.Mesh(this.cyl, M('#C4321F'))); po.scale.set(0.5, H, 0.5); po.position.set(s * half, H / 2, 0); g.add(po);
        for (let k = 0; k < 3; k++) { const rb = new T.Mesh(this.cyl, M('#F2C230')); rb.scale.set(0.56, 0.22, 0.56); rb.position.set(s * half, 1.2 + k * 2.2, 0); g.add(rb); }
        const kl = new T.Mesh(new T.SphereGeometry(0.45, 14, 10), M('#F2C230')); kl.position.set(s * half, H + 0.35, 0); g.add(kl);
      });
      const bar = cs(new T.Mesh(this.rbox(half * 2 + 1.2, 1.3, 0.5, 0.12), M('#1D1713'))); bar.position.y = H - 0.2; g.add(bar);
      const txt = archSign[ai], hi = /[ऀ-ॿ]/.test(txt);
      const sT = this.ctex(1024, 128, (c, w, h) => {
        c.fillStyle = '#C4321F'; c.fillRect(0, 0, w, h); c.fillStyle = '#F2C230'; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 10, w, 10);
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#EEE2C6'; c.font = hi ? '400 84px "Yatra One", serif' : F(92); c.fillText(txt, w / 2, h / 2 + 4);
      });
      [1, -1].forEach(s => { const pl = new T.Mesh(new T.PlaneGeometry(half * 2 + 0.8, 1.05), new T.MeshBasicMaterial({ map: sT })); pl.position.set(0, H - 0.2, s * 0.27); if (s < 0) pl.rotation.y = Math.PI; g.add(pl); });
      g.updateMatrixWorld(true);
      const W = (x, y, z) => g.localToWorld(V(x, y, z));
      [-1, 1].forEach(s => { for (let k = 0; k < 4; k++) { const x0 = -half + k * half / 2, x1 = x0 + half / 2; string(W(x0, H - 0.9, s * 0.3), W(x1, H - 0.9, s * 0.3), 0.55, 0.2, MG, MGC); } });
      for (let k = 0; k <= 8; k++) { const x = -half + 0.4 + k * (half * 2 - 0.8) / 8; string(W(x, H - 0.95, -0.32), W(x, H - 3.2 + (k % 2) * 0.6, -0.32), 0, 0.2, MG, MGC); }
      [-1, 1].forEach(s => string(W(-half, H + 0.55, s * 0.26), W(half, H + 0.55, s * 0.26), 0, 0.45, LT, LTC));
    });

    // ---- marigold scallops on the trackside hoardings, ladis from the roof
    [1, -1].forEach(sg2 => {
      const z = sg2 * (RO + 3.42);
      for (let k = 0; k < 20; k++) { const x0 = -L / 2 + k * L / 20; string(V(x0, 1.42, z), V(x0 + L / 20, 1.42, z), 0.42, 0.2, MG, MGC); }
      for (let k = 0; k < 10; k++) { const x0 = -L / 2 + k * L / 10; string(V(x0, 1.62, z), V(x0 + L / 10, 1.62, z), 0.18, 0.55, LT, LTC); }
    });
    {
      const tiers = low ? 3 : 5, ry = tiers * 0.75 + 6, zf = -(50.5 + tiers / 6) + 0.6;
      for (let x = -L / 2 - 4; x <= L / 2 + 4; x += low ? 3.2 : 2.1) string(V(x, ry - 0.3, zf), V(x, ry - 3.4 - (Math.round(x) % 3 === 0 ? 0.8 : 0), zf), 0, 0.2, MG, MGC);
      for (let k = 0; k < 8; k++) { const x0 = -L / 2 - 6 + k * (L + 12) / 8; string(V(x0, ry - 0.2, zf + 0.1), V(x0 + (L + 12) / 8, ry - 0.2, zf + 0.1), 0.9, 0.5, LT, LTC); }
    }

    // ---- festoon lights between the floodlight masts
    const masts = [[78, 54], [78, -54], [-78, -54], [-78, 54]];
    masts.forEach((a, i) => { const b = masts[(i + 1) % 4]; string(V(a[0], 27, a[1]), V(b[0], 27, b[1]), 7.5, low ? 2.4 : 1.4, LT, LTC); });

    // ---- the mela ring: food stalls, games and banners around both curves
    const STALLS = ['CHAAT', 'KULHAD CHAI', 'DAL BAATI', 'LASSI', 'PANI PURI', 'JALEBI', 'MOMOS', 'KULFI', 'MAGGI', 'BANGLES', 'MEHENDI', 'RING TOSS', 'SHIKANJI', 'PAV BHAJI', 'GAME ZONE', 'MERCH', 'GOL GAPPE', 'SODA'];
    const stripe = [['#C4321F', '#EEE2C6'], ['#F2C230', '#C4321F'], ['#22408F', '#EEE2C6'], ['#E07A3F', '#F3E9D2']].map(([a, b]) => new T.MeshLambertMaterial({ map: this.ctex(256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? b : a; c.fillRect(i * 32, 0, 32, h); } }) }));
    const stallG = this.rbox(5, 1.1, 1.4, 0.08), signs = {};
    const visitors = [];
    let k = 0;
    for (let u = 0; u < 1; u += 8.6 / PER) {
      const p = tp(u, RO + 19.5);
      if (Math.abs(p.x) < 50) continue;
      if (masts.some(m => Math.hypot(p.x - m[0], p.z - m[1]) < 7)) continue;
      if (Math.hypot(p.x + (L / 2 + RO + 22), p.z) < 15) continue;
      k++; if (low && k % 2) continue;
      const cx = clamp(p.x, -L / 2, L / 2), dx = cx - p.x, dz = -p.z, g = new T.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = Math.atan2(dx, dz); sc.add(g);
      const pal = PAL[k % 6], sm = stripe[k % 4];
      const ctr = cs(new T.Mesh(stallG, M(pal === '#EEE2C6' ? '#D7B98C' : pal))); ctr.position.set(0, 0.55, 0.9); g.add(ctr);
      const top = new T.Mesh(this.box, M('#F3E9D2')); top.scale.set(5.2, 0.12, 1.6); top.position.set(0, 1.16, 0.9); g.add(top);
      const wall = new T.Mesh(this.box, M('#EEE2C6')); wall.scale.set(5, 3, 0.15); wall.position.set(0, 1.5, -1.2); g.add(wall);
      [[-2.45, 1.45], [2.45, 1.45], [-2.45, -1.2], [2.45, -1.2]].forEach(([x, z]) => { const po = new T.Mesh(this.cyl, M('#1D1713')); po.scale.set(0.12, 3.5, 0.12); po.position.set(x, 1.75, z); g.add(po); });
      const roof = cs(new T.Mesh(this.box, sm)); roof.scale.set(5.8, 0.2, 3.6); roof.position.set(0, 3.55, 0.15); roof.rotation.x = 0.14; g.add(roof);
      const val = new T.Mesh(this.box, sm); val.scale.set(5.8, 0.55, 0.06); val.position.set(0, 3.15, 1.98); g.add(val);
      const name = STALLS[k % STALLS.length];
      const sT = signs[name] || (signs[name] = this.ctex(512, 96, (c, w, h) => { c.fillStyle = '#1D1713'; c.fillRect(0, 0, w, h); c.strokeStyle = '#F2C230'; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#F2C230'; c.font = F(62); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, w / 2, h / 2 + 3); }));
      const sgn = new T.Mesh(new T.PlaneGeometry(4.2, 0.8), new T.MeshBasicMaterial({ map: sT })); sgn.position.set(0, 4.25, 1.55); sgn.rotation.x = -0.08; g.add(sgn);
      for (let j = 0; j < 4; j++) { const it = new T.Mesh(j % 2 ? new T.CylinderGeometry(0.22, 0.17, 0.4, 10) : new T.SphereGeometry(0.24, 10, 8), M(['#C8662E', '#F2C230', '#B9472C', '#5F7D43'][(j + k) % 4])); it.position.set(-1.6 + j * 1.05, 1.42, 1.0); g.add(it); }
      if (!low && k % 3 === 0) { const v = this.person({ top: PAL[(k + 2) % 6], legs: '#46505E', skin: ['#D99A6C', '#B97A52', '#8C5A3A'][k % 3], cap: k % 2 ? '#F3E9D2' : null }); v.position.set(0, 0, -0.3); g.add(v); }
      g.updateMatrixWorld(true);
      string(g.localToWorld(V(-2.9, 3.0, 2.05)), g.localToWorld(V(2.9, 3.0, 2.05)), 0.25, 0.48, LT, LTC);
      for (let j = 0; j < (low ? 3 : 7); j++) { const q = g.localToWorld(V(-2.4 + Math.random() * 4.8, 0, 2.4 + Math.random() * 1.3)); visitors.push(q); }
      if (k % 2 === 0) { // feather banner between stalls
        const q = tp(u + 4.3 / PER, RO + 21.5), bg = new T.Group(); bg.position.set(q.x, 0, q.z); sc.add(bg);
        const po = new T.Mesh(this.cyl, M('#1D1713')); po.scale.set(0.14, 8.4, 0.14); po.position.y = 4.2; bg.add(po);
        const bT = signs['_b' + (k % 3)] || (signs['_b' + (k % 3)] = this.ctex(128, 512, (c, w, h) => { c.fillStyle = ['#C4321F', '#F2C230', '#22408F'][k % 3]; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.fillStyle = k % 3 === 1 ? '#1D1713' : '#EEE2C6'; c.font = F(76); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DESPO 27', 0, 4); c.restore(); }));
        const fl = new T.Mesh(new T.PlaneGeometry(1.3, 5.2), new T.MeshLambertMaterial({ map: bT, side: T.DoubleSide })); fl.position.set(0.68, 5.6, 0); bg.add(fl);
        bg.rotation.y = Math.atan2(dx, dz) + Math.PI / 2; mel.banners.push(bg);
      }
    }
    if (visitors.length) {
      const vg = new T.CapsuleGeometry(0.24, 0.55, 2, 6), hg = new T.SphereGeometry(0.2, 10, 8);
      const vb = new T.InstancedMesh(vg, new T.MeshLambertMaterial({ color: '#ffffff' }), visitors.length), vh = new T.InstancedMesh(hg, new T.MeshLambertMaterial({ color: '#ffffff' }), visitors.length), d = new T.Object3D(), c = new T.Color();
      const SK = ['#F2B98E', '#D99A6C', '#B97A52', '#8C5A3A'];
      visitors.forEach((q, i) => { d.position.set(q.x, 0.78, q.z); d.updateMatrix(); vb.setMatrixAt(i, d.matrix); vb.setColorAt(i, c.set(PAL[i % PAL.length])); d.position.y = 1.62; d.updateMatrix(); vh.setMatrixAt(i, d.matrix); vh.setColorAt(i, c.set(SK[i % 4])); });
      vb.castShadow = !low; sc.add(vb); sc.add(vh); mel.vis = { vb, vh, list: visitors };
    }

    // ---- rangoli in the infield
    const rT = this.ctex(1024, 1024, (c) => {
      c.translate(512, 512); const ring = (n, r0, r1, col, sh) => {
        c.fillStyle = col; for (let i = 0; i < n; i++) {
          c.save(); c.rotate(i / n * Math.PI * 2); c.beginPath();
          if (sh) { c.moveTo(0, r0); c.quadraticCurveTo(r1 * 0.35, (r0 + r1) / 2, 0, r1); c.quadraticCurveTo(-r1 * 0.35, (r0 + r1) / 2, 0, r0); } else { c.arc(0, (r0 + r1) / 2, (r1 - r0) / 2, 0, 7); } c.fill(); c.restore();
        }
      };
      c.fillStyle = '#C4321F'; c.beginPath(); c.arc(0, 0, 505, 0, 7); c.fill(); ring(16, 360, 500, '#F2C230', 1); ring(32, 440, 500, '#EEE2C6', 0);
      c.fillStyle = '#22408F'; c.beginPath(); c.arc(0, 0, 350, 0, 7); c.fill(); ring(12, 150, 340, '#E07A3F', 1); ring(24, 290, 340, '#F2C230', 0);
      c.fillStyle = '#F2C230'; c.beginPath(); c.arc(0, 0, 150, 0, 7); c.fill(); ring(8, 30, 140, '#C4321F', 1); c.fillStyle = '#EEE2C6'; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fill();
    });
    [-1, 1].forEach(s => { const r = new T.Mesh(new T.CircleGeometry(9, 64), new T.MeshLambertMaterial({ map: rT, transparent: true })); r.rotation.x = -Math.PI / 2; r.position.set(s * 63, 0.03, 0); r.receiveShadow = !low; sc.add(r); });

    // ---- instanced marigolds and twinkling bulbs
    if (MG.length) {
      const geo = new T.IcosahedronGeometry(0.15, low ? 0 : 1), im = new T.InstancedMesh(geo, new T.MeshLambertMaterial({ color: '#ffffff' }), MG.length), d = new T.Object3D(), c = new T.Color();
      MG.forEach((b, i) => { d.position.set(b[0], b[1], b[2]); d.rotation.set(i, i * 0.7, 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.set(b[3])); }); sc.add(im);
    }
    if (LT.length) {
      const im = new T.InstancedMesh(new T.SphereGeometry(0.1, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff' }), LT.length), d = new T.Object3D();
      mel.lt = { im, base: LT.map(b => new T.Color(b[3])), ph: LT.map(() => Math.random() * 6.3), c: new T.Color() };
      LT.forEach((b, i) => { d.position.set(b[0], b[1], b[2]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, mel.lt.base[i]); }); sc.add(im);
    }

    // ---- confetti that follows the runner
    {
      const n = low ? 110 : 300, im = new T.InstancedMesh(new T.PlaneGeometry(0.16, 0.1), new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide }), n), c = new T.Color(), CC = ['#C4321F', '#F2C230', '#22408F', '#EEE2C6', '#E07A3F', '#5FA34A', '#FF6A9A'];
      const P = []; for (let i = 0; i < n; i++) { P.push({ x: (Math.random() - 0.5) * 26, y: Math.random() * 11, z: (Math.random() - 0.5) * 26, v: 0.5 + Math.random() * 0.9, ph: Math.random() * 6, r: Math.random() * 6 }); im.setColorAt(i, c.set(CC[i % CC.length])); }
      im.frustumCulled = false; sc.add(im); mel.conf = { im, P, d: new T.Object3D() };
    }

    // ---- daytime fireworks
    if (!low) {
      const dotT = this.ctex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
      for (let i = 0; i < 6; i++) {
        const N = 120, g = new T.BufferGeometry(), dir = new Float32Array(N * 3);
        for (let j = 0; j < N; j++) { const a = Math.random() * Math.PI * 2, z = Math.random() * 2 - 1, r = Math.sqrt(1 - z * z), s = 0.75 + Math.random() * 0.25; dir[j * 3] = Math.cos(a) * r * s; dir[j * 3 + 1] = z * s; dir[j * 3 + 2] = Math.sin(a) * r * s; }
        g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(N * 3), 3));
        const pts = new T.Points(g, new T.PointsMaterial({ size: 3.2, map: dotT, transparent: true, depthWrite: false, fog: false, color: ['#FFFFFF', '#22408F', '#C4321F', '#FF2E7A', '#2B8CFF', '#FFF06A'][i] }));
        pts.visible = false; pts.frustumCulled = false; sc.add(pts); mel.fw.push({ pts, dir, age: 9, c: new T.Vector3() });
      }
    }
  }

  animMela(t, dt, rp) {
    const m = this.mel; if (!m) return;
    m.k = (m.k || 0) + 1;
    if (m.sky) m.sky.position.copy(this.cam.position);
    if (m.wheel) { m.wheel.rotation.z = t * 0.11; for (let i = 0; i < m.gond.length; i++) m.gond[i].rotation.z = -m.wheel.rotation.z; }
    m.beams.forEach((b, i) => { b.rotation.z = Math.sin(t * 0.8 + i * 1.3) * 0.55; b.rotation.x = -0.55 + Math.sin(t * 0.6 + i) * 0.3; });
    m.banners.forEach((b, i) => { b.children[1].rotation.y = Math.sin(t * 2.2 + i) * 0.3; });
    m.balloons.forEach(b => { b.a += dt * 0.012; b.g.position.set(Math.cos(b.a) * b.r * 1.2, b.y + Math.sin(t * 0.35 + b.ph) * 3, Math.sin(b.a) * b.r); });
    if (m.lt && m.k % 3 === 0) { const L2 = m.lt, n = L2.base.length; for (let i = 0; i < n; i++) { const s = 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.4 + L2.ph[i])); L2.c.copy(L2.base[i]).multiplyScalar(s); L2.im.setColorAt(i, L2.c); } L2.im.instanceColor.needsUpdate = true; }
    if (m.conf) {
      const { im, P, d } = m.conf; for (let i = 0; i < P.length; i++) {
        const q = P[i];
        q.y -= dt * q.v; q.x += Math.sin(t * 1.4 + q.ph) * dt * 0.7; q.r += dt * 3;
        let wx = q.x, wz = q.z; if (q.y < 0 || Math.hypot(wx - rp.x, wz - rp.z) > 15) { q.x = rp.x + (Math.random() - 0.5) * 26; q.z = rp.z + (Math.random() - 0.5) * 26; q.y = 6 + Math.random() * 6; }
        d.position.set(q.x, q.y, q.z); d.rotation.set(q.r, q.r * 0.7, q.ph); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
      } im.instanceMatrix.needsUpdate = true;
    }
    if (m.fw.length) {
      m.fwT -= dt; if (m.fwT <= 0) { m.fwT = 0.7 + Math.random() * 0.9; const f = m.fw.find(x => x.age > 2.6); if (f) { const a = Math.random() * Math.PI * 2, r = 140 + Math.random() * 120; f.c.set(Math.cos(a) * r * 1.2, 55 + Math.random() * 40, Math.sin(a) * r); f.age = 0; f.pts.visible = true; } }
      m.fw.forEach(f => {
        if (f.age > 2.6) { f.pts.visible = false; return; } f.age += dt; const e = (1 - Math.exp(-f.age * 2.6)) * 16, gy = -1.6 * f.age * f.age, pos = f.pts.geometry.attributes.position, A = pos.array, D = f.dir;
        for (let j = 0; j < D.length; j += 3) { A[j] = f.c.x + D[j] * e; A[j + 1] = f.c.y + D[j + 1] * e + gy; A[j + 2] = f.c.z + D[j + 2] * e; } pos.needsUpdate = true; f.pts.material.opacity = clamp(1 - (f.age / 2.6) ** 2);
      });
    }
  }

  animRig(dt, spd, park, t) {
    const g = this.rig; if (!g) return;
    const a = clamp(spd / 7), sprint = clamp((spd - 7) / 6);
    g.ph += dt * (2.2 + spd * 1.05);
    const s1 = Math.sin(g.ph), c1 = Math.cos(g.ph);
    g.hip.position.y = 0.98 + Math.abs(c1) * 0.08 * a + Math.sin(t * 2) * 0.01 * (1 - a);
    g.torso.rotation.x = 0.12 * a + 0.12 * sprint; g.torso.rotation.y = s1 * 0.18 * a;
    g.head.rotation.x = -0.1 * a; g.head.rotation.y = -s1 * 0.14 * a;
    g.legs.forEach(l => {
      const s = s1 * l.sx;
      l.th.rotation.x = -s * (0.95 + 0.25 * sprint) * a;
      l.kn.rotation.x = (Math.max(0, -Math.cos(g.ph + (l.sx > 0 ? 0 : Math.PI))) * 1.5 + 0.15) * a;
      l.an.rotation.x = -0.2 * a;
    });
    g.arms.forEach(r => {
      const s = s1 * r.sx;
      const run = s * 1.0 * a, idleX = -0.9 * park, idleZ = r.sx * 0.05;
      r.sh.rotation.x = run + idleX; r.sh.rotation.z = r.sx * 0.12 * a + idleZ * (1 - a);
      r.el.rotation.x = -(1.3 * a + 1.5 * park * (1 - a)); r.el.rotation.y = r.sx * 1.2 * park * (1 - a);
    });
  }

  hoardings(sg) {
    const T = this.T, D = window.DESPO_DATA, sp = (D && D.sponsors) || [], n = 10, w = L / n, z = sg * (R0 + NL * LW + 3.6);
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + w * (i + 0.5);
      this.add(this.box, i % 2 ? '#F2C230' : '#C4321F', x, 0.65, z + sg * 0.15, { s: [w - 0.1, 1.3, 0.25] });
      const s = sp.length ? sp[(i + (sg < 0 ? 5 : 0)) % sp.length] : null;
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 72; const c = cv.getContext('2d');
      c.fillStyle = '#FFF8EA'; c.fillRect(0, 0, 512, 72);
      c.fillStyle = '#1D1713'; c.font = '700 26px "Big Shoulders Display", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(s ? s.label.toUpperCase() : 'DESPORTIVOS 2027', 256, 37);
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
      const pl = new T.Mesh(new T.PlaneGeometry(w - 0.5, 1.0), new T.MeshLambertMaterial({ map: tex }));
      pl.position.set(x, 0.65, z + sg * 0.15 - sg * 0.14); if (sg > 0) pl.rotation.y = Math.PI; this.sc.add(pl);
      if (s && s.logo) {
        const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => {
          try { c.fillStyle = '#FFF8EA'; c.fillRect(0, 0, 512, 72); const k = Math.min(440 / img.width, 60 / img.height); const iw = img.width * k, ih = img.height * k; c.drawImage(img, 256 - iw / 2, 36 - ih / 2, iw, ih); tex.needsUpdate = true; } catch (e) { }
        }; img.src = s.logo;
      }
    }
  }

  layoutSoon() { clearTimeout(this.layT); this.layT = setTimeout(() => this.layout(), 120); }
  layout() {
    if (!this.boards) return;
    const T = this.T, S = 0.01, cam = this.cam, tn = Math.tan(cam.fov * Math.PI / 360), asp = cam.aspect, TW = NL * LW;
    // keep each billboard inside the part of the screen the HUD doesn't cover (stop list, minimap, lane bar)
    const vw = document.documentElement.clientWidth, vh = window.innerHeight, R = id => { const e = document.getElementById(id); const r = e && e.getBoundingClientRect(); return r && r.width ? r : null; };
    const rl = window.innerWidth >= 1000 ? R('rail') : null, tb = R('hudTop'), bots = ['hudL', 'hudC'].map(R).filter(Boolean);
    const sf = { l: rl ? rl.right + 18 : 16, r: 16, t: tb ? tb.bottom + 14 : 16, b: Math.max(16, ...bots.map(b => vh - b.top + 14)) };
    if (vw - sf.l - sf.r < vw * 0.5) sf.l = 16;
    if (vh - sf.t - sf.b < vh * 0.45) { sf.t = 16; sf.b = 16; }
    const fw = (vw - sf.l - sf.r) / vw, fh = (vh - sf.t - sf.b) / vh;
    this.vofs = { x: sf.l + (vw - sf.l - sf.r) / 2 - vw / 2, y: sf.t + (vh - sf.t - sf.b) / 2 - vh / 2, vw, vh };
    this.boards.forEach(b => {
      if (!b.el) return;
      const st = b.st, W = b.el.offsetWidth * S, H = b.el.offsetHeight * S; if (!W || !H) return;
      const g = st.kind === 'gantry', uu = g ? st.gu : st.u;
      const rr = g ? R0 + TW / 2 : st.kind === 'in' ? R0 - 3.4 : R0 + TW + 2.2;
      const p = tp(uu, rr), out = new T.Vector3(-p.tz, 0, p.tx), tg = new T.Vector3(p.tx, 0, p.tz);
      const n = g ? tg.clone().negate() : st.kind === 'in' ? out : out.clone().negate();
      const base = g ? 3.4 : 1.1, c = new T.Vector3(p.x, base + H / 2, p.z);
      b.o.position.copy(c); b.o.lookAt(c.clone().add(n)); b.o.scale.set(S, S, S); b.o.updateMatrixWorld(true);
      const dW = W / (2 * tn * asp * fw) * 1.04, dH = H / (2 * tn * fh) * 1.05;
      const d = Math.max(dW, Math.min(dH, dW * 1.6), 4);
      const vis = 2 * d * tn * fh, yT = c.y + H / 2 - vis * 0.45, yB = c.y - H / 2 + vis * 0.45;
      b.fit = { c, n, d, yA: yT > yB ? yT : c.y, yB: yT > yB ? yB : c.y, pan: yT > yB ? (yT - yB) / vis : 0 };
      b.back.position.copy(c).addScaledVector(n, -0.16); b.back.quaternion.copy(b.o.quaternion); b.back.scale.set(W + 0.25, H + 0.25, 0.22);
      const right = new T.Vector3(1, 0, 0).applyQuaternion(b.o.quaternion);
      b.posts.forEach((pp, i) => {
        const sx = i ? 1 : -1, off = g ? TW / 2 + 0.7 : W * 0.36, top = g ? base + H : base;
        pp.position.copy(c).addScaledVector(right, sx * off).addScaledVector(n, -0.2); pp.position.y = top / 2; pp.scale.set(0.45, top, 0.45);
      });
    });
    const ratio = this.total ? this.sT / this.total : 0, cr = this.total ? this.sCur / this.total : 0;
    this.buildKeys();
    this.sT = ratio * this.total; this.sCur = cr * this.total;
  }
  buildKeys() {
    const D = 0.025, TR = 14, AP = 0.7, DW = 1.1, keys = [], mid = []; let s = 0;
    STOPS.forEach((st, i) => {
      const f = this.boards[i].fit || { pan: 0 };
      if (i === 0) keys.push({ s: 0, u: st.u, w: 1, i, pan: 0 });
      else { s += Math.max(0.4, (st.u - D - (STOPS[i - 1].u + D)) * TR); keys.push({ s, u: st.u - D, w: 0, i, pan: 0 }); s += AP; keys.push({ s, u: st.u, w: 1, i, pan: 0 }); }
      const dl = DW * (1 + f.pan * 1.5); mid[i] = i === 0 ? 0 : s + 0.02; s += dl; keys.push({ s, u: st.u, w: 1, i, pan: 1 });
      s += AP; keys.push({ s, u: st.u + D, w: 0, i, pan: 1 });
    });
    s += Math.max(0.4, (1 - D - (STOPS[STOPS.length - 1].u + D)) * TR); keys.push({ s, u: 1 - D, w: 0, i: STOPS.length, pan: 0 });
    s += AP; keys.push({ s, u: 1, w: 1, i: STOPS.length, pan: 0 });
    this.keys = keys; this.total = s; this.mid = mid;
  }
  sample(s) {
    const K = this.keys; let k = 0; while (k < K.length - 2 && s > K[k + 1].s) k++;
    const a = K[k], b = K[k + 1] || a, f = b.s > a.s ? clamp((s - a.s) / (b.s - a.s)) : 0, e = f * f * (3 - 2 * f);
    const travel = a.w === 0 && b.w === 0;
    return { u: a.u + (b.u - a.u) * (travel ? f : e), w: a.w + (b.w - a.w) * e, pan: a.pan + (b.pan - a.pan) * e, i: a.w > 0 ? a.i : b.i, stopF: travel ? a.i + f : (a.w > 0 ? a.i : b.i) };
  }
  resize3d() {
    const r = this.r3, cam = this.cam, cw = document.documentElement.clientWidth; r.setSize(cw, window.innerHeight); if (this.r4) this.r4.setSize(cw, window.innerHeight);
    cam.aspect = cw / window.innerHeight; cam.fov = window.innerWidth < 760 ? 60 : 52; cam.updateProjectionMatrix(); this.layoutSoon();
  }
  resolveInitialRoute() {
    if (!window.location) return 0;
    const raw = window.location.pathname || '/';
    const matched = stopIndexFromPath(raw);
    const idx = matched >= 0 ? matched : 0;
    if (window.history && window.history.replaceState) {
      window.history.replaceState({ stop: idx }, '', buildStopUrl(idx));
    }
    return idx;
  }
  jump(i, opt) {
    this.setState({ menu: false, tmMenu: false });
    const idx = clamp(i, 0, STOPS.length - 1);
    const o = opt || {};
    this.jumpTarget = idx;
    if (this.mid) { const tot = this.total, base = Math.floor(this.sT / tot) * tot; let tg = base + this.mid[idx]; if (tg - this.sT > tot / 2) tg -= tot; if (this.sT - tg > tot / 2) tg += tot; this.sT = tg; }
    if (o.history !== false && window.history && window.history.pushState && window.location) {
      const targetPath = STOPS[idx].path;
      if (normPath(window.location.pathname) !== targetPath) {
        window.history.pushState({ stop: idx }, '', buildStopUrl(idx));
      }
    }
  }

  loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const T = this.T, cam = this.cam, dt = Math.min(0.05, this.clock.getDelta()), t = this.clock.elapsedTime;
    if (!Array.isArray(this.keys) || !this.boards) return;
    if (this.kb.w || this.kb.s) this.sT += (this.kb.w ? 1 : -1) * dt * (this.kb.shift ? 2.6 : 1.15);
    const target = this.sT;
    this.sCur += (target - this.sCur) * (1 - Math.exp(-dt * 3.2)); if (Math.abs(target - this.sCur) < 1e-4) this.sCur = target;
    if (this.jumpTarget != null && Math.abs(target - this.sCur) < 0.02) this.jumpTarget = null;
    this.laneCur += (this.state.lane - this.laneCur) * (1 - Math.exp(-dt * 7));
    const NS = STOPS.length, sm = this.sample(((this.sCur % this.total) + this.total) % this.total); sm.i = sm.i % NS; const u = sm.u, w = sm.w;
    const lap = Math.floor(this.sCur / this.total); if (this.lap !== undefined && lap > this.lap && lap >= 1) { this.setState({ toast: 'Lap ' + (lap + 1), toastK: 'Lap complete' }); clearTimeout(this.toastT); this.toastT = setTimeout(() => this.setState({ toast: '' }), 1800); } this.lap = lap;
    const du = Math.abs(wrapD(u - this.lastU)) * PER; this.dist += du; this.lastU = u;
    const lr = laneR(this.laneCur), p = tp(u, lr);
    let jy = 0;
    HURDLES.forEach(hu => { const dm = wrapD(u - hu) * PER; if (Math.abs(dm) < 2.2) jy += (1 - (dm / 2.2) ** 2) * 1.1 * (1 - w); });
    this.spd += (du / Math.max(dt, 1e-3) - this.spd) * (1 - Math.exp(-dt * 6));
    const cb = tp(u - 4.6 / PER, lr), lf = tp(u + 3.2 / PER, lr), ru = this.rig.root;
    ru.position.set(p.x, jy, p.z);
    const yRun = Math.atan2(p.tx, p.tz), yCam = this.cP ? Math.atan2(this.cP.x - p.x, this.cP.z - p.z) : yRun;
    let dy = wrapD((yCam - yRun) / (2 * Math.PI)) * 2 * Math.PI, tyaw = yRun + dy * clamp((w - 0.3) / 0.6) * (this.spd < 1 ? 1 : 0);
    this.yaw += wrapD((tyaw - this.yaw) / (2 * Math.PI)) * 2 * Math.PI * (1 - Math.exp(-dt * 8)); ru.rotation.y = this.yaw;
    ru.rotation.z = -(this.state.lane - this.laneCur) * 0.12;
    this.animRig(dt, this.spd, clamp((w - 0.5) * 2) * (this.spd < 1 ? 1 : 0), t);
    const y = 2.3 + jy * 0.55 + Math.abs(Math.cos(this.rig.ph)) * 0.03 * clamp(this.spd / 7);
    const b = this.boards[sm.i], f = b.fit;
    const P = this.P || (this.P = new T.Vector3()), Lk = this.Lk || (this.Lk = new T.Vector3());
    P.set(cb.x, y, cb.z); Lk.set(lf.x, 1.25 + jy * 0.4, lf.z);
    if (f && w > 0) {
      const py = f.yA + (f.yB - f.yA) * sm.pan, ew = w * w * (3 - 2 * w);
      P.lerp(new T.Vector3(f.c.x + f.n.x * f.d, py, f.c.z + f.n.z * f.d), ew);
      Lk.lerp(new T.Vector3(f.c.x, py, f.c.z), ew);
    }
    { // orbit: swing the camera around the runner; eases home once you run on or double-click
      if (!this.drag && (this.orbReset || (this.spd > 1.2 && performance.now() - (this.orbHold || 0) > 500))) { this.orbY = wrapD(this.orbY / (2 * Math.PI)) * 2 * Math.PI; const k = Math.exp(-dt * (this.orbReset ? 7 : 2.6)); this.orbY *= k; this.orbP *= k; if (Math.abs(this.orbY) < 0.004 && Math.abs(this.orbP) < 0.004) { this.orbY = 0; this.orbP = 0; this.orbReset = false; } }
      if (this.orbY || this.orbP) {
        const px = p.x, pz = p.z, ox = P.x - px, oz = P.z - pz, c = Math.cos(this.orbY), sn = Math.sin(this.orbY), hd = Math.max(3.2, Math.hypot(ox, oz));
        P.x = px + ox * c + oz * sn; P.z = pz - ox * sn + oz * c; P.y = Math.max(0.5, P.y + Math.sin(this.orbP) * hd);
        Lk.lerp(new T.Vector3(px, 1.25 + jy * 0.4, pz), clamp(Math.max(Math.abs(this.orbY), Math.abs(this.orbP)) / 0.35));
      }
    }
    if (!this.cP) { this.cP = P.clone(); this.cL = Lk.clone(); } const ka = 1 - Math.exp(-dt * (9 + 22 * (1 - w))), kl = 1 - Math.exp(-dt * (6 + 10 * (1 - w)));
    this.cP.lerp(P, ka); this.cL.lerp(Lk, kl); cam.position.copy(this.cP); cam.lookAt(this.cL); cam.updateMatrixWorld();
    { const vo = this.vofs, ew = w * w * (3 - 2 * w); if (vo && ew > 0.002) cam.setViewOffset(vo.vw, vo.vh, -vo.x * ew, -vo.y * ew, vo.vw, vo.vh); else if (cam.view && cam.view.enabled) cam.clearViewOffset(); }
    const fwd0 = this.fwd0 || (this.fwd0 = new T.Vector3()); cam.getWorldDirection(fwd0); fwd0.y = 0; fwd0.normalize();

    if (this.crowd && (this.fr = (this.fr || 0) + 1) % 2 === 0) {
      const cd = this.crowdData, dm = this.dummy, ph = t * 2.6;
      for (let i = 0; i < cd.length; i++) {
        const c = cd[i]; const wv = Math.max(0, Math.sin((c.k !== undefined ? c.k : c.x * c.sg) * 0.09 - ph)), jy = wv ** 6 * 0.55 + Math.max(0, Math.sin(t * 7 + i * 1.7)) ** 12 * 0.18; dm.position.set(c.x, c.y + jy, c.z); dm.updateMatrix(); this.crowd.setMatrixAt(i, dm.matrix); dm.position.y += 0.6; dm.updateMatrix(); this.heads.setMatrixAt(i, dm.matrix);
        if (c.fi !== undefined) { dm.position.set(c.x + 0.22, c.y + jy + 1.25, c.z); dm.rotation.y = Math.sin(t * 4 + i) * 0.7; dm.updateMatrix(); this.cflags.setMatrixAt(c.fi, dm.matrix); dm.rotation.y = 0; }
      }
      this.heads.instanceMatrix.needsUpdate = true; if (this.cflags) this.cflags.instanceMatrix.needsUpdate = true;
      this.crowd.instanceMatrix.needsUpdate = true;
    }
    this.animStaff(t, dt, p); this.animMela(t, dt, p);
    if (this.flags) this.flags.forEach((f, i) => { f.rotation.x = Math.sin(t * 3 + i * 0.7) * 0.35; });
    if (this.kites) this.kites.forEach((k, i) => { k.m.position.y = k.y + Math.sin(t * 0.8 + k.ph) * 2.5; k.m.rotation.z = Math.sin(t * 1.3 + k.ph) * 0.3; });
    {
      const cb0 = this.boards[sm.i], cf = cb0 && cb0.fit; const dI = cf ? (cf.c.x - this.cP.x) * fwd0.x + (cf.c.z - this.cP.z) * fwd0.z : 1e9;
      this.boards.forEach((bd, j) => {
        if (!bd.fit) return; const dx = bd.fit.c.x - this.cP.x, dz = bd.fit.c.z - this.cP.z, dj = dx * fwd0.x + dz * fwd0.z, lat = Math.abs(dx * fwd0.z - dz * fwd0.x);
        const hide = j !== sm.i && w > 0.05 && dj > -2 && dj < dI && lat < 12; const vis = !hide; if (bd.back.visible !== vis) { bd.back.visible = vis; bd.posts.forEach(pp => pp.visible = vis); }
      });
    }
    this.clouds.forEach((g, i) => { g.position.x += dt * (0.6 + i * 0.05); if (g.position.x > 260) g.position.x = -260; });
    let hint = '';
    this.medalObjs.forEach(m => {
      if (m.got) { if (m.fly < 1) { m.fly = Math.min(1, m.fly + dt * 1.6); m.g.position.y = 1.9 + m.fly * 6; m.g.scale.setScalar(1 - m.fly); if (m.fly >= 1) m.g.visible = false; } return; }
      m.spin.rotation.y = t * 2.2; m.spin.position.y = Math.sin(t * 2 + m.md.u * 20) * 0.12;
      const dm = wrapD(m.md.u - u) * PER;
      if (w < 0.3 && Math.abs(dm) < 1.4 && Math.abs(this.laneCur - m.md.lane) < 0.6) this.collect(m);
      else if (!hint && dm > 0 && dm < 45 && w < 0.5) hint = 'Medal ahead · Lane ' + m.md.lane + ' · ' + Math.round(dm) + ' m';
    });
    const hEl = document.getElementById('hint');
    if (hEl && hEl._t !== hint) { hEl._t = hint; hEl.textContent = hint || '·'; hEl.style.visibility = hint ? 'visible' : 'hidden'; }
    const odo = document.getElementById('odo'); if (odo) { const m = String(Math.round(clamp(u) * 400)).padStart(3, '0') + ' m'; if (odo._t !== m) { odo._t = m; odo.textContent = m; } }
    const dot = document.getElementById('mm-dot'); if (dot) { dot.setAttribute('cx', p.x.toFixed(1)); dot.setAttribute('cy', p.z.toFixed(1)); }

    const vw = this.view.clientWidth, vh = this.view.clientHeight;
    if (!this.camFlat) { this.camFlat = true; this.view.style.perspective = 'none'; this.camEl.style.transform = 'none'; this.camEl.style.width = '100%'; this.camEl.style.height = '100%'; }
    const fwd = this.fwd || (this.fwd = new T.Vector3()); cam.getWorldDirection(fwd);
    const V = this.V || (this.V = [0, 1, 2, 3].map(() => new T.Vector3()));
    this.boards.forEach((bd, i) => {
      if (!bd.el || !bd.fit) return;
      const dd = Math.abs(i - sm.stopF), near = Math.min(dd, NS - dd) < 0.97;
      const front = (bd.fit.c.x - P.x) * fwd.x + (bd.fit.c.y - P.y) * fwd.y + (bd.fit.c.z - P.z) * fwd.z > 0.5;
      let v = near && front, tf = '';
      if (v) {
        const w0 = bd.el.offsetWidth, h0 = bd.el.offsetHeight, hw = w0 / 2, hhh = h0 / 2, mw = bd.o.matrixWorld;
        const pts = [[-hw, hhh], [hw, hhh], [-hw, -hhh], [hw, -hhh]].map(([x, y], k) => {
          const q = V[k].set(x, y, 0).applyMatrix4(mw), zc = q.clone().applyMatrix4(cam.matrixWorldInverse).z;
          if (zc > -cam.near * 2) v = false;
          q.project(cam); return [(q.x + 1) / 2 * vw, (1 - q.y) / 2 * vh];
        });
        if (v) tf = this.homo(pts, w0, h0);
      }
      if (v !== bd.vis) { bd.vis = v; bd.el.style.visibility = v ? 'visible' : 'hidden'; }
      if (v && tf && bd.tf !== tf) { bd.tf = tf; bd.el.style.transform = tf; }
    });
    const act = Math.round(sm.stopF) % NS;
    if (act !== this.state.active || (w > 0.8 && !this.state.visited.includes(sm.i))) {
      if (this.jumpTarget == null && act !== this.state.active && window.history && window.history.replaceState && window.location && normPath(window.location.pathname) !== STOPS[act].path) {
        window.history.replaceState({ stop: act }, '', buildStopUrl(act));
      }
      this.setState(s => ({ active: act, visited: w > 0.8 && !s.visited.includes(sm.i) ? [...s.visited, sm.i] : s.visited }));
    }
    this.r3.render(this.sc, cam);
    if (this.r4) {
      const op = (1 - clamp((w - 0.2) / 0.45)).toFixed(2); if (this.r4._op !== op) { this.r4._op = op; this.r4.domElement.style.opacity = op; }
      if (op > 0) { const bg = this.sc.background; this.sc.background = null; cam.layers.set(2); this.r4.render(this.sc, cam); cam.layers.set(0); this.sc.background = bg; }
    }
  };

  homo(p, w, h) {
    const [x0, y0] = p[0], [x1, y1] = p[1], [x2, y2] = p[2], [x3, y3] = p[3];
    const dx1 = x1 - x3, dx2 = x2 - x3, dx3 = x0 - x1 + x3 - x2, dy1 = y1 - y3, dy2 = y2 - y3, dy3 = y0 - y1 + y3 - y2;
    const den = dx1 * dy2 - dx2 * dy1; if (Math.abs(den) < 1e-9) return '';
    const g = (dx3 * dy2 - dx2 * dy3) / den, hh = (dx1 * dy3 - dx3 * dy1) / den;
    const a = x1 - x0 + g * x1, b = x2 - x0 + hh * x2, d = y1 - y0 + g * y1, e = y2 - y0 + hh * y2;
    const f = n => (Math.abs(n) < 1e-12 ? 0 : n).toFixed(8);
    return 'matrix3d(' + [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, x0, y0, 0, 1].map(f).join(',') + ')';
  }
  collect(m) {
    m.got = true;
    this.setState(s => { const md = s.medals.includes(m.md.id) ? s.medals : [...s.medals, m.md.id]; try { localStorage.setItem(MKEY, JSON.stringify(md)); } catch (e) { } return { medals: md, toastK: 'Medal won', toast: m.md.name }; });
    clearTimeout(this.toastT); this.toastT = setTimeout(() => this.setState({ toast: '' }), 1800);
  }
  imgs() { const D = window.DESPO_DATA; return D ? (D.gallery[this.state.gtab] || []) : []; }
  rbStep(d) { const n = ((window.DESPO_DATA || {}).rules || []).length; if (n) this.setState(s => ({ rb: (s.rb + d + n) % n })); }
  step(d) { const n = this.imgs().length; if (n) this.setState(s => ({ lb: (s.lb + d + n) % n })); }
  onField = e => {
    const { name, value } = e.target;
    this.indKey = '';
    this.setState(s => { const f = { ...s.form, [name]: value }; if (name === 'state') f.city = ''; if (name === 'domain') f.sport = ''; return { form: f, status: '', indErr: '', indHex: '', indEmail: '', indRetry: null }; });
  };
  submit = async e => {
    e.preventDefault();
    if (this.state.sending) return;
    const f = this.state.form;
    const trim = v => String(v || '').trim();
    if (Object.values(f).some(v => !trim(v))) { this.setState({ status: 'missing', indErr: 'Please fill in all fields.' }); return; }
    if (!isValidEmail(f.email)) { this.setState({ status: 'missing', indErr: 'Enter a valid email address.' }); return; }
    if (!isValidPhone(f.phone)) { this.setState({ status: 'missing', indErr: 'Enter a valid phone number (10–15 digits).' }); return; }
    if (!SCRIPT_URLS.length) { this.setState({ status: 'error', indErr: 'Registration endpoint is not configured.' }); return; }
    this.setState({ sending: true, status: '', indErr: '', indHex: '', indEmail: '', indRetry: null });
    const submissionKey = this.indKey || (this.indKey = makeSubmissionKey());
    const clean = {}; Object.keys(f).forEach(k => { clean[k] = trim(f[k]); });
    const body = new URLSearchParams({ ...clean, registrationType: 'individual', submissionKey }).toString();
    try {
      const { url, data } = await postForm(SCRIPT_URLS, body);
      if (data && data.status === 'ok') {
        this.indKey = '';
        this.setState({ sending: false, status: 'ok', indErr: '', indHex: data.hexCode || '', indEmail: data.emailSent ? clean.email : '', indRetry: null, form: { ...EMPTY } });
      } else if (data && data.status === 'email_failed' && data.hexCode) {
        this.indKey = '';
        this.setState({
          sending: false, status: 'email_failed', indHex: data.hexCode, indEmail: clean.email,
          indErr: data.message || 'Registration saved, but confirmation email could not be sent.',
          indRetry: { url, hexCode: data.hexCode, submissionKey: data.submissionKey || submissionKey, email: clean.email },
          form: { ...EMPTY }
        });
      } else {
        this.setState({ sending: false, status: 'error', indErr: (data && data.message) || 'Could not submit. Please try again.' });
      }
    } catch (err) {
      this.setState({ sending: false, status: 'error', indErr: 'Could not submit. Please try again.' });
    }
  };
  retryIndEmail = async () => {
    const rt = this.state.indRetry;
    if (!rt || this.state.sending) return;
    this.setState({ sending: true, indErr: '' });
    const body = new URLSearchParams({ action: 'retryEmail', registrationType: 'individual', hexCode: rt.hexCode, submissionKey: rt.submissionKey }).toString();
    try {
      const { data } = await postForm([rt.url], body);
      if (data && data.status === 'ok') {
        this.setState({ sending: false, status: 'ok', indErr: '', indHex: data.hexCode || rt.hexCode, indEmail: rt.email, indRetry: null });
      } else {
        this.setState({ sending: false, status: 'email_failed', indErr: (data && data.message) || 'Still could not send confirmation email. Please try again.' });
      }
    } catch (err) {
      this.setState({ sending: false, status: 'email_failed', indErr: 'Network error while retrying confirmation email.' });
    }
  };
  setRegMode = mode => this.setState({ regMode: mode });
  onTeamField = e => {
    const { name, value } = e.target;
    this.teamKey = '';
    this.setState(s => {
      const tf = { ...s.teamForm, [name]: value };
      if (name === 'state') tf.city = '';
      if (name === 'domain') tf.sport = '';
      const le = { ...(s.teamErrFields.leader || {}) };
      delete le[name];
      if (name === 'state') delete le.city;
      if (name === 'domain') delete le.sport;
      return { teamForm: tf, teamStatus: '', teamErr: '', teamHex: '', teamEmail: '', teamId: '', teamRetry: null, teamErrFields: { ...s.teamErrFields, leader: le } };
    });
  };
  onMemberField = (idx, e) => {
    const { name, value } = e.target;
    if (name !== 'name') return;
    this.teamKey = '';
    this.setState(s => {
      const members = s.teamMembers.map((m, i) => i === idx ? { ...m, name: value } : m);
      const me = (s.teamErrFields.members || []).map((obj, i) => { if (i !== idx || !obj) return obj || {}; const copy = { ...obj }; delete copy.name; return copy; });
      return { teamMembers: members, teamStatus: '', teamErr: '', teamHex: '', teamEmail: '', teamId: '', teamRetry: null, teamErrFields: { ...s.teamErrFields, members: me } };
    });
  };
  addMember = () => {
    this.teamKey = '';
    this.setState(s => s.teamMembers.length >= MAX_EXTRA_MEMBERS ? null : { teamMembers: [...s.teamMembers, EMPTY_MEMBER()], teamStatus: '', teamErr: '', teamRetry: null });
  };
  removeMember = idx => {
    this.teamKey = '';
    this.setState(s => {
      if (s.teamMembers.length <= 1) return null;
      const members = s.teamMembers.filter((_, i) => i !== idx);
      const me = (s.teamErrFields.members || []).filter((_, i) => i !== idx);
      return { teamMembers: members, teamStatus: '', teamErr: '', teamRetry: null, teamErrFields: { ...s.teamErrFields, members: me } };
    });
  };
  validateTeam(tf, members) {
    const leaderErr = {}, memberErrs = members.map(() => ({}));
    let firstMsg = '';
    const flag = (obj, k, msg) => { obj[k] = true; if (!firstMsg) firstMsg = msg; };
    const reqLeader = [['name', 'Group leader name'], ['email', 'Group leader email'], ['phone', 'Primary phone number'], ['altPhone', 'Alternate phone number'], ['college', 'Group leader college'], ['state', 'State'], ['city', 'City'], ['domain', 'Domain'], ['sport', 'Sport / game']];
    reqLeader.forEach(([k, lbl]) => { if (!String(tf[k] || '').trim()) flag(leaderErr, k, lbl + ' is required.'); });
    if (String(tf.email || '').trim() && !isValidEmail(tf.email)) flag(leaderErr, 'email', 'Enter a valid group leader email address.');
    if (String(tf.phone || '').trim() && !isValidPhone(tf.phone)) flag(leaderErr, 'phone', 'Enter a valid primary phone number (10–15 digits).');
    if (String(tf.altPhone || '').trim() && !isValidPhone(tf.altPhone)) flag(leaderErr, 'altPhone', 'Enter a valid alternate phone number (10–15 digits).');
    if (members.length < 1) return { leaderErr, memberErrs, msg: 'Add at least 1 additional team member (minimum team size is 2).' };
    if (members.length > MAX_EXTRA_MEMBERS) return { leaderErr, memberErrs, msg: 'Maximum team size is 20 (1 leader + 19 additional members).' };
    members.forEach((m, i) => {
      const tag = 'Member #' + String(i + 2).padStart(2, '0') + ': ';
      if (!String(m.name || '').trim()) flag(memberErrs[i], 'name', tag + 'full name is required.');
    });
    return { leaderErr, memberErrs, msg: firstMsg };
  }
  submitTeam = async e => {
    e.preventDefault();
    if (this.state.teamSending) return;
    const tf = this.state.teamForm, members = this.state.teamMembers;
    const check = this.validateTeam(tf, members);
    if (check.msg) {
      this.setState({ teamStatus: 'invalid', teamErr: check.msg, teamErrFields: { leader: check.leaderErr, members: check.memberErrs } });
      return;
    }
    if (!TEAM_SCRIPT_URLS.length) {
      this.setState({ teamStatus: 'error', teamErr: 'Team registration endpoint is not configured yet. Deploy Client/scripts/google-apps-script.gs and set teamFormEndpoints in site.config.js.' });
      return;
    }
    this.setState({ teamSending: true, teamStatus: '', teamErr: '', teamHex: '', teamEmail: '', teamId: '', teamRetry: null, teamErrFields: { leader: {}, members: members.map(() => ({})) } });
    const submissionKey = this.teamKey || (this.teamKey = makeSubmissionKey());
    const trim = v => String(v || '').trim();
    const cleanLeader = { name: trim(tf.name), email: trim(tf.email), phone: trim(tf.phone), altPhone: trim(tf.altPhone), college: trim(tf.college), state: trim(tf.state), city: trim(tf.city), domain: trim(tf.domain), sport: trim(tf.sport) };
    const cleanMembers = [
      { memberNumber: 1, role: 'Leader', name: cleanLeader.name },
      ...members.map((m, i) => ({ memberNumber: i + 2, role: 'Member', name: trim(m.name) }))
    ];
    const totalTeamSize = cleanMembers.length;
    const payload = {
      registrationType: 'team',
      submissionKey,
      domain: cleanLeader.domain,
      sport: cleanLeader.sport,
      leaderName: cleanLeader.name,
      leaderEmail: cleanLeader.email,
      leaderPhone: cleanLeader.phone,
      leaderAltPhone: cleanLeader.altPhone,
      leaderCollege: cleanLeader.college,
      leaderState: cleanLeader.state,
      leaderCity: cleanLeader.city,
      totalTeamSize: String(totalTeamSize),
      membersJson: JSON.stringify(cleanMembers)
    };
    const body = new URLSearchParams(payload).toString();
    try {
      const { url, data } = await postForm(TEAM_SCRIPT_URLS, body);
      if (data && data.status === 'ok') {
        this.teamKey = '';
        this.setState({
          teamSending: false, teamStatus: 'ok', teamId: data.teamId || '', teamHex: data.hexCode || '', teamEmail: data.emailSent ? cleanLeader.email : '', teamErr: '', teamRetry: null,
          teamForm: { ...EMPTY_LEADER }, teamMembers: [EMPTY_MEMBER()], teamErrFields: { leader: {}, members: [] }
        });
      } else if (data && data.status === 'email_failed' && data.hexCode) {
        this.teamKey = '';
        this.setState({
          teamSending: false, teamStatus: 'email_failed', teamId: data.teamId || '', teamHex: data.hexCode, teamEmail: cleanLeader.email,
          teamErr: data.message || 'Team registration saved, but confirmation email could not be sent.',
          teamRetry: { url, hexCode: data.hexCode, submissionKey: data.submissionKey || submissionKey, email: cleanLeader.email },
          teamForm: { ...EMPTY_LEADER }, teamMembers: [EMPTY_MEMBER()], teamErrFields: { leader: {}, members: [] }
        });
      } else {
        this.setState({ teamSending: false, teamStatus: 'error', teamErr: (data && data.message) || 'Could not submit team registration. Please try again.' });
      }
    } catch (err) {
      this.setState({ teamSending: false, teamStatus: 'error', teamErr: 'Could not submit team registration. Please try again.' });
    }
  };
  retryTeamEmail = async () => {
    const rt = this.state.teamRetry;
    if (!rt || this.state.teamSending) return;
    this.setState({ teamSending: true, teamErr: '' });
    const body = new URLSearchParams({ action: 'retryEmail', registrationType: 'team', hexCode: rt.hexCode, submissionKey: rt.submissionKey }).toString();
    try {
      const { data } = await postForm([rt.url], body);
      if (data && data.status === 'ok') {
        this.setState({ teamSending: false, teamStatus: 'ok', teamErr: '', teamHex: data.hexCode || rt.hexCode, teamId: data.teamId || this.state.teamId, teamEmail: rt.email, teamRetry: null });
      } else {
        this.setState({ teamSending: false, teamStatus: 'email_failed', teamErr: (data && data.message) || 'Still could not send confirmation email. Please try again.' });
      }
    } catch (err) {
      this.setState({ teamSending: false, teamStatus: 'email_failed', teamErr: 'Network error while retrying confirmation email.' });
    }
  };

  renderVals() {
    const s = this.state, D = window.DESPO_DATA || { team: [], rules: [], sponsors: [], gallery: {}, states: {} };
    const wide = s.w >= 1000, pad = n => String(n).padStart(2, '0');
    const target = Date.parse((this.props.festDate || '2027-01-29') + 'T00:00:00+05:30');
    const rem = Math.max(0, Math.floor(((isNaN(target) ? 0 : target) - s.now) / 1000));
    const countdown = [[Math.floor(rem / 86400), 'Days'], [Math.floor(rem % 86400 / 3600), 'Hours'], [Math.floor(rem % 3600 / 60), 'Min'], [rem % 60, 'Sec']].map(([v, l]) => ({ v: pad(v), l }));
    const gi = this.imgs(), per = 8, pages = Math.max(1, Math.ceil(gi.length / per)), gp = Math.min(s.gp, pages - 1);
    const gPage = gi.slice(gp * per, gp * per + per).map((src, j) => ({ src, no: pad(gp * per + j + 1), cls: j === 0 ? 'ga-big' : j === 5 ? 'ga-wide' : '', open: () => this.setState({ lb: gp * per + j }) }));
    const GT = { sports: '#C4321F', esports: '#2F6FD1', pronite: '#8E2E8F', food: '#E8A317' };
    const galleryTabs = GTABS.map(([id, name]) => { const on = s.gtab === id; return { name, on, tone: GT[id], count: (D.gallery[id] || []).length, bg: on ? GT[id] : 'transparent', fg: on ? (id === 'food' ? '#1D1713' : '#F3E9D2') : '#EEE2C6', pick: () => this.setState({ gtab: id, gp: 0 }) }; });
    const cat = D.team.find(c => c.id === s.team) || D.team[0] || { members: [], footer: [] };
    const TM_BG = ['#F2C230', '#E8D6B0', '#F0B9A8', '#BFD3E6', '#CFE0B4', '#E6C8E8'];
    const teamTabs = D.team.map(c => { const on = s.team === c.id; return { label: c.label, icon: c.icon, on, bg: on ? '#1D1713' : '#F3E9D2', fg: on ? '#F2C230' : '#1D1713', ibg: on ? 'transparent' : '#F2C230', pick: () => { this.setState({ team: c.id, tmMenu: false }); const g = document.querySelector('[data-board="7"] .tm-grid'); if (g) g.scrollLeft = 0; } }; });
    const tmIdx = Math.max(0, D.team.findIndex(c => c.id === cat.id));
    const f = s.form, sportOpts = f.domain === 'Sports' ? SPORTS : f.domain === 'Esports' ? ESPORTS : [];
    const textFields = [['name', 'Name', 'text', 'Full name'], ['phone', 'Phone Number', 'tel', '+91'], ['college', 'College Name', 'text', 'Institute'], ['email', 'Email-ID', 'email', 'you@college.edu']].map(([name, label, type, ph]) => ({ name, label, type, ph, value: f[name] }));
    const selectFields = [
      { name: 'state', label: 'State', ph: 'Select state', options: Object.keys(D.states), disabled: false },
      { name: 'city', label: 'City', ph: f.state ? 'Select city' : 'Select a state first', options: f.state ? (D.states[f.state] || []) : [], disabled: !f.state },
      { name: 'domain', label: 'Domain', ph: 'Sports or Esports', options: ['Sports', 'Esports'], disabled: false },
      { name: 'sport', label: f.domain === 'Esports' ? 'ESport' : 'Sport', ph: f.domain ? 'Select event' : 'Pick a domain first', options: sportOpts, disabled: !f.domain }
    ].map(x => ({ ...x, value: f[x.name] }));
    const statusMsg = s.status === 'ok'
      ? (s.indHex ? '' : 'Registration successful! Thank you for registering.')
      : (s.status === 'email_failed' ? '' : (s.indErr || (s.status === 'missing' ? 'Please fill in all fields.' : s.status === 'error' ? 'Could not submit. Please try again.' : '')));
    const statusColor = s.status === 'ok' ? '#22408F' : '#8E2416';
    const isTeam = s.regMode === 'team', isIndividual = !isTeam;
    const tf = s.teamForm, tErr = s.teamErrFields || { leader: {}, members: [] }, lErr = tErr.leader || {};
    const tSportOpts = tf.domain === 'Sports' ? SPORTS : tf.domain === 'Esports' ? ESPORTS : [];
    const leaderTextFields = [
      ['name', 'Leader Name', 'text', 'Group leader full name', ''],
      ['email', 'Leader Email', 'email', 'leader@college.edu', ''],
      ['phone', 'Primary Phone Number', 'tel', '+91', ''],
      ['altPhone', 'Alternate Phone Number', 'tel', '+91', ''],
      ['college', 'College / Institute', 'text', 'Institute name', 'is-span2']
    ].map(([name, label, type, ph, span]) => ({ name, label, type, ph, value: tf[name], errCls: [lErr[name] ? 'is-err' : '', span].filter(Boolean).join(' ') }));
    const leaderLocFields = [
      { name: 'state', label: 'State', ph: 'Select state', options: Object.keys(D.states), disabled: false },
      { name: 'city', label: 'City', ph: tf.state ? 'Select city' : 'Select a state first', options: tf.state ? (D.states[tf.state] || []) : [], disabled: !tf.state }
    ].map(x => ({ ...x, value: tf[x.name], errCls: lErr[x.name] ? 'is-err' : '' }));
    const teamSportFields = [
      { name: 'domain', label: 'Domain', ph: 'Sports or Esports', options: ['Sports', 'Esports'], disabled: false },
      { name: 'sport', label: tf.domain === 'Esports' ? 'Game / E-Sport' : 'Sport / Game', ph: tf.domain ? 'Select event' : 'Pick a domain first', options: tSportOpts, disabled: !tf.domain }
    ].map(x => ({ ...x, value: tf[x.name], errCls: lErr[x.name] ? 'is-err' : '' }));
    const teamSize = 1 + s.teamMembers.length, canAddMember = s.teamMembers.length < MAX_EXTRA_MEMBERS, teamMaxed = !canAddMember;
    const teamMemberCards = s.teamMembers.map((m, i) => {
      const me = (tErr.members && tErr.members[i]) || {};
      return {
        no: pad(i + 2),
        name: m.name,
        errCls: me.name ? 'is-err' : '',
        cantRemove: s.teamMembers.length <= 1,
        remove: () => this.removeMember(i),
        onField: e => this.onMemberField(i, e)
      };
    });
    const teamStatusMsg = s.teamStatus === 'ok'
      ? (s.teamHex ? '' : 'Team registered successfully!')
      : (s.teamStatus === 'email_failed' ? '' : (s.teamErr || ''));
    const teamStatusColor = s.teamStatus === 'ok' ? '#22408F' : '#8E2416';
    const got = s.medals.length;
    const medalList = MEDALS.map(m => { const h = s.medals.includes(m.id); const cur = h && f.sport === m.name; return { name: m.name, ini: m.name[0], locked: !h, cur, mark: cur ? '✓' : h ? '●' : '○', tip: h ? 'Register for ' + m.name : 'Collect this medal on the track (lane ' + m.lane + ')', cbg: cur ? '#1D1713' : h ? '#F2C230' : 'transparent', cfg: cur ? '#F2C230' : h ? '#1D1713' : '#EEE2C6', op: h ? 1 : .55, cursor: h ? 'pointer' : 'default', pick: () => h && this.setState(x => ({ form: { ...x.form, domain: ESPORTS.includes(m.name) ? 'Esports' : 'Sports', sport: m.name }, status: '' })), bg: h ? '#F2C230' : 'transparent', fg: h ? '#1D1713' : '#EEE2C6', line: h ? '#1D1713' : '#EEE2C6', dot: h ? '#F2C230' : 'transparent', ring: h ? '#F2C230' : '#6A5E55', border: h ? 'solid' : 'dashed' }; });
    return {
      spacerH: s.spacerH, bw: Math.min(1280, Math.max(340, s.w - (s.w < 760 ? 24 : 120))), wide, narrow: !wide,
      loading: s.ldPhase < 2, failed: s.failed, loadMsg: s.failed ? 'The 3D track could not load on this device' : ['Chalking the lanes', 'Filling the stands', 'Lacing up', 'On your marks', 'Get set'][Math.min(4, Math.floor(s.prog / 20))] + '…',
      prog: s.prog.toFixed(1), ldDash: s.prog.toFixed(1) + ' 200', ldOff: (-s.prog).toFixed(1), ldClip: (100 - s.prog).toFixed(1), ldM: String(Math.round(s.prog * 4)).padStart(3, '0'), ldTop: s.ldPhase ? '-101%' : '0%', ldBot: s.ldPhase ? '101%' : '0%', ldOp: s.ldPhase ? 0 : 1, ldScale: s.ldPhase ? 1.15 : 1, ldPE: s.ldPhase ? 'none' : 'auto',
      countdown, events: EVENTS.map((e, i) => { const on = !!(s.flip && s.flip[e.no]); return { ...e, tint: TINTS[e.t][0], blend: TINTS[e.t][1], lead: e.lead || '', fa: e.bg === '#F2C230' ? '#1D1713' : e.accent, fsh: e.bg === '#F2C230' ? 'none' : '2px 2px 0 rgba(29,23,19,.55)', on, rot: on ? '180deg' : '0deg', anim: s.active === 1 ? 'fxIn' : 'fxNo', delay: (s.active === 1 ? 0.25 + i * 0.12 : 0) + 's', toggle: () => this.setState(x => ({ flip: { ...(x.flip || {}), [e.no]: !(x.flip || {})[e.no] } })) }; }),
      artists: ARTISTS.map((a, i) => ({ ...a, no: 'No. ' + pad(i + 1), noImg: !a.img, ini: a.name.split(/[\s-]+/).map(w => w[0]).join('') })),
      artMove: e => { const el = e.currentTarget, r = el.getBoundingClientRect(); if (!r.width) return; const x = clamp((e.clientX - r.left) / r.width), y = clamp((e.clientY - r.top) / r.height), st = el.style; st.setProperty('--mx', (x * 100).toFixed(1) + '%'); st.setProperty('--my', (y * 100).toFixed(1) + '%'); st.setProperty('--ry', ((x - 0.5) * 16).toFixed(2) + 'deg'); st.setProperty('--rx', ((0.5 - y) * 12).toFixed(2) + 'deg'); },
      artLeave: e => { const st = e.currentTarget.style; st.setProperty('--rx', '0deg'); st.setProperty('--ry', '0deg'); }, words: WORDS, festHeads: HEADS,
      galleryTabs, gPage, gPgNo: pad(gp + 1), gPgTot: pad(pages), gTotal: gi.length, gTone: GT[s.gtab] || '#C4321F', gDots: Array.from({ length: pages }, (_, k) => ({ c: k === gp ? '#F2C230' : 'rgba(238,226,198,.3)', w: k === gp ? '22px' : '8px' })),
      gPrev: () => this.setState({ gp: (gp - 1 + pages) % pages }), gNext: () => this.setState({ gp: (gp + 1) % pages }),
      rules: D.rules.map((r, i) => ({ ...r, no: pad(i + 1), pageTxt: (r.pages || 1) + (r.pages === 1 ? ' page' : ' pages'), open: () => this.setState({ rb: i }) })),
      ...(() => { const r = D.rules[s.rb]; if (!r) return { rbOpen: false, rbPages: [] }; const slug = (r.link.match(/([^/]+)\.pdf$/) || [])[1] || ''; return { rbOpen: true, rbNo: pad(s.rb + 1), rbName: r.name, rbPg: (r.pages || 1) + (r.pages === 1 ? ' page' : ' pages'), rbLink: r.link, rbFile: 'Desportivos ' + r.name + ' rulebook.pdf', rbPages: (RB_PAGES[slug] || []).map((src, k) => ({ src, alt: r.name + ' rulebook, page ' + (k + 1) })) }; })(),
      closeRb: () => this.setState({ rb: -1 }), prevRb: () => this.rbStep(-1), nextRb: () => this.rbStep(1), rulesCount: SPORTS.length, sponsors: D.sponsors.map((x, i) => { const miss = !x.logo; return { ...x, logo: miss ? '' : x.logo, soon: miss, no: String(i + 1).padStart(2, '0'), cls: miss ? 'soon' : /chetak/.test(x.logo || '') ? 'dk' : '' }; }),
      teamTabs, teamLoop: (() => { const L = cat.members.map((m, i) => { const lead = /HEAD|SECRETARY|PRESIDENT|LEAD|CAPTAIN/i.test(m.role || ''); return { ...m, cls: lead ? 'is-lead' : '', bg: TM_BG[(i + tmIdx) % TM_BG.length], delay: '0s' }; }); return cat.members.length > 3 ? L.concat(L.map(x => ({ ...x, cls: (x.cls ? x.cls + ' ' : '') + 'is-dup' }))) : L; })(),
      tmMenuOpen: !!s.tmMenu, tmMenuCls: s.tmMenu ? 'is-open' : '',
      tmMenuAria: (s.tmMenu ? 'Close' : 'Open') + ' team domains menu (current: ' + (cat.label || '') + ')',
      toggleTmMenu: () => this.setState(x => ({ tmMenu: !x.tmMenu })), closeTmMenu: () => this.setState({ tmMenu: false }),
      tmHasCards: ['fest-heads', 'sports-council'].includes(cat.id) && cat.members.length > 1,
      tmSwipeCls: cat.members.length > 2 ? 'is-multi' : 'is-pair',
      tmIcon: cat.icon || '', tmMove: cat.members.length > 3 ? 'tm-move' : '', tmDur: (cat.members.length * 3.2).toFixed(1) + 's', tmLabel: cat.label || '', tmNo: pad(tmIdx + 1), tmDeptCount: pad(D.team.length), tmRevealed: ['fest-heads', 'sports-council'].includes(cat.id), tmHidden: !['fest-heads', 'sports-council'].includes(cat.id),
      textFields, selectFields, onField: this.onField, submit: this.submit, sending: s.sending, submitLabel: s.sending ? 'Sending…' : 'Submit registration',
      statusMsg, statusColor,
      indHex: s.indHex, indConfirmOn: !!s.indHex && (s.status === 'ok' || s.status === 'email_failed'),
      indConfirmCls: s.status === 'email_failed' ? 'is-warn' : '',
      indConfirmMsg: s.status === 'email_failed' ? s.indErr : (s.indEmail ? 'Confirmation email sent to ' + s.indEmail + '.' : 'Registration saved successfully.'),
      indRetryOn: !!s.indRetry, retryIndEmail: this.retryIndEmail,
      isIndividual, isTeam, indCls: isIndividual ? 'is-on' : '', teamCls: isTeam ? 'is-on' : '',
      pickIndividual: () => this.setRegMode('individual'), pickTeam: () => this.setRegMode('team'),
      leaderTextFields, leaderLocFields, teamSportFields, onTeamField: this.onTeamField,
      teamMemberCards, teamSize, canAddMember, teamMaxed, teamMaxCls: teamMaxed ? 'is-max' : '',
      teamCollegeNote: tf.college.trim()
        ? 'All team members belong to ' + tf.college.trim() + ' (same college as team leader).'
        : 'All team members, including the team leader, must belong to the same college/institute.',
      memberHint: s.teamMembers.length <= 1 ? 'Min 1 additional member (max 19)' : (MAX_EXTRA_MEMBERS - s.teamMembers.length) + ' spot(s) left',
      addMember: this.addMember, submitTeam: this.submitTeam, teamSending: s.teamSending,
      teamSubmitLabel: s.teamSending ? 'Sending…' : 'Submit team registration',
      teamStatusMsg, teamStatusColor,
      teamHex: s.teamHex, teamId: s.teamId, teamConfirmOn: !!s.teamHex && (s.teamStatus === 'ok' || s.teamStatus === 'email_failed'),
      teamConfirmCls: s.teamStatus === 'email_failed' ? 'is-warn' : '',
      teamConfirmMsg: s.teamStatus === 'email_failed' ? s.teamErr : (s.teamEmail ? 'Confirmation email sent to group leader (' + s.teamEmail + ').' : 'Team registration saved successfully.'),
      teamRetryOn: !!s.teamRetry, retryTeamEmail: this.retryTeamEmail,
      medalList, medalCount: got + ' / ' + MEDALS.length,
      medalSummary: got === MEDALS.length ? 'Clean sweep. All 8 medals won.' : got ? 'You won ' + got + ' of 8 medals.' : 'No medals yet. Switch lanes on the track to grab them.',
      toast: s.toast, toastK: s.toastK || '',
      stops: STOPS.map((x, i) => ({ name: x.name, no: pad(i + 1), go: () => this.jump(i), bg: s.active === i ? '#F2C230' : 'transparent', fg: s.active === i ? '#1D1713' : '#EEE2C6', nc: s.active === i ? '#1D1713' : '#F2C230', tick: s.visited.includes(i) && s.active !== i ? '✓' : '', seg: s.active === i ? '#F2C230' : s.visited.includes(i) ? '#F3E9D2' : 'rgba(243,233,210,.32)' })),
      railOpen: wide || s.menu, toggleMenu: () => this.setState(x => ({ menu: !x.menu })), menuLabel: s.menu ? 'Close' : 'Stops',
      activeNo: pad(s.active + 1), activeName: STOPS[s.active] ? STOPS[s.active].name : '',
      goStart: () => this.jump(0), goRegister: () => this.jump(STOPS.length - 1), goNext: () => this.jump(1),
      mmPath: MM_PATH, mmStops: MM_STOPS, laneNo: s.lane,
      lanes: Array.from({ length: NL }, (_, i) => ({ n: i + 1, bg: s.lane === i + 1 ? '#C4321F' : '#3A302A', fg: s.lane === i + 1 ? '#EEE2C6' : '#A89A8C' })),
      laneLeft: () => this.setLane(-1), laneRight: () => this.setLane(1),
      lbOpen: s.lb >= 0 && !!gi[s.lb], lbSrc: gi[s.lb] ? gi[s.lb].replace('w_700', 'w_1600') : '', lbCount: (s.lb + 1) + ' / ' + gi.length,
      closeLb: () => this.setState({ lb: -1 }), prevLb: e => { e.stopPropagation(); this.step(-1); }, nextLb: e => { e.stopPropagation(); this.step(1); }, stop: e => e.stopPropagation(),
      grain: this.props.grain !== false
    };
  }
}
