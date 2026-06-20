const fs = require('fs');
const path = require('path');

const buildDir = path.join(__dirname, '..', 'build');
const manifestPath = path.join(buildDir, 'asset-manifest.json');

if (!fs.existsSync(buildDir) || !fs.existsSync(manifestPath)) {
  process.exit(0);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const keepPaths = new Set();

const registerKeepPath = (value) => {
  if (!value || typeof value !== 'string') return;
  const normalized = value.replace(/^\//, '').replace(/\//g, path.sep);
  keepPaths.add(path.join(buildDir, normalized));
};

Object.values(manifest.files || {}).forEach(registerKeepPath);
(manifest.entrypoints || []).forEach(registerKeepPath);

const walk = (dir) => {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return walk(fullPath);
    }
    return [fullPath];
  });
};

for (const filePath of walk(path.join(buildDir, 'static'))) {
  const basename = path.basename(filePath);
  const isAssetMap = basename.endsWith('.map');
  const isLicenseFile = basename.endsWith('.LICENSE.txt');

  if (keepPaths.has(filePath) || isAssetMap || isLicenseFile) {
    continue;
  }

  try {
    fs.unlinkSync(filePath);
  } catch (_) {
    // Best-effort cleanup; build output remains usable even if an old file is locked.
  }
}
