// Input: one historical export and the ordered targets from the Python holdout.
const fs = require('node:fs');
const core = require('../basel_parking/app.js');
const config = require('../basel_parking/config.json');
const {history, targets} = JSON.parse(fs.readFileSync(0, 'utf8'));
const slots = new Map();
const key = (id, day, hour) => JSON.stringify([id, day, hour]);

for (const row of history) {
  const k = key(row.id2, row.day, row.hour);
  if (!slots.has(k)) slots.set(k, []);
  slots.get(k).push(row);
}
for (const rows of slots.values()) rows.sort((a, b) => b.published - a.published);

function replay({garage_id: id, date, hour, arrival}) {
  if (config.capacity_unverified?.includes(id)) return 'capacity';
  if (core.openingAt(config, id, date, hour).state !== 'open') return 'hours';
  if (core.isBaselHoliday(date) || core.isSpecialDate(date)) return 'special';
  const now = arrival - 3600000;
  const day = core.weekday(date);
  const rows = slots.get(key(id, day, hour)) || [];
  const past = rows.filter(r => r.published < now && r.published >= now - config.lookback_days * 86400000);
  // No archived live catalogue. The browser falls back to the last valid
  // capacity for this slot. Never use capacity from the target observation.
  const input = past.map(r => ({...r, published: new Date(r.published).toISOString()}));
  const profile = core.profilesFromRows(input, {}, config, day, hour, now)[id];
  return profile?.free ?? 'history';
}
process.stdout.write(JSON.stringify(targets.map(replay)));
