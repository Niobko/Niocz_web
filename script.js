const header = document.querySelector('[data-header]');
const toggle = document.querySelector('[data-menu-toggle]');
const menu = document.querySelector('[data-menu]');
const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 16);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });
toggle?.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  menu.classList.remove('open');
  toggle?.setAttribute('aria-expanded', 'false');
}));

const createSupportUi = () => {
  const authButton = document.querySelector('.main-nav [data-auth-open]');
  if (!authButton) return null;

  const actions = document.createElement('div');
  actions.className = 'nav-account-actions';
  authButton.before(actions);
  actions.append(authButton);

  const openButton = document.createElement('a');
  openButton.className = 'nav-support';
  openButton.href = 'https://ko-fi.com/nioczloc';
  openButton.target = '_blank';
  openButton.rel = 'noopener noreferrer';
  openButton.setAttribute('aria-label', 'Podpořit projekt na Ko-fi (otevře se v novém okně)');
  openButton.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"></path>
    </svg>
    <span>Podpořit projekt</span>`;
  actions.append(openButton);

  return { modal: null, openButton };
};

const supportUi = createSupportUi();
const createAccountUi = () => {
  const actions = document.querySelector('.nav-account-actions');
  const authButton = actions?.querySelector('[data-auth-open]');
  if (!actions || !authButton) return null;

  const navWrap = document.querySelector('.nav-wrap');
  const utilityGroup = document.createElement('div');
  utilityGroup.className = 'header-utility-group';
  utilityGroup.setAttribute('aria-label', 'Rychlé odkazy a uživatelský účet');
  const supportLink = actions.querySelector('.nav-support');
  const voteLink = document.querySelector('.vote-nav-link');
  const bugLink = document.querySelector('.bug-nav-link');
  if (supportLink) utilityGroup.append(supportLink);
  if (voteLink) utilityGroup.append(voteLink);
  if (bugLink) utilityGroup.append(bugLink);
  utilityGroup.append(authButton);

  const account = document.createElement('div');
  account.className = 'nav-account';
  account.hidden = true;
  account.innerHTML = `
    <button class="account-trigger" type="button" data-account-trigger aria-haspopup="menu" aria-expanded="false" aria-controls="account-menu" aria-label="Otevřít uživatelské menu">
      <span class="account-avatar" data-account-avatar aria-hidden="true"><span data-account-initial>N</span><img data-account-avatar-image alt="" hidden></span>
    </button>
    <div class="account-menu" id="account-menu" data-account-menu role="menu" hidden>
      <div class="account-summary">
        <span class="account-avatar account-avatar-large" data-account-menu-avatar aria-hidden="true"><span data-account-menu-initial>N</span><img data-account-menu-image alt="" hidden></span>
        <span><strong data-account-name>Hráč</strong><small data-account-email></small></span>
      </div>
      <div class="account-divider"></div>
      <a href="profil.html" role="menuitem">Můj profil</a>
      <a href="profil.html#nastaveni" role="menuitem">Nastavení</a>
      <div class="account-divider"></div>
      <button class="account-signout" type="button" data-account-signout role="menuitem">Odhlásit se</button>
    </div>`;
  utilityGroup.append(account);
  navWrap?.append(utilityGroup);
  actions.remove();

  return {
    account,
    authButton,
    trigger: account.querySelector('[data-account-trigger]'),
    menu: account.querySelector('[data-account-menu]'),
    utilityGroup
  };
};

const accountUi = createAccountUi();
document.querySelectorAll('[data-year]').forEach(node => node.textContent = new Date().getFullYear());
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reducedMotion || !('IntersectionObserver' in window)) {
  document.querySelectorAll('.reveal').forEach(node => node.classList.add('visible'));
} else {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(node => observer.observe(node));
}

const settings = window.NIO_CONFIG || {};
const gameStatusDefinitions = {
  functional: { key: 'functional', label: 'Funkční', color: 'green' },
  pending: { key: 'pending', label: 'Čeká na ověření', color: 'orange' },
  broken: { key: 'broken', label: 'Nefunkční / vyžaduje update', color: 'red' }
};

// Safe embedded fallback for local file previews and temporary API/JSON outages.
// The Netlify endpoint and data/game-status.json remain the primary sources.
const fallbackGameStatuses = Object.freeze({
  'soulstone-survivors': {"name":"Soulstone Survivors","appId":"2066020","supportedVersion":"V 1.5.d2","verifiedBuildId":"23712095","currentBuildId":"23712095","lastSteamUpdate":"2026-06-13T01:28:36.000Z","manualStatus":"functional","override":null,"translationVersion":"v0.1","translationUpdatedAt":"2026-12-05"},
  'stranded-alien-dawn': {"name":"Stranded: Alien Dawn","appId":"1324130","supportedVersion":"V 1.23.250612","verifiedBuildId":"18840735","currentBuildId":"18840735","lastSteamUpdate":"2025-08-27T12:59:27.000Z","manualStatus":"functional","override":null,"translationVersion":"v0.1","translationUpdatedAt":"2026-11-28"},
  reshine: {"name":"Reshine","appId":"4253570","supportedVersion":"B 26976401","verifiedBuildId":"26976401","currentBuildId":"26976401","lastSteamUpdate":"2026-11-27T15:16:06.000Z","manualStatus":"functional","override":null,"translationVersion":"v0.1","translationUpdatedAt":"2026-11-28"},
  'cooking-simulator-2': {"name":"Cooking Simulator 2: Better Together","appId":"2455360","supportedVersion":"v1.23.1f72f80","verifiedBuildId":null,"currentBuildId":null,"lastSteamUpdate":null,"manualStatus":"functional","override":null,"translationVersion":"v1.0","translationUpdatedAt":"2026-11-16"},
  inzoi: {"name":"inZOI","appId":"2456740","supportedVersion":"0.10.4","verifiedBuildId":"25336085","currentBuildId":"25336085","lastSteamUpdate":"2026-09-16T06:00:09.000Z","manualStatus":"functional","override":null,"translationVersion":"v1.0","translationUpdatedAt":"2026-10-04"},
  'scrap-mechanic': { name: 'Scrap Mechanic', appId: '387990', supportedVersion: 'v1.0.5', verifiedBuildId: '25229539', currentBuildId: '25229539', lastSteamUpdate: '2026-09-10T13:56:43.000Z', manualStatus: 'functional', override: null },
  "no-mans-sky": {"name":"No Man's Sky","appId":"275850","supportedVersion":"COSMOS (7.0)","verifiedBuildId":"25233815","currentBuildId":"25233815","lastSteamUpdate":"2026-09-10T15:03:20.000Z","manualStatus":"functional","override":null},
  "ready-or-not": {"name":"Ready or Not","appId":"1144200","supportedVersion":"v1.5.2","verifiedBuildId":"24942528","currentBuildId":"24942528","lastSteamUpdate":"2026-09-03T18:59:56.000Z","manualStatus":"functional","override":null},
  "astroneer": {"name":"Astroneer","appId":"361420","supportedVersion":"v1.43.2","verifiedBuildId":"24409322","currentBuildId":"24409322","lastSteamUpdate":"2026-08-12T16:54:54.000Z","manualStatus":"functional","override":null},
  "shapez-2": {"name":"Shapez-2","appId":"2162800","supportedVersion":"v1.2.0-rc3","verifiedBuildId":"24668948","currentBuildId":"24668948","lastSteamUpdate":"2026-08-13T12:24:59Z","manualStatus":"functional","override":null},
  "prince-of-persia-the-lost-crown": {"name":"Prince of Persia The Lost Crown","appId":"2751000","supportedVersion":"v1.4.3","verifiedBuildId":"17528300","currentBuildId":"17528300","lastSteamUpdate":"2025-03-10T09:25:29Z","manualStatus":"functional","override":null},
  'arms-of-god': { name: 'Arms of God', appId: '3100310', supportedVersion: 'v0.618', verifiedBuildId: '25392212', currentBuildId: '25392212', lastSteamUpdate: '2026-09-19T21:58:40.000Z', manualStatus: 'functional', override: null },
  'kingdom-rush-vengeance': { name: 'Kingdom Rush Vengeance', appId: '1367550', supportedVersion: 'v1.16.4.0', verifiedBuildId: '22944017', currentBuildId: '22944017', lastSteamUpdate: '2026-04-24T16:09:16Z', manualStatus: 'functional', override: null },
  'sleeping-dogs': { name: 'Sleeping Dogs', appId: '307690', supportedVersion: 'v1.0', verifiedBuildId: '979344', currentBuildId: '979344', lastSteamUpdate: '2016-03-31T09:22:31Z', manualStatus: 'functional', override: null },
  'vacation-cafe-simulator': { name: 'Vacation Cafe Simulator', appId: '3196440', supportedVersion: '1.0.6', verifiedBuildId: '25235598', currentBuildId: '25235598', lastSteamUpdate: '2026-08-27T15:53:42Z', manualStatus: 'functional', override: null },
  bombanana: { name: 'BOMBANANA', appId: '4656000', supportedVersion: 'v1.0.2', verifiedBuildId: '25239138', currentBuildId: '25239138', lastSteamUpdate: '2026-09-01T22:50:36Z', manualStatus: 'functional', override: null },
  'breathedge-2': { name: 'Breathedge 2', appId: '2412960', supportedVersion: 'v0.8.9', verifiedBuildId: '25259567', currentBuildId: '25259567', lastSteamUpdate: '2026-09-13T08:39:54.000Z', manualStatus: 'functional', override: null },
  'parcel-simulator': { name: 'Parcel Simulator', appId: '2424010', supportedVersion: 'v2.0.1.4', translationVersion: 'v0.2', translationUpdatedAt: '2026-10-01', verifiedBuildId: '25586459', currentBuildId: '25586459', lastSteamUpdate: '2026-09-29T08:15:58.000Z', manualStatus: 'functional', override: null },
  'the-spell-brigade': { name: 'The Spell Brigade', appId: '2904000', supportedVersion: 'v1.1.2.19558', verifiedBuildId: '25101567', currentBuildId: '25183855', lastSteamUpdate: '2026-09-08T13:08:32.000Z', manualStatus: 'functional', override: null },
  warhounds: { name: 'Warhounds', appId: '3929470', supportedVersion: 'v1.0.1', verifiedBuildId: '24907599', currentBuildId: '24907599', lastSteamUpdate: '2026-08-24T15:26:01Z', manualStatus: 'functional', override: null },
  'powerwash-simulator-2': { name: 'PowerWash Simulator 2', appId: '2968420', supportedVersion: 'v1.3.1', translationVersion: 'v0.2', translationUpdatedAt: '2026-11-17', verifiedBuildId: '23737596', currentBuildId: '24530219', lastSteamUpdate: '2026-09-24T13:54:10.000Z', manualStatus: 'functional', override: null },
  'hearth-and-hamlet': { name: 'Hearth and Hamlet', appId: '4315040', supportedVersion: 'v1.0.07', verifiedBuildId: '25141547', currentBuildId: '25141547', lastSteamUpdate: '2026-08-29T03:54:15Z', manualStatus: 'functional', override: null },
  kynseed: { name: 'Kynseed', appId: '758870', supportedVersion: 'v1.3', verifiedBuildId: '24006355', currentBuildId: '24006355', lastSteamUpdate: '2026-07-01T17:15:53Z', manualStatus: 'functional', override: null },
  'alchemy-factory': { name: 'Alchemy Factory', appId: '3669570', supportedVersion: 'v1.0.4950', verifiedBuildId: '25267026', currentBuildId: '25267026', lastSteamUpdate: '2026-09-08T16:28:10.000Z', manualStatus: 'functional', override: null },
  'e-shop-tycoon': {"name":"E-Shop Tycoon","appId":"4249850","supportedVersion":"Patch #7","verifiedBuildId":"25658096","currentBuildId":"25658096","lastSteamUpdate":"2026-10-01T16:57:15.000Z","manualStatus":"functional","override":null,"translationVersion":"0.3","translationUpdatedAt":"2026-10-03"},
  'yet-another-zombie-survivors': { name: 'Yet Another Zombie Survivors', appId: '2163330', supportedVersion: 'v1.0.1', verifiedBuildId: '25248478', currentBuildId: '25248478', lastSteamUpdate: '2026-09-09T15:11:02.000Z', manualStatus: 'functional', override: null },
  cloverpit: { name: 'CloverPit', appId: '3314790', supportedVersion: 'v1.4.11', verifiedBuildId: '22785177', currentBuildId: '22785177', lastSteamUpdate: '2026-04-14T17:27:54Z', manualStatus: 'functional', override: null },
  timberborn: { name: 'Timberborn', appId: '1062090', supportedVersion: 'v1.1.2.4-52e959e-SW', verifiedBuildId: null, currentBuildId: '25096761', lastSteamUpdate: '2026-09-03T11:49:11.000Z', manualStatus: 'functional', override: null },
  restory: { name: 'ReStory: Chill Electronics Repairs', appId: '3812600', supportedVersion: '1.0.015R', verifiedBuildId: '24863916', currentBuildId: '24885009', lastSteamUpdate: '2026-08-22T23:14:40Z', manualStatus: 'functional', override: null },
  'leafy-corner': { name: 'Leafy Corner', appId: '3558600', supportedVersion: 'v1.0.3(ws)', verifiedBuildId: '24512633', currentBuildId: '24512633', lastSteamUpdate: '2026-08-02T09:48:46Z', manualStatus: 'functional', override: null },
  'bookshop-simulator': { name: 'Bookshop Simulator', appId: '3467040', supportedVersion: 'v1.0.1233', verifiedBuildId: '24319622', currentBuildId: '24788751', lastSteamUpdate: '2026-08-18T03:26:43Z', manualStatus: 'functional', override: null },
  wanderburg: { name: 'Wanderburg', appId: '3624140', supportedVersion: '0.9.11', verifiedBuildId: '25275561', currentBuildId: '25275561', lastSteamUpdate: '2026-09-12T20:59:49Z', manualStatus: 'functional', override: null },
  'tcg-card-shop-simulator': { name: 'TCG Card Shop Simulator', appId: '3070070', supportedVersion: 'v1.02', verifiedBuildId: '25381942', currentBuildId: '25381942', lastSteamUpdate: '2026-09-18T02:46:08Z', manualStatus: 'functional', override: null },
  'kingdoms-and-castles': { name: 'Kingdoms and Castles', appId: '569480', supportedVersion: '123r6s', verifiedBuildId: '18567986', currentBuildId: '18567986', lastSteamUpdate: '2025-05-22T15:18:07.000Z', manualStatus: 'functional', override: null },
  'factory-planner': { name: 'Factory Planner', appId: '3679930', supportedVersion: 'EA v1.0.11', verifiedBuildId: '22069907', currentBuildId: '22069907', lastSteamUpdate: '2026-02-24T08:42:18Z', manualStatus: 'functional', override: null },
  'streamer-life-simulator-2': { name: 'Streamer Life Simulator 2', appId: '2890830', supportedVersion: 'Aktuální verze', verifiedBuildId: '21799183', currentBuildId: '21799183', lastSteamUpdate: '2026-02-05T14:00:15Z', manualStatus: 'functional', override: null },
  'the-universim': { name: 'The Universim', appId: '352720', supportedVersion: 'v1.0.02.48225', verifiedBuildId: '16850856', currentBuildId: '16850856', lastSteamUpdate: '2024-12-25T21:57:54Z', manualStatus: 'functional', override: null },
  'youtubers-life-2': { name: 'Youtubers Life 2', appId: '1493760', supportedVersion: 'v1.4.0', verifiedBuildId: '20266715', currentBuildId: '20266715', lastSteamUpdate: '2025-10-06T08:19:20Z', manualStatus: 'functional', override: null },
  catmailco: { name: 'CatMailCo', appId: '4380490', supportedVersion: 'Patch #7', translationVersion: '0.3', translationUpdatedAt: '2026-10-02', verifiedBuildId: '25651540', currentBuildId: '25651540', lastSteamUpdate: '2026-10-01T13:31:24.000Z', manualStatus: 'functional', override: null }
});

let activeGameStatuses = fallbackGameStatuses;
let activeGameStatusOverrides = {};
let gameStatusesReady = false;
const downloadButtonDefaults = new WeakMap();

const normalizeComparableValue = value => {
  if (value === null || value === undefined) return null;
  const normalized = String(value).trim();
  return normalized || null;
};

const isBuildAwaitingVerification = (currentBuildId, verifiedBuildId, verifiedBuildSource) => {
  if (!currentBuildId) return false;
  if (!verifiedBuildId) return true;
  if (verifiedBuildSource !== 'database') return currentBuildId !== verifiedBuildId;
  const currentDigits = currentBuildId.replace(/^0+(?=\d)/, '');
  const verifiedDigits = verifiedBuildId.replace(/^0+(?=\d)/, '');
  return currentDigits.length > verifiedDigits.length
    || (currentDigits.length === verifiedDigits.length && currentDigits > verifiedDigits);
};

const normalizeGameStatusOverride = row => {
  if (!row || !gameStatusDefinitions[row.status]) return null;
  return {
    status: row.status,
    verifiedBuildId: normalizeComparableValue(row.verified_build ?? row.verifiedBuildId),
    verifiedVersion: normalizeComparableValue(row.verified_version ?? row.verifiedVersion),
    updatedAt: row.updated_at ?? row.updatedAt ?? null
  };
};

const resolveGameDisplayStatus = game => {
  const statusOverride = normalizeGameStatusOverride(game?.statusOverride);
  if (statusOverride) {
    if (statusOverride.status === 'pending') return gameStatusDefinitions.pending;
    if (statusOverride.status === 'broken') return gameStatusDefinitions.broken;

    const currentBuildId = normalizeComparableValue(game?.currentBuildId);
    const verifiedBuildId = game?.verifiedBuildSource === 'database'
      ? normalizeComparableValue(game.verifiedBuildId)
      : statusOverride.verifiedBuildId;
    if (isBuildAwaitingVerification(currentBuildId, verifiedBuildId, game?.verifiedBuildSource)) {
      return gameStatusDefinitions.pending;
    }

    const currentVersion = normalizeComparableValue(game?.currentVersion ?? game?.latestVersion);
    if (!currentBuildId && currentVersion && statusOverride.verifiedVersion && currentVersion !== statusOverride.verifiedVersion) {
      return gameStatusDefinitions.pending;
    }

    return gameStatusDefinitions.functional;
  }

  if (game?.override && gameStatusDefinitions[game.override]) return gameStatusDefinitions[game.override];
  if (game?.manualStatus === 'broken') return gameStatusDefinitions.broken;

  const verifiedBuildId = normalizeComparableValue(game?.verifiedBuildId);
  const currentBuildId = normalizeComparableValue(game?.currentBuildId);
  if (isBuildAwaitingVerification(currentBuildId, verifiedBuildId, game?.verifiedBuildSource)) {
    return gameStatusDefinitions.pending;
  }

  return gameStatusDefinitions[game?.manualStatus] || game?.displayStatus || gameStatusDefinitions.functional;
};

const updateDownloadAvailability = (button, status, ready = true) => {
  if (!button) return;
  if (!downloadButtonDefaults.has(button)) {
    downloadButtonDefaults.set(button, {
      href: button.getAttribute('href'),
      html: button.innerHTML,
      ariaLabel: button.getAttribute('aria-label'),
      tabIndex: button.getAttribute('tabindex'),
      title: button.getAttribute('title')
    });
  }

  const defaults = downloadButtonDefaults.get(button);
  const enabled = ready && status?.key === 'functional';
  button.dataset.downloadState = ready ? (status?.key || 'unknown') : 'loading';
  button.classList.toggle('download-disabled', !enabled);

  if (enabled) {
    if (defaults.href === null) button.removeAttribute('href');
    else button.setAttribute('href', defaults.href);
    button.innerHTML = defaults.html;
    if (defaults.ariaLabel === null) button.removeAttribute('aria-label');
    else button.setAttribute('aria-label', defaults.ariaLabel);
    if (defaults.tabIndex === null) button.removeAttribute('tabindex');
    else button.setAttribute('tabindex', defaults.tabIndex);
    if (defaults.title === null) button.removeAttribute('title');
    else button.setAttribute('title', defaults.title);
    button.removeAttribute('aria-disabled');
    return;
  }

  const statusLabel = status?.label || 'stav se ověřuje';
  const pausedLabel = ready ? 'Stahování dočasně pozastaveno' : 'Ověřuji dostupnost…';
  button.removeAttribute('href');
  button.textContent = pausedLabel;
  button.setAttribute('aria-disabled', 'true');
  button.setAttribute('tabindex', '-1');
  button.setAttribute('aria-label', `${pausedLabel}. Stav překladu: ${statusLabel}.`);
  button.title = `Stav překladu: ${statusLabel}`;
};

const applyGameStatuses = games => {
  if (games) activeGameStatuses = games;
  document.querySelectorAll('[data-game-status]').forEach(node => {
    const game = games?.[node.dataset.gameStatus];
    if (!game) return;
    const status = resolveGameDisplayStatus(game);
    node.dataset.statusState = status.key;
    node.dataset.statusColor = status.color;
    node.setAttribute('aria-label', `Stav překladu: ${status.label}`);
    const label = node.querySelector('[data-game-status-label]');
    if (label) label.textContent = status.label;
  });
  document.querySelectorAll('[data-download]').forEach(button => {
    const slug = button.dataset.game?.trim() || document.body.dataset.game?.trim();
    const game = games?.[slug];
    updateDownloadAvailability(button, game ? resolveGameDisplayStatus(game) : null, gameStatusesReady && Boolean(game));
  });
  applyGameVersionContent(games);
};

const formatGameVersionDate = value => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('cs-CZ', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date);
};

const updateGameVersionDate = (time, game) => {
  const formatted = formatGameVersionDate(game?.translationUpdatedAt);
  if (!time || !formatted) return;
  time.dateTime = game.translationUpdatedAt;
  time.textContent = formatted;
};

const applyGameVersionContent = games => {
  if (!games) return;

  document.querySelectorAll('[data-game-status]').forEach(statusNode => {
    const game = games[statusNode.dataset.gameStatus];
    if (!game) return;
    const translationCard = statusNode.closest('.translation-card');
    const latestCard = statusNode.closest('.latest-game-card');
    updateGameVersionDate(translationCard?.querySelector('.game-version time'), game);
    updateGameVersionDate(latestCard?.querySelector('time'), game);
    const latestSummary = latestCard?.querySelector('.latest-game-body > p');
    if (latestSummary && game.translationVersion && /\bverze\s+[^·]+/i.test(latestSummary.textContent)) {
      latestSummary.textContent = latestSummary.textContent
        .replace(/(\bverze\s+)[^·]+/i, `$1${game.translationVersion} `)
        .replace(/(\bhra\s+)[^·]+/i, `$1${game.supportedVersion || '—'}`)
        .trim();
    }
  });

  if (!document.body || typeof document.querySelector !== 'function') return;
  const detailSlug = document.body.dataset.game?.trim();
  const game = detailSlug ? games[detailSlug] : null;
  if (!game) return;

  const translationVersion = normalizeComparableValue(game.translationVersion);
  const supportedVersion = normalizeComparableValue(game.supportedVersion);
  if (translationVersion) {
    const heroVersion = document.querySelector('.detail-title .version-box > strong');
    const downloadVersion = document.querySelector('#stazeni > h2');
    if (heroVersion) heroVersion.textContent = `Verze ${translationVersion}`;
    if (downloadVersion) downloadVersion.textContent = `Verze ${translationVersion}`;
  }

  const heroSummary = document.querySelector('.detail-title .version-box > small');
  if (heroSummary && supportedVersion) {
    const parts = heroSummary.textContent.split('·').map(part => part.trim());
    heroSummary.textContent = [game.name || parts[0], supportedVersion, ...parts.slice(2)].filter(Boolean).join(' · ');
  }

  const downloadCard = document.querySelector('#stazeni');
  if (!downloadCard) return;
  downloadCard.querySelectorAll('dl > div').forEach(row => {
    const label = row.querySelector('dt')?.textContent.trim();
    const value = row.querySelector('dd');
    if (label === 'Hra' && value && supportedVersion) value.textContent = `${game.name || detailSlug} · ${supportedVersion}`;
    if (label === 'Aktualizováno') updateGameVersionDate(value?.querySelector('time'), game);
  });
  downloadCard.querySelectorAll(':scope > small').forEach(node => {
    if (translationVersion && node.textContent.trim().startsWith('Verze překladu')) {
      node.textContent = `Verze překladu ${translationVersion}`;
    }
    if (supportedVersion && node.textContent.trim().startsWith('Aktuálně podporovaná verze hry:')) {
      node.textContent = `Aktuálně podporovaná verze hry: ${supportedVersion}`;
    }
  });
};

const loadGameStatuses = async ({ forceSteamRefresh = false, gameSlug: requestedGameSlug = '' } = {}) => {
  const apiEndpoint = settings.gameStatusEndpoint || '/api/game-status';

  if (forceSteamRefresh) {
    if (window.location.protocol === 'file:') {
      throw new Error('Ruční kontrola funguje pouze na nasazeném webu přes Netlify.');
    }
    if (!requestedGameSlug) {
      throw new Error('Pro ruční kontrolu nebyla vybrána žádná hra.');
    }

    let response;
    try {
      response = await fetch(apiEndpoint, {
        method: 'POST',
        cache: 'no-store',
        credentials: 'same-origin',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ gameSlug: requestedGameSlug })
      });
    } catch {
      throw new Error('Server ruční kontroly není dostupný. Zkontrolujte připojení a zkuste to znovu.');
    }

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(payload?.error || `Server ruční kontroly vrátil chybu HTTP ${response.status}.`);
    }
    if (payload?.refresh?.fresh !== true || payload.refresh.gameSlug !== requestedGameSlug) {
      throw new Error('Server nepotvrdil čerstvou kontrolu Steam buildu. Obnovte stránku a zkuste to znovu.');
    }
    if (!payload?.games?.[requestedGameSlug]) {
      throw new Error('Steam kontrola nevrátila údaje pro tuto hru.');
    }

    window.NIO_GAME_STATUS_PROVIDER = payload.provider || {};
    return payload.games;
  }

  const endpoints = window.location.protocol === 'file:'
    ? []
    : [
        apiEndpoint,
        new URL('data/game-status.json', document.baseURI).href
      ];
  let lastError = null;

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, { cache: 'no-store', headers: { Accept: 'application/json' } });
      if (!response.ok) {
        lastError = new Error(`Game status request failed with status ${response.status}.`);
        continue;
      }
      const payload = await response.json();
      if (payload?.games) {
        window.NIO_GAME_STATUS_PROVIDER = payload.provider || {};
        return payload.games;
      }
      lastError = new Error('Game status response did not contain any games.');
    } catch (error) {
      lastError = error;
      // Keep the server-rendered safe status and try the static JSON fallback.
    }
  }

  window.NIO_GAME_STATUS_PROVIDER = { type: 'embedded-fallback', automatic: false, lastCheckedAt: '2026-08-30T00:00:00Z' };
  return fallbackGameStatuses;
};
const configured = settings.supabaseUrl?.startsWith('https://') && !settings.supabaseAnonKey?.startsWith('DOPLNTE_');
const db = configured && window.supabase ? window.supabase.createClient(settings.supabaseUrl, settings.supabaseAnonKey) : null;
window.NIO_SUPABASE_CLIENT = db;

const loadGameStatusOverrides = async () => {
  if (!db) return {};
  const { data, error } = await db
    .from('game_status_overrides')
    .select('game_slug,status,verified_build,verified_version,updated_at');
  if (error) {
    console.warn('Game status overrides are not available yet', error);
    return {};
  }

  return Object.fromEntries((data || [])
    .map(row => [row.game_slug, normalizeGameStatusOverride(row)])
    .filter(([, override]) => Boolean(override)));
};

const loadAdminGameConfig = async () => {
  if (!db) return {};
  const { data, error } = await db
    .from('game_versions')
    .select('game_slug,steam_app_id,verified_build_id,supported_game_version,name,translation_version,translation_updated_at');
  if (error) {
    console.warn('Admin game configuration is not available yet', error);
    return {};
  }
  return Object.fromEntries((data || []).map(row => [row.game_slug, row]));
};

const mergeAdminGameConfig = (games, adminConfig) => Object.fromEntries(
  Object.entries(games || {}).map(([slug, game]) => {
    const saved = adminConfig?.[slug];
    if (!saved) return [slug, game];
    // A locally released translation can be newer than its admin metadata.
    // Keep administrator-owned builds and status overrides authoritative.
    const useReleaseMetadata = Boolean(game.translationUpdatedAt
      && (!saved.translation_updated_at || saved.translation_updated_at < game.translationUpdatedAt));
    return [slug, {
      ...game,
      name: saved.name || game.name,
      translationVersion: normalizeComparableValue(saved.translation_version),
      appId: normalizeComparableValue(saved.steam_app_id) || game.appId,
      verifiedBuildId: normalizeComparableValue(saved.verified_build_id) || game.verifiedBuildId,
      verifiedBuildSource: normalizeComparableValue(saved.verified_build_id) ? 'database' : game.verifiedBuildSource,
      supportedVersion: normalizeComparableValue(saved.supported_game_version) || game.supportedVersion,
      translationUpdatedAt: saved.translation_updated_at || null,
      ...(useReleaseMetadata ? {
        translationVersion: game.translationVersion,
        supportedVersion: game.supportedVersion,
        translationUpdatedAt: game.translationUpdatedAt
      } : {})
    }];
  })
);

const mergeGameStatusOverrides = (games, overrides) => Object.fromEntries(
  Object.entries(games || {}).map(([slug, game]) => [slug, {
    ...game,
    statusOverride: overrides?.[slug] || null
  }])
);

const loadCombinedGameStatuses = async () => {
  const [games, overrides, adminConfig] = await Promise.all([loadGameStatuses(), loadGameStatusOverrides(), loadAdminGameConfig()]);
  activeGameStatusOverrides = overrides;
  activeGameStatuses = mergeGameStatusOverrides(mergeAdminGameConfig(games, adminConfig), overrides);
  gameStatusesReady = true;
  applyGameStatuses(activeGameStatuses);
  return activeGameStatuses;
};
window.NIO_REFRESH_GAME_STATUSES = () => {
  const refresh = loadCombinedGameStatuses();
  window.NIO_GAME_STATUSES_READY = refresh;
  return refresh;
};

applyGameStatuses(fallbackGameStatuses);
window.NIO_GAME_STATUSES_READY = loadCombinedGameStatuses();
const gameSlug = document.body.dataset.game?.trim() || '';
const authModal = document.querySelector('[data-auth-modal]');
const authForm = document.querySelector('[data-auth-form]');
const supportModal = supportUi?.modal;
const supportDialog = supportModal?.querySelector('.support-dialog');
let supportReturnFocus = null;
let authMode = 'login';
let currentUser = null;
let currentProfile = null;
let authUiRequest = 0;
let ownGameRating = { stars: null, reaction: null };
let gameRatingBusy = false;
let canManageGameStatuses = false;
let gameStatusSaveBusy = false;
let bugReportAlertTimer = null;
let bugReportAlertRequest = 0;
let replyNotificationTimer = null;
let replyNotificationRequest = 0;
let unreadReplyReportId = null;

const passwordResetRequestUi = (() => {
  if (!authModal || !authForm) return null;

  const passwordInput = authForm.querySelector('[data-auth-password]');
  const forgotButton = document.createElement('button');
  forgotButton.className = 'auth-forgot-link';
  forgotButton.type = 'button';
  forgotButton.dataset.authForgot = '';
  forgotButton.textContent = 'Zapomněli jste heslo?';
  passwordInput?.after(forgotButton);

  const form = document.createElement('form');
  form.className = 'auth-reset-request';
  form.dataset.authResetRequest = '';
  form.hidden = true;
  form.innerHTML = `
    <p class="auth-reset-copy">Zadejte e-mail použitý při registraci. Pokud k němu účet existuje, pošleme vám bezpečný odkaz pro nastavení nového hesla.</p>
    <label for="auth-reset-email">E-mail</label>
    <input id="auth-reset-email" data-auth-reset-email type="email" autocomplete="email" required placeholder="vas@email.cz">
    <button class="button button-primary" type="submit" data-auth-reset-submit>Odeslat odkaz</button>
    <button class="auth-reset-back" type="button" data-auth-reset-back>← Zpět na přihlášení</button>
    <p class="form-message" data-auth-reset-message role="status" aria-live="polite"></p>`;
  authForm.after(form);

  return {
    forgotButton,
    form,
    email: form.querySelector('[data-auth-reset-email]'),
    submit: form.querySelector('[data-auth-reset-submit]'),
    back: form.querySelector('[data-auth-reset-back]'),
    message: form.querySelector('[data-auth-reset-message]')
  };
})();

const replyNotificationLink = (() => {
  const bugLink = document.querySelector('.bug-nav-link');
  if (!bugLink) return null;
  const link = document.createElement('a');
  link.className = 'reply-notification-link';
  link.href = 'bug-reports.html';
  link.title = 'Odpovědi na vaše hlášení';
  link.setAttribute('aria-label', 'Odpovědi na vaše hlášení');
  link.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2"></rect>
      <path d="m4 7 8 6 8-6"></path>
    </svg>
    <span>Odpovědi na hlášení</span>`;
  bugLink.before(link);
  return link;
})();

async function refreshReplyNotification() {
  const requestId = ++replyNotificationRequest;
  unreadReplyReportId = null;
  if (replyNotificationTimer) {
    window.clearTimeout(replyNotificationTimer);
    replyNotificationTimer = null;
  }
  if (!replyNotificationLink) return;

  replyNotificationLink.classList.remove('has-reply-notification');
  replyNotificationLink.removeAttribute('data-report-id');
  replyNotificationLink.href = 'bug-reports.html';
  replyNotificationLink.title = 'Odpovědi na vaše hlášení';
  replyNotificationLink.setAttribute('aria-label', 'Odpovědi na vaše hlášení');
  if (!db || !currentUser) return;

  const checkedUserId = currentUser.id;
  const { data, error } = await db.rpc('get_unread_bug_report_reply');
  if (requestId !== replyNotificationRequest || currentUser?.id !== checkedUserId) return;

  const unread = Array.isArray(data) ? data[0] : data;
  const reportId = unread?.report_id;
  if (!error && reportId) {
    unreadReplyReportId = reportId;
    replyNotificationLink.classList.add('has-reply-notification');
    replyNotificationLink.dataset.reportId = reportId;
    replyNotificationLink.href = `bug-reports.html#bug-report-${encodeURIComponent(reportId)}`;
    replyNotificationLink.title = 'NioCZ odpověděl na vaše hlášení';
    replyNotificationLink.setAttribute('aria-label', 'Nová odpověď NioCZ na vaše hlášení');
  } else if (error) {
    console.warn('Unable to load reply notifications', error);
  }

  replyNotificationTimer = window.setTimeout(refreshReplyNotification, 60000);
}

replyNotificationLink?.addEventListener('click', async event => {
  if (!db || !currentUser || !unreadReplyReportId) return;
  event.preventDefault();
  const target = replyNotificationLink.href;
  const reportId = unreadReplyReportId;
  const { error } = await db.rpc('mark_bug_report_reply_read', {
    requested_report_id: reportId
  });
  if (error) console.warn('Unable to mark the reply notification as read', error);
  else {
    unreadReplyReportId = null;
    replyNotificationLink.classList.remove('has-reply-notification');
  }
  window.location.href = target;
});

async function refreshBugReportAlert() {
  const links = document.querySelectorAll('.bug-nav-link');
  const requestId = ++bugReportAlertRequest;

  if (bugReportAlertTimer) {
    window.clearTimeout(bugReportAlertTimer);
    bugReportAlertTimer = null;
  }

  links.forEach(link => {
    link.classList.remove('has-bug-report-alert');
    link.removeAttribute('data-open-report-count');
    link.setAttribute('aria-label', 'Nahlásit chybu');
    link.title = 'Nahlásit chybu';
  });

  if (!db || !currentUser || links.length === 0) return;

  const checkedUserId = currentUser.id;
  const { data: isAdmin, error: adminError } = await db.rpc('is_game_status_admin');
  if (requestId !== bugReportAlertRequest || currentUser?.id !== checkedUserId) return;
  if (adminError || isAdmin !== true) return;

  const { count, error } = await db
    .from('bug_reports')
    .select('id', { count: 'exact', head: true })
    .neq('status', 'Vyriešené');
  if (requestId !== bugReportAlertRequest || currentUser?.id !== checkedUserId) return;

  if (!error && Number(count) > 0) {
    const openCount = Number(count);
    const description = `Nevyřešená hlášení chyb: ${openCount}`;
    links.forEach(link => {
      link.classList.add('has-bug-report-alert');
      link.dataset.openReportCount = String(openCount);
      link.setAttribute('aria-label', `Nahlásit chybu – ${description}`);
      link.title = description;
    });
  } else if (error) {
    console.warn('Unable to load the bug report notification', error);
  }

  bugReportAlertTimer = window.setTimeout(refreshBugReportAlert, 60000);
}

window.NIO_REFRESH_BUG_REPORT_ALERT = refreshBugReportAlert;
document.addEventListener('nio:bug-reports-changed', refreshBugReportAlert);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && currentUser) {
    refreshBugReportAlert();
    refreshReplyNotification();
  }
});
let gameStatusRefreshBusy = false;

const setMessage = (node, message, error = false) => {
  if (!node) return;
  node.textContent = message;
  node.classList.toggle('error', error);
};
const setAuthView = view => {
  if (!authModal || !authForm || !passwordResetRequestUi) return;
  const resetting = view === 'reset-request';
  authForm.hidden = resetting;
  passwordResetRequestUi.form.hidden = !resetting;
  authModal.querySelector('.auth-tabs').hidden = resetting;
  authModal.querySelector('#auth-title').textContent = resetting ? 'Obnovení hesla' : (authMode === 'register' ? 'Registrace' : 'Přihlášení');
  if (!resetting) setMessage(passwordResetRequestUi.message, '');
  requestAnimationFrame(() => (resetting ? passwordResetRequestUi.email : authForm.querySelector('[data-auth-email]'))?.focus());
};
const openAuth = () => {
  if (!authModal) return;
  setAuthView('auth');
  authModal.hidden = false;
  document.body.classList.add('modal-open');
  setTimeout(() => document.querySelector('[data-auth-email]')?.focus(), 0);
};
const closeAuth = () => {
  if (!authModal) return;
  authModal.hidden = true;
  setAuthView('auth');
  document.body.classList.remove('modal-open');
};
const openSupport = event => {
  if (!supportModal) return;
  supportReturnFocus = event.currentTarget;
  supportModal.hidden = false;
  supportUi.openButton.setAttribute('aria-expanded', 'true');
  document.body.classList.add('modal-open');
  menu?.classList.remove('open');
  toggle?.setAttribute('aria-expanded', 'false');
  requestAnimationFrame(() => supportDialog?.focus());
};
const closeSupport = () => {
  if (!supportModal || supportModal.hidden) return;
  supportModal.hidden = true;
  supportUi.openButton.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('modal-open');
  supportReturnFocus?.focus();
  supportReturnFocus = null;
};

const createDetailCommunityUi = () => {
  const detailTitle = document.querySelector('.detail-title');
  const versionBox = detailTitle?.querySelector(':scope > .version-box');
  const downloadCard = document.querySelector('.detail-grid > .download-card');
  if (!gameSlug || !detailTitle || !versionBox || !downloadCard) return null;

  const heroSide = document.createElement('div');
  heroSide.className = 'detail-hero-side';
  versionBox.replaceWith(heroSide);

  const rating = document.createElement('section');
  rating.className = 'game-rating-card';
  rating.setAttribute('aria-label', 'Hodnocení překladu');
  rating.innerHTML = `
    <button class="translation-author-badge" type="button" data-translation-author aria-label="Zobrazit informace o překladu od autora Nio" aria-haspopup="dialog" aria-controls="translation-author-dialog" aria-expanded="false">
      <span class="translation-author-avatar" data-translation-author-avatar aria-hidden="true"><span data-translation-author-initial>N</span><img data-translation-author-image alt="" hidden></span>
      <span class="translation-author-copy"><small>Překlad vytvořil</small><strong data-translation-author-name>Nio</strong></span>
      <span class="translation-author-presence" data-author-presence="unknown" role="img" aria-label="Online stav autora není dostupný"></span>
    </button>
    <div class="game-rating-controls">
      <div class="rating-stars" role="group" aria-label="Hodnocení od 1 do 5 hvězdiček">
        ${[1, 2, 3, 4, 5].map(value => `<button type="button" data-rating-control data-rating-star="${value}" aria-label="${value} z 5 hvězdiček" aria-pressed="false">★</button>`).join('')}
      </div>
      <span class="rating-score"><strong data-rating-average>—</strong>/5 · <span data-rating-count>0</span></span>
      <div class="rating-reactions" role="group" aria-label="Líbí nebo nelíbí se mi překlad">
        <button type="button" data-rating-control data-rating-reaction="1" aria-label="Líbí se mi" aria-pressed="false"><span aria-hidden="true">👍</span> <span data-like-count>0</span></button>
        <button type="button" data-rating-control data-rating-reaction="-1" aria-label="Nelíbí se mi" aria-pressed="false"><span aria-hidden="true">👎</span> <span data-dislike-count>0</span></button>
      </div>
    </div>
    <p class="rating-message" data-rating-message role="status">Načítám hodnocení…</p>`;
  heroSide.append(rating);

  const authorBadge = rating.querySelector('[data-translation-author]');
  const updatedLabel = [...downloadCard.querySelectorAll('dt')]
    .find(node => node.textContent.trim().toLocaleLowerCase('cs-CZ') === 'aktualizováno');
  const updatedSource = updatedLabel?.closest('div')?.querySelector('time');
  const authorModal = document.createElement('div');
  authorModal.className = 'translation-author-modal';
  authorModal.hidden = true;
  authorModal.innerHTML = `
    <div class="translation-author-backdrop" data-translation-author-close></div>
    <section class="translation-author-dialog" id="translation-author-dialog" role="dialog" aria-modal="true" aria-labelledby="translation-author-title" aria-describedby="translation-author-description" tabindex="-1">
      <button class="translation-author-close" type="button" data-translation-author-close aria-label="Zavřít informace o překladu">×</button>
      <p class="eyebrow">NioCZ LOC</p>
      <h2 id="translation-author-title">Informace o překladu</h2>
      <div class="translation-author-profile">
        <span class="translation-author-modal-avatar" data-translation-author-avatar aria-hidden="true"><span data-translation-author-initial>N</span><img data-translation-author-image alt="" hidden></span>
        <span class="translation-author-identity">
          <span class="translation-author-name-row"><strong data-translation-author-name>Nio</strong><span class="translation-author-role">AUTOR</span></span>
          <span class="translation-author-modal-presence"><i data-author-presence="unknown" aria-hidden="true"></i><span data-author-presence-label>Stav není dostupný</span></span>
        </span>
      </div>
      <p class="translation-author-description" id="translation-author-description">Tento český překlad vytvořil <strong data-translation-author-description-name>Nio</strong>.</p>
      <p class="translation-author-updated"><span>Aktualizováno</span><time data-translation-author-updated>Neuvedeno</time></p>
      <button class="button translation-author-dismiss" type="button" data-translation-author-close>Zavřít</button>
    </section>`;
  document.body.append(authorModal);

  const authorDialog = authorModal.querySelector('.translation-author-dialog');
  const modalUpdated = authorModal.querySelector('[data-translation-author-updated]');
  if (updatedSource) {
    modalUpdated.textContent = updatedSource.textContent.trim();
    if (updatedSource.dateTime) modalUpdated.dateTime = updatedSource.dateTime;
  }
  let authorReturnFocus = null;
  const setAuthorModalOpen = open => {
    if (open) {
      authorReturnFocus = document.activeElement === authorBadge ? authorBadge : null;
      authorModal.hidden = false;
      authorBadge.setAttribute('aria-expanded', 'true');
      document.body.classList.add('modal-open');
      requestAnimationFrame(() => authorModal.querySelector('.translation-author-close')?.focus());
      return;
    }
    if (authorModal.hidden) return;
    authorModal.hidden = true;
    authorBadge.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('modal-open');
    authorReturnFocus?.focus();
    authorReturnFocus = null;
  };
  authorBadge.addEventListener('click', () => setAuthorModalOpen(true));
  authorModal.querySelectorAll('[data-translation-author-close]').forEach(control => {
    control.addEventListener('click', () => setAuthorModalOpen(false));
  });
  authorModal.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setAuthorModalOpen(false);
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...authorDialog.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const statusControl = document.createElement('div');
  statusControl.className = 'version-status-control';
  statusControl.dataset.statusState = 'pending';
  statusControl.innerHTML = `
    <span class="version-chip" data-version-trigger-version>—</span>
    <button class="version-status-toggle" type="button" aria-expanded="false" aria-controls="version-status-panel">
      <i aria-hidden="true"></i>
      <span data-version-trigger-label>Načítám…</span>
      <span class="version-toggle-chevron" aria-hidden="true">⌄</span>
    </button>`;

  const statusPanel = document.createElement('section');
  statusPanel.className = 'version-status-panel';
  statusPanel.id = 'version-status-panel';
  statusPanel.hidden = true;
  statusPanel.dataset.statusState = 'pending';
  statusPanel.setAttribute('aria-labelledby', 'version-status-title');
  statusPanel.innerHTML = `
    <div class="version-status-heading">
      <h2 id="version-status-title">Stav verze</h2>
      <div class="version-status-heading-actions">
        <button class="version-status-refresh" type="button" data-version-refresh aria-label="Ručně zkontrolovat aktuální Steam build" title="Zkontrolovat aktuální Steam build">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 7v5h-5"></path>
            <path d="M4 17v-5h5"></path>
            <path d="M6.1 8.5A7 7 0 0 1 18.8 7L20 9"></path>
            <path d="M17.9 15.5A7 7 0 0 1 5.2 17L4 15"></path>
          </svg>
        </button>
        <span class="status version-panel-status"><i></i><span data-version-status-label>Načítám stav…</span></span>
      </div>
    </div>
    <dl>
      <div><dt>Steam App ID</dt><dd data-steam-app-id>—</dd></div>
      <div><dt>Current Version</dt><dd data-current-version>—</dd></div>
      <div><dt>Current Build</dt><dd data-current-build>—</dd></div>
      <div><dt>Latest Build</dt><dd data-latest-build>—</dd></div>
      <div><dt>Last Steam Update</dt><dd data-last-steam-update>—</dd></div>
    </dl>
    <p class="version-status-summary" data-version-status-summary role="status" aria-live="polite">Načítám údaje o kompatibilitě…</p>
    <a class="steamdb-link" data-steamdb-link href="https://steamdb.info/" target="_blank" rel="noopener noreferrer">Zobrazit na SteamDB <span aria-hidden="true">↗</span></a>`;

  const adminStatusEditor = document.createElement('div');
  adminStatusEditor.className = 'game-status-admin-editor';
  adminStatusEditor.dataset.gameStatusAdmin = '';
  adminStatusEditor.hidden = true;
  adminStatusEditor.innerHTML = `
    <button class="game-status-admin-toggle" type="button" aria-expanded="false" aria-controls="game-status-admin-menu" aria-label="Změnit stav překladu" title="Změnit stav překladu">
      <span aria-hidden="true">⌄</span>
    </button>
    <div class="game-status-admin-menu" id="game-status-admin-menu" role="menu" aria-label="Změnit stav překladu" hidden>
      <strong>Změnit stav</strong>
      ${Object.values(gameStatusDefinitions).map(status => `
        <button type="button" role="menuitemradio" aria-checked="false" data-admin-game-status="${status.key}">
          <i data-status-color="${status.color}" aria-hidden="true"></i>
          <span>${status.label}</span>
        </button>`).join('')}
      <p class="game-status-admin-message" data-admin-game-status-message role="status"></p>
    </div>`;
  statusControl.append(adminStatusEditor);
  statusControl.append(statusPanel);
  heroSide.append(statusControl);

  const statusToggle = statusControl.querySelector('.version-status-toggle');
  const refreshButton = statusPanel.querySelector('[data-version-refresh]');
  const adminStatusToggle = adminStatusEditor.querySelector('.game-status-admin-toggle');
  const adminStatusMenu = adminStatusEditor.querySelector('.game-status-admin-menu');
  const setStatusPanelOpen = open => {
    statusPanel.hidden = !open;
    statusToggle.setAttribute('aria-expanded', String(open));
  };
  const setAdminStatusMenuOpen = open => {
    adminStatusMenu.hidden = !open;
    adminStatusToggle.setAttribute('aria-expanded', String(open));
  };
  statusToggle.addEventListener('click', () => setStatusPanelOpen(statusPanel.hidden));
  refreshButton.addEventListener('click', refreshCurrentGameStatus);
  adminStatusToggle.addEventListener('click', () => setAdminStatusMenuOpen(adminStatusMenu.hidden));
  adminStatusMenu.querySelectorAll('[data-admin-game-status]').forEach(button => {
    button.addEventListener('click', () => saveGameStatusOverride(button.dataset.adminGameStatus));
  });
  document.addEventListener('click', event => {
    if (!statusPanel.hidden && !statusControl.contains(event.target)) setStatusPanelOpen(false);
    if (!adminStatusMenu.hidden && !adminStatusEditor.contains(event.target)) setAdminStatusMenuOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!adminStatusMenu.hidden) {
      setAdminStatusMenuOpen(false);
      adminStatusToggle.focus();
    } else if (!statusPanel.hidden) {
      setStatusPanelOpen(false);
      statusToggle.focus();
    }
  });

  const downloadButton = downloadCard.querySelector('[data-download]');
  if (downloadButton) {
    const actions = document.createElement('div');
    actions.className = 'download-actions';
    const reportLink = document.createElement('a');
    reportLink.className = 'report-game-button';
    reportLink.href = `bug-reports.html?game=${encodeURIComponent(gameSlug)}`;
    reportLink.setAttribute('aria-label', 'Nahlásit chybu v překladu této hry');
    reportLink.title = 'Nahlásit chybu';
    reportLink.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4m0 1h10.5l-1.8 3 1.8 3H5"/></svg>';
    downloadButton.before(actions);
    actions.append(reportLink, downloadButton);
  }

  rating.querySelectorAll('[data-rating-star]').forEach(button => button.addEventListener('click', () => {
    saveGameRating({ stars: Number(button.dataset.ratingStar) });
  }));
  rating.querySelectorAll('[data-rating-reaction]').forEach(button => button.addEventListener('click', () => {
    const value = Number(button.dataset.ratingReaction);
    saveGameRating({ reaction: ownGameRating.reaction === value ? null : value });
  }));

  return {
    rating,
    authorBadge,
    authorModal,
    statusControl,
    statusPanel,
    refreshButton,
    adminStatusEditor,
    adminStatusMenu,
    setAdminStatusMenuOpen
  };
};

const formatStatusDate = value => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('cs-CZ', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
};

const updateVersionStatusPanel = game => {
  if (!detailCommunityUi?.statusPanel) return;
  const panel = detailCommunityUi.statusPanel;
  const resolvedGame = game || fallbackGameStatuses[gameSlug];
  if (!resolvedGame) return;

  const status = resolveGameDisplayStatus(resolvedGame);
  const statusOverride = normalizeGameStatusOverride(resolvedGame.statusOverride);
  const databaseVerifiedBuildId = resolvedGame.verifiedBuildSource === 'database'
    ? normalizeComparableValue(resolvedGame.verifiedBuildId)
    : null;
  const verifiedBuildId = databaseVerifiedBuildId
    || statusOverride?.verifiedBuildId
    || normalizeComparableValue(resolvedGame.verifiedBuildId);
  panel.dataset.statusState = status.key;
  detailCommunityUi.statusControl.dataset.statusState = status.key;
  panel.querySelector('[data-version-status-label]').textContent = status.label;
  detailCommunityUi.statusControl.querySelector('[data-version-trigger-label]').textContent = status.label;
  detailCommunityUi.statusControl.querySelector('[data-version-trigger-version]').textContent = resolvedGame.supportedVersion || 'Verze —';
  const steamAppId = panel.querySelector('[data-steam-app-id]');
  if (steamAppId) steamAppId.textContent = resolvedGame.appId || '—';
  panel.querySelector('[data-current-version]').textContent = resolvedGame.supportedVersion || '—';
  panel.querySelector('[data-current-build]').textContent = verifiedBuildId || '—';
  panel.querySelector('[data-latest-build]').textContent = resolvedGame.currentBuildId ? String(resolvedGame.currentBuildId) : '—';
  panel.querySelector('[data-last-steam-update]').textContent = formatStatusDate(resolvedGame.lastSteamUpdate);
  detailCommunityUi.adminStatusMenu.querySelectorAll('[data-admin-game-status]').forEach(button => {
    const selected = button.dataset.adminGameStatus === status.key;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-checked', String(selected));
  });

  const summary = status.key === 'pending'
    ? 'Byl zjištěn nový build. Kompatibilita překladu čeká na ověření.'
    : status.key === 'broken'
      ? 'Překlad vyžaduje aktualizaci pro aktuální verzi hry.'
      : resolvedGame.currentBuildId
        ? 'Verze hry je aktuální.'
        : 'Funkční · build zatím není evidován.';
  const summaryNode = panel.querySelector('[data-version-status-summary]');
  summaryNode.textContent = summary;
  summaryNode.dataset.refreshError = 'false';
  panel.querySelector('[data-steamdb-link]').href = resolvedGame.appId
    ? `https://steamdb.info/app/${encodeURIComponent(resolvedGame.appId)}/`
    : 'https://steamdb.info/';
};

const detailCommunityUi = createDetailCommunityUi();

const setGameStatusRefreshBusy = busy => {
  gameStatusRefreshBusy = busy;
  const refreshButton = detailCommunityUi?.refreshButton;
  if (!refreshButton) return;
  refreshButton.disabled = busy;
  refreshButton.setAttribute('aria-busy', String(busy));
  refreshButton.title = busy ? 'Kontroluji aktuální Steam build…' : 'Zkontrolovat aktuální Steam build';
};

const setGameStatusRefreshMessage = (message, error = false) => {
  const node = detailCommunityUi?.statusPanel.querySelector('[data-version-status-summary]');
  if (!node) return;
  node.textContent = message;
  node.dataset.refreshError = String(error);
};

async function refreshCurrentGameStatus() {
  if (!detailCommunityUi || !gameSlug || gameStatusRefreshBusy) return;

  setGameStatusRefreshBusy(true);
  setGameStatusRefreshMessage('Kontroluji aktuální Steam build…');
  try {
    await window.NIO_GAME_STATUSES_READY.catch(() => null);
    const [games, adminConfig] = await Promise.all([
      loadGameStatuses({ forceSteamRefresh: true, gameSlug }),
      loadAdminGameConfig()
    ]);
    activeGameStatuses = mergeGameStatusOverrides(
      mergeAdminGameConfig(games, adminConfig),
      activeGameStatusOverrides
    );
    applyGameStatuses(activeGameStatuses);
    updateVersionStatusPanel(activeGameStatuses[gameSlug]);
  } catch (error) {
    console.error('Unable to refresh the Steam build manually', error);
    setGameStatusRefreshMessage(error?.message || 'Ruční kontrolu se nepodařilo dokončit.', true);
  } finally {
    setGameStatusRefreshBusy(false);
  }
}

const setGameStatusAdminMessage = (message, error = false) => {
  const node = detailCommunityUi?.adminStatusMenu.querySelector('[data-admin-game-status-message]');
  if (!node) return;
  node.textContent = message;
  node.classList.toggle('error', error);
};

const setGameStatusAdminBusy = busy => {
  gameStatusSaveBusy = busy;
  detailCommunityUi?.adminStatusEditor.querySelectorAll('button').forEach(button => {
    button.disabled = busy;
  });
};

async function refreshGameStatusAdminPermission() {
  canManageGameStatuses = false;
  if (!detailCommunityUi?.adminStatusEditor) return;
  detailCommunityUi.adminStatusEditor.hidden = true;
  detailCommunityUi.setAdminStatusMenuOpen(false);
  setGameStatusAdminMessage('');
  if (!db || !currentUser || !gameSlug) return;

  const checkedUserId = currentUser.id;
  const { data, error } = await db.rpc('is_game_status_admin');
  if (currentUser?.id !== checkedUserId) return;
  if (error) {
    console.warn('Unable to verify game status administrator', error);
    return;
  }

  canManageGameStatuses = data === true;
  detailCommunityUi.adminStatusEditor.hidden = !canManageGameStatuses;
}

async function saveGameStatusOverride(statusKey) {
  if (!detailCommunityUi || gameStatusSaveBusy || !gameStatusDefinitions[statusKey]) return;
  if (!db || !currentUser || !canManageGameStatuses) {
    setGameStatusAdminMessage('Pro změnu stavu je nutné přihlášení správce.', true);
    return;
  }

  const game = activeGameStatuses[gameSlug] || fallbackGameStatuses[gameSlug];
  if (!game) return setGameStatusAdminMessage('Hru se nepodařilo najít.', true);

  setGameStatusAdminBusy(true);
  setGameStatusAdminMessage('Ukládám…');
  const { data, error } = await db.rpc('set_game_status_override', {
    requested_game_slug: gameSlug,
    requested_status: statusKey,
    requested_current_build: normalizeComparableValue(game.currentBuildId),
    requested_current_version: normalizeComparableValue(game.currentVersion ?? game.latestVersion ?? game.supportedVersion)
  });
  setGameStatusAdminBusy(false);

  if (error) {
    console.error('Unable to save game status override', error);
    setGameStatusAdminMessage('Stav se nepodařilo uložit. Zkontrolujte Supabase nastavení.', true);
    return;
  }

  const savedRow = Array.isArray(data) ? data[0] : data;
  const savedOverride = normalizeGameStatusOverride(savedRow || {
    status: statusKey,
    verified_build: statusKey === 'functional' ? game.currentBuildId : game.statusOverride?.verifiedBuildId,
    verified_version: statusKey === 'functional' ? (game.currentVersion ?? game.latestVersion ?? game.supportedVersion) : game.statusOverride?.verifiedVersion,
    updated_at: new Date().toISOString()
  });
  activeGameStatusOverrides = { ...activeGameStatusOverrides, [gameSlug]: savedOverride };
  activeGameStatuses = {
    ...activeGameStatuses,
    [gameSlug]: { ...game, statusOverride: savedOverride }
  };
  applyGameStatuses(activeGameStatuses);
  updateVersionStatusPanel(activeGameStatuses[gameSlug]);
  setGameStatusAdminMessage('Stav byl uložen.');
}

if (detailCommunityUi) {
  window.NIO_GAME_STATUSES_READY
    .then(games => updateVersionStatusPanel(games?.[gameSlug]))
    .catch(() => updateVersionStatusPanel(null));
}
supportUi?.openButton.addEventListener('click', openSupport);
supportModal?.querySelectorAll('[data-support-close]').forEach(button => button.addEventListener('click', closeSupport));
supportModal?.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const focusable = [...supportModal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && (document.activeElement === first || document.activeElement === supportDialog)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
const safeAvatarUrl = value => {
  if (!value) return '';
  try {
    const url = new URL(value, window.location.href);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
};
const getProfileName = (user, profile = null) => profile?.display_name?.trim()
  || user?.user_metadata?.display_name?.trim()
  || user?.email?.split('@')[0]
  || 'Hráč';
const getProfileInitial = name => Array.from(name.trim())[0]?.toLocaleUpperCase('cs-CZ') || 'N';
const setAvatar = (wrapper, image, initialNode, name, avatarUrl) => {
  if (!wrapper || !image || !initialNode) return;
  const validUrl = safeAvatarUrl(avatarUrl);
  initialNode.textContent = getProfileInitial(name);
  image.hidden = !validUrl;
  initialNode.hidden = Boolean(validUrl);
  if (validUrl) image.src = validUrl;
  else image.removeAttribute('src');
  image.onerror = () => {
    image.hidden = true;
    image.removeAttribute('src');
    initialNode.hidden = false;
  };
};
const setAccountMenuOpen = open => {
  if (!accountUi) return;
  accountUi.menu.hidden = !open;
  accountUi.trigger.setAttribute('aria-expanded', String(open));
};
const renderAccountUi = (user, profile = null) => {
  if (!accountUi) return;
  accountUi.authButton.hidden = Boolean(user);
  accountUi.account.hidden = !user;
  if (!user) {
    setAccountMenuOpen(false);
    return;
  }
  const name = getProfileName(user, profile);
  const avatarUrl = profile?.avatar_url;
  accountUi.account.querySelector('[data-account-name]').textContent = name;
  accountUi.account.querySelector('[data-account-email]').textContent = user.email || '';
  accountUi.trigger.setAttribute('aria-label', `Otevřít uživatelské menu pro ${name}`);
  setAvatar(
    accountUi.account.querySelector('[data-account-avatar]'),
    accountUi.account.querySelector('[data-account-avatar-image]'),
    accountUi.account.querySelector('[data-account-initial]'),
    name,
    avatarUrl
  );
  setAvatar(
    accountUi.account.querySelector('[data-account-menu-avatar]'),
    accountUi.account.querySelector('[data-account-menu-image]'),
    accountUi.account.querySelector('[data-account-menu-initial]'),
    name,
    avatarUrl
  );
};
const loadCurrentProfile = async user => {
  if (!db || !user) return null;
  const { data, error } = await db
    .from('profiles')
    .select('display_name,avatar_url,bio')
    .eq('id', user.id)
    .maybeSingle();
  if (error) console.warn('Profil zatím není dostupný. Spusťte profilovou SQL migraci.', error);
  return error ? null : data;
};

const setTranslationAuthorPresence = state => {
  if (!detailCommunityUi?.authorBadge) return;
  const normalized = state === 'online' || state === 'offline' ? state : 'unknown';
  const labels = {
    online: 'Autor je online',
    offline: 'Autor je offline',
    unknown: 'Online stav autora není dostupný'
  };
  document.querySelectorAll('[data-author-presence]').forEach(presence => {
    presence.dataset.authorPresence = normalized;
    if (presence.getAttribute('role') === 'img') presence.setAttribute('aria-label', labels[normalized]);
  });
  const modalLabel = detailCommunityUi.authorModal?.querySelector('[data-author-presence-label]');
  if (modalLabel) modalLabel.textContent = normalized === 'online' ? 'Online' : normalized === 'offline' ? 'Offline' : 'Stav není dostupný';
};

const renderTranslationAuthor = profile => {
  const badge = detailCommunityUi?.authorBadge;
  if (!badge) return;
  const name = profile?.display_name?.trim() || 'Nio';
  badge.setAttribute('aria-label', `Zobrazit informace o překladu od autora ${name}`);
  [badge, detailCommunityUi.authorModal].filter(Boolean).forEach(container => {
    container.querySelectorAll('[data-translation-author-name]').forEach(node => { node.textContent = name; });
    container.querySelectorAll('[data-translation-author-description-name]').forEach(node => { node.textContent = name; });
    container.querySelectorAll('[data-translation-author-avatar]').forEach(avatar => {
      setAvatar(
        avatar,
        avatar.querySelector('[data-translation-author-image]'),
        avatar.querySelector('[data-translation-author-initial]'),
        name,
        profile?.avatar_url
      );
    });
  });
};

const sitePresence = (() => {
  const channelName = 'site-presence';
  let channel = null;
  let channelStatus = 'CLOSED';
  let ownerUserId = null;
  let activeUserId = null;
  let activeAccessToken = null;
  let connectionVersion = 0;

  const readPresenceUsers = () => Object.values(channel?.presenceState?.() || {})
    .flatMap(presences => Array.isArray(presences) ? presences : []);

  const publishOwnerState = () => {
    if (!ownerUserId || channelStatus !== 'SUBSCRIBED') {
      setTranslationAuthorPresence(null);
      return;
    }

    const ownerIsOnline = readPresenceUsers().some(presence => (
      presence?.role === 'owner' && presence?.user_id === ownerUserId
    ));
    setTranslationAuthorPresence(ownerIsOnline ? 'online' : 'offline');
  };

  const connect = async session => {
    const version = ++connectionVersion;
    const previousChannel = channel;
    channel = null;
    channelStatus = 'CLOSED';
    publishOwnerState();

    if (previousChannel) await db.removeChannel(previousChannel);
    if (version !== connectionVersion) return;

    // Private Realtime channels must receive the current Auth JWT before joining.
    if (session?.access_token) await db.realtime.setAuth(session.access_token);
    else await db.realtime.setAuth();
    if (version !== connectionVersion) return;

    const nextChannel = db.channel(channelName, {
      config: { private: true, presence: { enabled: true } }
    });
    channel = nextChannel;

    nextChannel
      .on('presence', { event: 'sync' }, publishOwnerState)
      .on('presence', { event: 'join' }, publishOwnerState)
      .on('presence', { event: 'leave' }, publishOwnerState)
      .subscribe(async (status, error) => {
        if (version !== connectionVersion || channel !== nextChannel) return;
        channelStatus = status;

        if (status !== 'SUBSCRIBED') {
          publishOwnerState();
          if (error) console.warn('Site Presence channel is not available.', error);
          return;
        }

        // presenceState() is complete only after the channel is subscribed/synced.
        publishOwnerState();
        if (!session?.user?.id) return;

        const { data: isAdmin, error: adminError } = await db.rpc('is_game_status_admin');
        if (version !== connectionVersion || channel !== nextChannel) return;
        if (adminError) {
          console.warn('Unable to verify the Presence owner.', adminError);
          return;
        }
        if (isAdmin !== true) return;

        const trackStatus = await nextChannel.track({
          user_id: session.user.id,
          role: 'owner',
          online_at: new Date().toISOString()
        });
        if (trackStatus !== 'ok') console.warn('Unable to track the Presence owner.', trackStatus);
      });
  };

  return {
    setOwnerUserId(userId) {
      ownerUserId = userId || null;
      publishOwnerState();
    },
    async setSession(session) {
      const nextUserId = session?.user?.id || null;
      const nextAccessToken = session?.access_token || null;

      if (channel && nextUserId === activeUserId && nextAccessToken === activeAccessToken) return;

      if (channel && nextUserId && nextUserId === activeUserId) {
        activeAccessToken = nextAccessToken;
        await db.realtime.setAuth(nextAccessToken);
        return;
      }

      activeUserId = nextUserId;
      activeAccessToken = nextAccessToken;
      await connect(session);
    }
  };
})();

const loadTranslationAuthor = async () => {
  if (!detailCommunityUi?.authorBadge) return;
  renderTranslationAuthor(null);
  setTranslationAuthorPresence(null);
  if (!db) return;
  const { data, error } = await db
    .from('profiles')
    .select('id,display_name,avatar_url')
    .eq('is_author', true)
    .order('id', { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) {
    console.warn('Profil autora překladu není dostupný.', error);
    return;
  }
  renderTranslationAuthor(data);
  sitePresence.setOwnerUserId(data?.id);
};

loadTranslationAuthor();

document.querySelectorAll('[data-auth-open]').forEach(button => button.addEventListener('click', openAuth));
accountUi?.trigger.addEventListener('click', event => {
  event.stopPropagation();
  setAccountMenuOpen(accountUi.menu.hidden);
});
accountUi?.menu.addEventListener('click', event => event.stopPropagation());
accountUi?.menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  setAccountMenuOpen(false);
  menu?.classList.remove('open');
  toggle?.setAttribute('aria-expanded', 'false');
}));
accountUi?.account.querySelector('[data-account-signout]')?.addEventListener('click', async () => {
  if (!db) return;
  const button = accountUi.account.querySelector('[data-account-signout]');
  button.disabled = true;
  button.textContent = 'Odhlašuji…';
  const { error } = await db.auth.signOut();
  button.disabled = false;
  button.textContent = 'Odhlásit se';
  if (error) console.error('Odhlášení se nezdařilo', error);
});
document.addEventListener('nio:profile-updated', event => {
  if (!currentUser || event.detail?.userId !== currentUser.id) return;
  currentProfile = { ...(currentProfile || {}), ...(event.detail.profile || {}) };
  renderAccountUi(currentUser, currentProfile);
  loadComments();
});
document.addEventListener('click', event => {
  if (accountUi && !accountUi.account.contains(event.target)) setAccountMenuOpen(false);
});
document.querySelectorAll('[data-auth-close]').forEach(button => button.addEventListener('click', closeAuth));
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  closeAuth();
  closeSupport();
  setAccountMenuOpen(false);
});
document.querySelectorAll('[data-auth-tab]').forEach(tab => tab.addEventListener('click', () => {
  authMode = tab.dataset.authTab;
  document.querySelectorAll('[data-auth-tab]').forEach(item => item.classList.toggle('active', item === tab));
  const registering = authMode === 'register';
  document.querySelector('[data-auth-name]').hidden = !registering;
  document.querySelector('[data-name-label]').hidden = !registering;
  document.querySelector('[data-auth-name]').required = registering;
  document.querySelector('[data-auth-submit]').textContent = registering ? 'Vytvořit účet' : 'Přihlásit se';
  document.querySelector('#auth-title').textContent = registering ? 'Registrace' : 'Přihlášení';
  passwordResetRequestUi?.forgotButton.toggleAttribute('hidden', registering);
  setMessage(document.querySelector('[data-auth-message]'), '');
}));
passwordResetRequestUi?.forgotButton.addEventListener('click', () => {
  passwordResetRequestUi.email.value = authForm.querySelector('[data-auth-email]')?.value.trim() || '';
  setMessage(passwordResetRequestUi.message, '');
  setAuthView('reset-request');
});
passwordResetRequestUi?.back.addEventListener('click', () => setAuthView('auth'));
passwordResetRequestUi?.form.addEventListener('submit', async event => {
  event.preventDefault();
  const { email, submit, message } = passwordResetRequestUi;
  if (!db) return setMessage(message, 'Obnovení hesla teď není dostupné. Zkuste to prosím později.', true);
  if (!passwordResetRequestUi.form.checkValidity()) {
    passwordResetRequestUi.form.reportValidity();
    return;
  }

  submit.disabled = true;
  submit.textContent = 'Odesílám…';
  setMessage(message, '');
  const redirectTo = new URL('reset-hesla.html', document.baseURI).href;
  const { error } = await db.auth.resetPasswordForEmail(email.value.trim(), { redirectTo });
  submit.disabled = false;
  submit.textContent = 'Odeslat odkaz';
  if (error) {
    console.error('Password reset request failed', error);
    return setMessage(message, 'Odkaz se nepodařilo odeslat. Zkontrolujte připojení a zkuste to znovu.', true);
  }
  setMessage(message, 'Pokud účet s tímto e-mailem existuje, odeslali jsme odkaz pro obnovení hesla.');
});
authForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const message = document.querySelector('[data-auth-message]');
  if (!db) return setMessage(message, 'Nejprve je potřeba doplnit připojení k Supabase v souboru config.js.', true);
  const email = document.querySelector('[data-auth-email]').value.trim();
  const password = document.querySelector('[data-auth-password]').value;
  const name = document.querySelector('[data-auth-name]').value.trim();
  const result = authMode === 'register'
    ? await db.auth.signUp({ email, password, options: { data: { display_name: name } } })
    : await db.auth.signInWithPassword({ email, password });
  if (result.error) return setMessage(message, result.error.message, true);
  setMessage(message, authMode === 'register' && !result.data.session ? 'Účet je vytvořený. Potvrďte e-mail a potom se přihlaste.' : 'Hotovo, jste přihlášeni.');
  if (result.data.session) setTimeout(closeAuth, 500);
});

const contactToggle = document.querySelector('[data-contact-toggle]');
const contactForm = document.querySelector('[data-contact-form]');
const contactSubmit = document.querySelector('[data-contact-submit]');
const contactMessage = document.querySelector('[data-contact-message]');

contactToggle?.addEventListener('click', () => {
  if (!contactForm) return;
  const shouldOpen = contactForm.hidden;
  contactForm.hidden = !shouldOpen;
  contactToggle.setAttribute('aria-expanded', String(shouldOpen));
  if (shouldOpen) requestAnimationFrame(() => document.querySelector('#contact-subject')?.focus());
});

contactForm?.addEventListener('submit', async event => {
  event.preventDefault();
  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    return setMessage(contactMessage, 'Vyplňte prosím předmět i zprávu.', true);
  }

  const formData = new FormData(contactForm);
  const payload = {
    subject: String(formData.get('subject') || '').trim(),
    message: String(formData.get('message') || '').trim(),
    website: String(formData.get('website') || ''),
    page: window.location.href
  };
  const headers = { Accept: 'application/json', 'Content-Type': 'application/json' };

  if (db && currentUser) {
    const { data } = await db.auth.getSession();
    if (data.session?.access_token) headers.Authorization = `Bearer ${data.session.access_token}`;
  }

  contactSubmit.disabled = true;
  contactSubmit.setAttribute('aria-busy', 'true');
  contactSubmit.textContent = 'Odesílám…';
  setMessage(contactMessage, '');

  try {
    const response = await fetch('/api/contact-message', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'Zprávu se nepodařilo odeslat. Zkuste to prosím později.');

    contactForm.reset();
    setMessage(contactMessage, 'Děkujeme. Zpráva byla úspěšně odeslána.');
  } catch (error) {
    setMessage(contactMessage, error.message || 'Zprávu se nepodařilo odeslat. Zkuste to prosím později.', true);
  } finally {
    contactSubmit.disabled = false;
    contactSubmit.removeAttribute('aria-busy');
    contactSubmit.textContent = 'Odeslat';
  }
});

async function updateAuthUi(user) {
  const requestId = ++authUiRequest;
  currentUser = user;
  currentProfile = null;
  renderAccountUi(user);
  const form = document.querySelector('[data-comment-form]');
  const note = document.querySelector('[data-comment-login]');
  if (form) form.hidden = !user;
  if (note) note.hidden = Boolean(user);
  const voteNote = document.querySelector('[data-vote-user-note]');
  if (voteNote) {
    voteNote.textContent = user ? 'Jste přihlášeni – můžete hlasovat.' : 'Přihlaste se, abyste mohli hlasovat.';
    voteNote.classList.toggle('logged-in', Boolean(user));
  }
  refreshGameStatusAdminPermission();
  refreshBugReportAlert();
  refreshReplyNotification();
  window.NIORequests?.load();
  loadGameRating();
  if (user) {
    const profile = await loadCurrentProfile(user);
    if (requestId !== authUiRequest || currentUser?.id !== user.id) return;
    currentProfile = profile;
    renderAccountUi(user, profile);
    document.dispatchEvent(new CustomEvent('nio:profile-loaded', { detail: { user, profile } }));
  }
}

const setGameRatingMessage = (message, error = false) => {
  const node = detailCommunityUi?.rating.querySelector('[data-rating-message]');
  if (!node) return;
  node.textContent = message;
  node.classList.toggle('error', error);
};

const setGameRatingControlsDisabled = disabled => {
  detailCommunityUi?.rating.querySelectorAll('[data-rating-control]').forEach(button => {
    button.disabled = disabled;
  });
};

const renderGameRating = summary => {
  const rating = detailCommunityUi?.rating;
  if (!rating) return;
  const average = summary?.rating_average;
  rating.querySelector('[data-rating-average]').textContent = average === null || average === undefined
    ? '—'
    : new Intl.NumberFormat('cs-CZ', { minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(Number(average));
  rating.querySelector('[data-rating-count]').textContent = new Intl.NumberFormat('cs-CZ').format(Number(summary?.rating_count || 0));
  rating.querySelector('[data-like-count]').textContent = new Intl.NumberFormat('cs-CZ').format(Number(summary?.like_count || 0));
  rating.querySelector('[data-dislike-count]').textContent = new Intl.NumberFormat('cs-CZ').format(Number(summary?.dislike_count || 0));

  const displayedStars = ownGameRating.stars || (average === null || average === undefined ? 0 : Math.round(Number(average)));
  rating.querySelectorAll('[data-rating-star]').forEach(button => {
    const value = Number(button.dataset.ratingStar);
    button.classList.toggle('selected', value <= displayedStars);
    button.setAttribute('aria-pressed', String(value === ownGameRating.stars));
  });
  rating.querySelectorAll('[data-rating-reaction]').forEach(button => {
    const selected = Number(button.dataset.ratingReaction) === ownGameRating.reaction;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
};

async function loadGameRating(successMessage = '') {
  if (!detailCommunityUi?.rating) return;
  ownGameRating = { stars: null, reaction: null };
  if (!db) {
    setGameRatingControlsDisabled(true);
    setGameRatingMessage('Hodnocení se zobrazí po připojení Supabase.', true);
    return;
  }

  const { data: summaryRows, error: summaryError } = await db.rpc('get_game_rating_summary', {
    requested_game_slug: gameSlug
  });
  if (summaryError) {
    console.error('Unable to load game rating summary', summaryError);
    setGameRatingControlsDisabled(true);
    setGameRatingMessage('Hodnocení zatím není aktivní.', true);
    return;
  }

  if (currentUser) {
    const { data: ownVote, error: ownVoteError } = await db
      .from('game_ratings')
      .select('stars,reaction')
      .eq('game_slug', gameSlug)
      .eq('user_id', currentUser.id)
      .maybeSingle();
    if (ownVoteError) {
      console.error('Unable to load own game rating', ownVoteError);
      setGameRatingControlsDisabled(true);
      setGameRatingMessage('Vaše hodnocení se nepodařilo načíst.', true);
      return;
    }
    ownGameRating = {
      stars: ownVote?.stars ? Number(ownVote.stars) : null,
      reaction: ownVote?.reaction ? Number(ownVote.reaction) : null
    };
  }

  const summary = Array.isArray(summaryRows) ? summaryRows[0] : summaryRows;
  renderGameRating(summary || {});
  setGameRatingControlsDisabled(false);
  setGameRatingMessage(successMessage || (currentUser
    ? 'Vaše hodnocení můžete kdykoli změnit.'
    : 'Pro hodnocení se přihlaste.'));
}

async function saveGameRating(changes) {
  if (!detailCommunityUi?.rating || gameRatingBusy) return;
  if (!db) return setGameRatingMessage('Hodnocení není připojené k Supabase.', true);
  if (!currentUser) {
    setGameRatingMessage('Pro hodnocení se nejprve přihlaste.', true);
    openAuth();
    return;
  }

  const nextRating = { ...ownGameRating, ...changes };
  gameRatingBusy = true;
  setGameRatingControlsDisabled(true);
  setGameRatingMessage('Ukládám hodnocení…');

  const query = nextRating.stars === null && nextRating.reaction === null
    ? db.from('game_ratings').delete().eq('game_slug', gameSlug).eq('user_id', currentUser.id)
    : db.from('game_ratings').upsert({
        game_slug: gameSlug,
        user_id: currentUser.id,
        stars: nextRating.stars,
        reaction: nextRating.reaction
      }, { onConflict: 'game_slug,user_id' });
  const { error } = await query;
  gameRatingBusy = false;

  if (error) {
    console.error('Unable to save game rating', error);
    setGameRatingControlsDisabled(false);
    setGameRatingMessage('Hodnocení se nepodařilo uložit.', true);
    return;
  }

  ownGameRating = nextRating;
  await loadGameRating('Hodnocení bylo uloženo.');
}
async function loadComments() {
  const list = document.querySelector('[data-comments-list]');
  if (!list) return;
  if (!gameSlug) {
    list.innerHTML = '<p class="empty-state">Komentáře pro tuto stránku nejsou správně nastavené.</p>';
    return;
  }
  if (!db) {
    list.innerHTML = '<p class="empty-state">Komentáře se zobrazí po připojení Supabase.</p>';
    return;
  }
  let { data, error } = await db.from('comments').select('id,body,created_at,user_id,profiles(display_name,is_author,avatar_url,selected_badge_id,selected_badge:badges!profiles_selected_badge_id_fkey(name,description,image_url))').eq('game_slug', gameSlug).order('created_at', { ascending: false });
  if (error) {
    const fallback = await db.from('comments').select('id,body,created_at,user_id,profiles(display_name,is_author)').eq('game_slug', gameSlug).order('created_at', { ascending: false });
    data = fallback.data;
    error = fallback.error;
  }
  if (error) return list.innerHTML = '<p class="empty-state">Komentáře se nepodařilo načíst.</p>';
  if (!data.length) return list.innerHTML = '<p class="empty-state">Zatím tu není žádný komentář. Buďte první.</p>';
  list.replaceChildren(...data.map(comment => {
    const article = document.createElement('article');
    article.className = 'comment';
    const header = document.createElement('div');
    const avatar = document.createElement('span');
    avatar.className = 'comment-avatar';
    const avatarInitial = document.createElement('span');
    const avatarImage = document.createElement('img');
    avatarImage.alt = '';
    avatar.append(avatarInitial, avatarImage);
    const authorName = comment.profiles?.display_name || 'Hráč';
    setAvatar(avatar, avatarImage, avatarInitial, authorName, comment.profiles?.avatar_url);
    header.append(avatar);
    const author = document.createElement('strong');
    author.textContent = authorName;
    const selectedBadge = Array.isArray(comment.profiles?.selected_badge)
      ? comment.profiles.selected_badge[0]
      : comment.profiles?.selected_badge;
    const selectedBadgeIcon = window.NIO_USER_SYSTEM?.createBadgeIcon(selectedBadge, 'small');
    if (selectedBadgeIcon) header.append(selectedBadgeIcon);
    header.append(author);
    if (comment.profiles?.is_author) { const badge = document.createElement('span'); badge.className = 'author-badge'; badge.textContent = 'AUTOR'; header.append(badge); }
    const date = document.createElement('time');
    date.dateTime = comment.created_at;
    date.textContent = new Intl.DateTimeFormat('cs-CZ', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(comment.created_at));
    header.append(date);
    const body = document.createElement('p');
    body.textContent = comment.body;
    article.append(header, body);
    return article;
  }));
}
document.querySelector('[data-comment-form]')?.addEventListener('submit', async event => {
  event.preventDefault();
  const textarea = document.querySelector('#comment-body');
  const message = document.querySelector('[data-comment-message]');
  const body = textarea.value.trim();
  if (!db || !currentUser || !gameSlug || !body) return;
  const { error } = await db.from('comments').insert({ game_slug: gameSlug, user_id: currentUser.id, body });
  if (error) return setMessage(message, 'Komentář se nepodařilo odeslat: ' + error.message, true);
  textarea.value = '';
  setMessage(message, 'Komentář byl přidán.');
  await loadComments();
  document.dispatchEvent(new Event('nio:user-activity-changed'));
});
async function loadDownloadCount() {
  const output = document.querySelector('[data-download-count]');
  if (!output || !db) return;
  const { data } = await db.from('download_totals').select('download_count').eq('game_slug', gameSlug).maybeSingle();
  output.textContent = new Intl.NumberFormat('cs-CZ').format(data?.download_count || 0);
}
document.querySelector('[data-download]')?.addEventListener('click', async event => {
  const button = event.currentTarget;
  const game = activeGameStatuses[gameSlug] || fallbackGameStatuses[gameSlug];
  const status = game ? resolveGameDisplayStatus(game) : null;
  const downloadAllowed = gameStatusesReady
    && status?.key === 'functional'
    && button.dataset.downloadState === 'functional'
    && button.hasAttribute('href');
  if (!downloadAllowed) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  if (!db) return;
  event.preventDefault();
  const target = button.href;
  await db.rpc('register_download', { requested_game_slug: gameSlug });
  window.location.href = target;
});
if (db) {
  const applyAuthSession = session => {
    updateAuthUi(session?.user || null);
    sitePresence.setSession(session).catch(error => {
      console.warn('Unable to update Site Presence for the current session.', error);
      setTranslationAuthorPresence(null);
    });
  };

  // Restore both the account UI and Presence after a page refresh.
  db.auth.getSession().then(({ data, error }) => {
    if (error) console.warn('Unable to restore the current session.', error);
    applyAuthSession(data?.session || null);
  });
  db.auth.onAuthStateChange((_event, session) => {
    // Run outside Supabase's auth callback so Realtime can safely read the new token.
    window.setTimeout(() => applyAuthSession(session), 0);
  });
} else updateAuthUi(null);
loadComments();
loadDownloadCount();

window.NIO_REQUEST_CONTEXT = {
  get db() { return db; },
  get user() { return currentUser; },
  openAuth,
  setMessage
};
if (document.querySelector('[data-vote-list], [data-vote-preview], [data-request-open], [data-admin-request-list]')) {
  const requestScript = document.createElement('script');
  requestScript.src = new URL('translation-requests.js', document.baseURI).href;
  requestScript.defer = true;
  document.body.append(requestScript);
}

document.addEventListener('nio:user-system-ready', () => loadComments());
const loadUserSystem = () => {
  if (!document.querySelector('link[data-user-system-styles]')) {
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('user-system.css', document.baseURI).href;
    stylesheet.dataset.userSystemStyles = '';
    document.head.append(stylesheet);
  }
  if (!document.querySelector('script[data-user-system-script]')) {
    const script = document.createElement('script');
    script.src = new URL('user-system.js', document.baseURI).href;
    script.dataset.userSystemScript = '';
    document.body.append(script);
  }
};
loadUserSystem();
