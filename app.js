// 1 large cigar holds about as much tobacco as a 20-pack: 5–20 g vs under 1 g (CDC, NCI cigar fact sheets).
const CIGARS_TO_CIGS = 20;
const MAX_CIGARS = 7;

const GEOCODE = 'https://geocoding-api.open-meteo.com/v1/search';
const AIR = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const REVERSE = 'https://api-bdc.io/data/reverse-geocode-client';
const NETWORK_MSG = 'Network problem. Check your connection and try again.';
const NO_CITY_MSG = 'No city found by that name. Try just the city, or pick one from the list.';

// Berkeley Earth: 22 µg/m³ of PM2.5 for 24 h ≈ 1 cigarette.
const cigsFrom = (pm25, hours) => pm25 / 22 * (hours / 24);
const cigarsFrom = (pm25, hours) => cigsFrom(pm25, hours) / CIGARS_TO_CIGS;
const round = n => Math.round(n * 100) / 100; // ~1 km: enough for city air data, less precise location shared
// One entry per cigar drawn: 1 is whole, less than 1 is the partial last one.
const fills = n => Array.from({ length: Math.min(MAX_CIGARS, Math.ceil(n)) }, (_, i) => Math.min(1, n - i));

console.assert(round(40.71284) === 40.71, '2-decimal rounding');
console.assert(cigsFrom(22, 24) === 1, 'one cigarette at 22 µg/m³ for 24 h');
console.assert(cigsFrom(22, 12) === 0.5, 'half the hours, half the cigarette');
console.assert(cigarsFrom(440, 24) === 1, '20 cigarettes make one cigar');
console.assert(String(fills(2.5)) === '1,1,0.5', 'last cigar is partial');
console.assert(fills(0).length === 0 && String(fills(7.5)) === '1,1,1,1,1,1,1', 'cap of 7');

const $ = id => document.getElementById(id);
let pick = null; // the place behind the text in #loc, once known
let runId = 0;
let searchId = 0;
let timer;

class UserError extends Error {}

async function getJSON(url, params) {
  const res = await fetch(`${url}?${new URLSearchParams(params)}`, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function search(name, count) {
  const { results = [] } = await getJSON(GEOCODE, { name, count, language: 'en' });
  return results.map(r => ({
    latitude: r.latitude,
    longitude: r.longitude,
    label: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
  }));
}

function setState(state, message = '') {
  document.body.dataset.state = state;
  $('msg').textContent = message;
  $('box').classList.toggle('open', state === 'result');
  $('result').classList.toggle('hidden', state !== 'result');
}

function closeDropdown() {
  clearTimeout(timer);
  searchId++; // drops any suggestion request still in flight
  $('dropdown').classList.add('hidden');
}

function render(place, { pm2_5, us_aqi }, hours) {
  const cigars = cigarsFrom(pm2_5, hours);
  $('cigars').replaceChildren(...fills(cigars).map(fill => {
    const el = document.createElement('div');
    el.className = 'cigar';
    if (fill < 1) {
      el.classList.add('partial');
      el.style.setProperty('--fill', fill.toFixed(3));
    }
    return el;
  }));
  pick = place;
  $('loc').value = place.label;
  $('rLoc').textContent = place.label;
  $('rAqi').textContent = `US AQI ${us_aqi ?? 'n/a'} · PM2.5 ${pm2_5} µg/m³`;
  $('rEq').textContent = `${cigars.toFixed(2)} cigars (≈ ${cigsFrom(pm2_5, hours).toFixed(2)} cigarettes) for ${hours} h outside`;
  setState('result');
  $('result').focus(); // the form is hidden now, and this reads the result to screen readers
}

async function run(findPlace) {
  const id = ++runId;
  closeDropdown();
  const hours = Number($('hrs').value);
  if (!(hours > 0 && hours <= 24)) return setState('error', 'Enter hours outside: more than 0, up to 24.');
  setState('loading');
  try {
    const place = await findPlace();
    const { latitude, longitude } = place;
    const { current } = await getJSON(AIR, { latitude, longitude, current: 'pm2_5,us_aqi' });
    if (id !== runId) return;
    if (current?.pm2_5 == null) throw new UserError('No air data for that place. Try a nearby city.');
    render(place, current, hours);
  } catch (e) {
    if (id === runId) setState('error', e instanceof UserError ? e.message : NETWORK_MSG);
  }
}

function currentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new UserError('This browser has no location support. Type a city instead.'));
    navigator.geolocation.getCurrentPosition(resolve, err => reject(new UserError(
      err.code === err.PERMISSION_DENIED
        ? 'Location access was denied. Type a city instead.'
        : 'Could not get your location. Type a city instead.'
    )), { timeout: 10000 });
  });
}

$('form').addEventListener('submit', e => {
  e.preventDefault();
  run(async () => {
    if (pick) return pick;
    const name = $('loc').value.trim();
    const hit = name && (await search(name, 1))[0];
    if (!hit) throw new UserError(NO_CITY_MSG);
    return hit;
  });
});

$('geo').addEventListener('click', () => run(async () => {
  const { coords } = await currentPosition();
  const latitude = round(coords.latitude);
  const longitude = round(coords.longitude);
  // Only the label depends on this call, so a failure here still shows the air result.
  const r = await getJSON(REVERSE, { latitude, longitude, localityLanguage: 'en' }).catch(() => ({}));
  const label = [r.city || r.locality, r.principalSubdivision, r.countryName].filter(Boolean).join(', ');
  return { latitude, longitude, label: label || 'Your location' };
}));

$('loc').addEventListener('input', () => {
  pick = null;
  closeDropdown();
  runId++; // cancels a running lookup, so its result can't overwrite what is being typed
  setState('idle');
  const name = $('loc').value.trim();
  if (name.length < 2) return;
  const id = searchId;
  timer = setTimeout(async () => {
    let places;
    try {
      places = await search(name, 6);
    } catch {
      if (id === searchId) setState('error', NETWORK_MSG);
      return;
    }
    if (id !== searchId) return;
    if (!places.length) return setState('error', NO_CITY_MSG);
    $('dropdown').replaceChildren(...places.map(place => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'opt';
      button.textContent = place.label;
      button.addEventListener('click', () => {
        pick = place;
        $('loc').value = place.label;
        closeDropdown();
        $('loc').focus();
      });
      return button;
    }));
    $('dropdown').classList.remove('hidden');
  }, 250);
});

$('form').addEventListener('keydown', e => {
  if (e.key === 'Escape') closeDropdown();
});
document.addEventListener('click', e => {
  if (!e.target.closest('#loc, #dropdown')) closeDropdown();
});

$('reset').addEventListener('click', () => {
  runId++;
  setState('idle');
  $('go').focus();
});
