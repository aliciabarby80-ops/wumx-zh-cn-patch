const fs = require('fs');
const path = require('path');

const root = process.argv[2];
if (!root) {
  console.error('Usage: node analyze_strings.js <app_unpacked>');
  process.exit(2);
}

const files = [
  'package.json',
  'dist/renderer/index.html',
  'dist/renderer/renderer.js',
  'dist/main/main.js',
  'dist/main/preload.js',
  'dist/cli/wumx.js',
];

const korean = /[\u3130-\u318f\uac00-\ud7af]/;
const chinese = /[\u4e00-\u9fff]/;
const likelyUi = /\b(Settings|Workspaces?|Terminal|Browser|Notifications?|Session|Save|Restore|Export|Import|Clear|Close|Open|New|Switch|Delete|Rename|Search|Loading|No |Error|Failed|Ready|Auto|Font|Theme|Shell|Default|Sound|Back|Forward|Reload|DevTools|Help|Usage|Command|Environment|Examples|Context|Status|Progress|git|unread|settings|workspace|terminal|browser|notification|session|search|new|switch)\b/i;

function extractStrings(text) {
  const results = [];
  const patterns = [
    /"((?:\\.|[^"\\])*)"/g,
    /'((?:\\.|[^'\\])*)'/g,
    /`((?:\\.|[^`\\])*)`/g,
  ];
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text))) {
      const raw = match[1];
      if (!raw || raw.length > 500) continue;
      let value = raw;
      try {
        value = JSON.parse(`"${raw.replace(/"/g, '\\"')}"`);
      } catch {}
      if (korean.test(value) || likelyUi.test(value)) {
        results.push(value);
      }
    }
  }
  return [...new Set(results)].sort((a, b) => a.localeCompare(b));
}

for (const rel of files) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) continue;
  const text = fs.readFileSync(file, 'utf8');
  const strings = extractStrings(text);
  const koreanStrings = strings.filter((s) => korean.test(s));
  const chineseStrings = strings.filter((s) => chinese.test(s));
  console.log(`\n## ${rel}`);
  console.log(`total=${strings.length} korean=${koreanStrings.length} chinese=${chineseStrings.length}`);
  for (const s of strings) {
    console.log(JSON.stringify(s));
  }
}
