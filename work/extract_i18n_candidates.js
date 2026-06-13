const fs = require('fs');
const path = require('path');

const root = process.argv[2];
if (!root) {
  console.error('Usage: node extract_i18n_candidates.js <app_unpacked>');
  process.exit(2);
}

const files = [
  'package.json',
  'dist/renderer/renderer.js',
  'dist/main/main.js',
  'dist/cli/wumx.js',
];

const korean = /[\u3130-\u318f\uac00-\ud7af]/;
const uiEnglish = new Set([
  'Workspaces',
  'Terminal',
  'Settings',
  'Notifications',
  'No notifications',
  'Clear all',
  'Clear',
  'Auto Save',
  'Auto Save Interval',
  'Restore on Start',
  'Notification Sound',
  'Font Family',
  'Font Size',
  'Theme',
  'Shell',
  'Context',
  'Delete',
  'new',
  'switch',
  'settings',
  'unread',
  'no git',
  'just now',
  'minutes ago',
  'hours ago',
  'days ago',
]);

function unescapeString(raw) {
  try {
    return JSON.parse(`"${raw.replace(/"/g, '\\"')}"`);
  } catch {
    return raw;
  }
}

function extractQuoted(text) {
  const out = [];
  const patterns = [
    { quote: '"', re: /"((?:\\.|[^"\\])*)"/g },
    { quote: "'", re: /'((?:\\.|[^'\\])*)'/g },
    { quote: '`', re: /`((?:\\.|[^`\\])*)`/g },
  ];
  for (const { quote, re } of patterns) {
    let m;
    while ((m = re.exec(text))) {
      const raw = m[1];
      const value = unescapeString(raw);
      if (korean.test(value) || uiEnglish.has(value)) {
        out.push({ quote, raw, value, index: m.index });
      }
    }
  }
  return out;
}

for (const rel of files) {
  const file = path.join(root, rel);
  const text = fs.readFileSync(file, 'utf8');
  const candidates = extractQuoted(text);
  console.log(`\n## ${rel}`);
  for (const item of candidates) {
    console.log(`${item.quote} ${JSON.stringify(item.value)}`);
  }
}
