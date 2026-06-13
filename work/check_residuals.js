const fs = require('fs');
const path = require('path');

const root = process.argv[2];
const files = [
  'package.json',
  'dist/renderer/renderer.js',
  'dist/main/main.js',
  'dist/main/preload.js',
  'dist/cli/wumx.js',
];

const hangul = /[\u3130-\u318f\uac00-\ud7af]/g;
const englishUi = [
  'Workspaces',
  'Settings',
  'Notifications',
  'No notifications',
  'Auto Save',
  'Restore on Start',
  'Notification Sound',
  'Font Family',
  'Font Size',
  'Terminal input',
  'no git',
  'Connection timeout',
  'Unknown command',
  'Channel not allowed',
  'Process exited with code',
  'USAGE',
  'COMMANDS',
  'ENVIRONMENT',
  'EXAMPLES',
];

const allowedEnglishContexts = [
  'shortcut:toggle-settings',
  'toggle-settings',
  'getAllWorkspaces',
  'list-workspaces',
  'list-notifications',
  'Unknown command: ${command}', // internal fallback in main may be unreachable from localized CLI
  'NotificationManager',
  'getNotifications',
  'clearNotifications',
  'clearWorkspaceNotifications',
  'clearPaneNotifications',
  'setPaneNotification',
  'testNotifications',
  'NOTIFICATION_',
  'notifications',
  'SettingsPanel',
];

function snippets(text, re) {
  const out = new Set();
  for (const match of text.matchAll(re)) {
    const start = Math.max(0, match.index - 60);
    const end = Math.min(text.length, match.index + match[0].length + 80);
    out.add(text.slice(start, end).replace(/\s+/g, ' '));
  }
  return [...out];
}

function escRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

let failed = false;
for (const rel of files) {
  const text = fs.readFileSync(path.join(root, rel), 'utf8');
  const h = snippets(text, /[\u3130-\u318f\uac00-\ud7af]/g);
  if (h.length) {
    failed = true;
    console.log(`\n## Hangul ${rel}`);
    for (const s of h.slice(0, 80)) console.log(s);
  }

  const hits = englishUi.filter((term) => {
    if (!text.includes(term)) return false;
    const re = new RegExp(escRegExp(term), 'g');
    for (const match of text.matchAll(re)) {
      const start = Math.max(0, match.index - 80);
      const end = Math.min(text.length, match.index + term.length + 80);
      const context = text.slice(start, end);
      if (!allowedEnglishContexts.some((allowed) => context.includes(allowed))) return true;
    }
    return false;
  });
  if (hits.length) {
    failed = true;
    console.log(`\n## English UI ${rel}`);
    for (const term of hits) console.log(term);
  }
}

process.exit(failed ? 1 : 0);
