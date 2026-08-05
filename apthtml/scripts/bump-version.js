const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.join(__dirname, '..');
const versionFile = path.join(root, 'version.json');
const changelogFile = path.join(root, 'FRONTEND_CHANGELOG.md');

function parseChangelog(content) {
  const lines = content.split(/\r?\n/);
  const entries = [];
  let current = null;

  for (const line of lines) {
    const heading = line.match(/^##\s*v?(\d+\.\d+)\s*-\s*([0-9]{4}-[0-9]{2}-[0-9]{2})/);
    if (heading) {
      if (current) entries.push(current);
      current = {
        version: heading[1],
        date: heading[2],
        area: 'Front',
        items: []
      };
      continue;
    }

    if (!current) continue;

    const itemMatch = line.match(/^\s*-\s+(.*\S)/);
    if (itemMatch) {
      current.items.push(itemMatch[1].trim());
    }
  }

  if (current) entries.push(current);
  return entries;
}

function bumpMinorVersion(obj) {
  let v = (obj.version || '1.0').toString();
  const parts = v.split('.').map(p => parseInt(p, 10) || 0);
  if (parts.length === 1) parts.push(0);
  parts[1] = parts[1] + 1;
  return `${parts[0]}.${parts[1]}`;
}

try {
  const rawVersion = fs.readFileSync(versionFile, 'utf8');
  const versionObj = JSON.parse(rawVersion || '{}');
  const changelogRaw = fs.existsSync(changelogFile)
    ? fs.readFileSync(changelogFile, 'utf8')
    : '';

  const entries = parseChangelog(changelogRaw);
  if (entries.length > 0) {
    const [latest] = entries;
    versionObj.version = latest.version;
    versionObj.updatedAt = latest.date;
    versionObj.changes = entries;
    console.log(`Synced version.json from ${path.basename(changelogFile)}: v${latest.version}`);
  } else {
    const newV = bumpMinorVersion(versionObj);
    versionObj.version = newV;
    versionObj.updatedAt = new Date().toISOString().slice(0, 10);
    versionObj.changes = versionObj.changes || [];
    console.log(`No changelog entries found, bumped version.json to v${newV}`);
  }

  fs.writeFileSync(versionFile, JSON.stringify(versionObj, null, 2) + '\n', 'utf8');
  try {
    execSync('git add "' + versionFile.replace(/"/g, '\\"') + '"');
  } catch (e) {
    // ignore staging failures
  }
} catch (err) {
  console.error('Failed to update version.json:', err.message);
  process.exit(1);
}
