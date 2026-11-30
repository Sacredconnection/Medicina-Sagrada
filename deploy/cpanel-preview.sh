#!/bin/bash
# cPanel Git deployment: main -> preview.medicinasagrada.com.br.
set -eo pipefail
APP=/home/medsagra/apps/medicina-sagrada-teste
SOURCE=$(git rev-parse --show-toplevel)
test "$(realpath "$APP")" = "$APP"
mkdir -p "$APP/tmp"
exec > "$APP/tmp/deploy.log" 2>&1
printf 'running\n' > "$APP/tmp/deploy.status"
trap 'rc=$?; printf "exit=%s\n" "$rc" > "$APP/tmp/deploy.status"' EXIT
printf 'Deploying commit %s\n' "$(git rev-parse HEAD)"
git -C "$SOURCE" archive HEAD | tar -x --exclude=server.cjs -C "$APP"
cd "$APP"
set -a
source deploy/cpanel-staging.env.example
set +a
export NEXT_TELEMETRY_DISABLED=1
export NEXT_BUILD_CPUS=2
NODE_HOME=/opt/alt/alt-nodejs24/root/usr
VENV=/home/medsagra/nodevenv/apps/medicina-sagrada-teste/24
export PATH="$NODE_HOME/bin:$PATH"
NODE="$NODE_HOME/bin/node"
NPM="$NODE_HOME/lib/node_modules/npm/bin/npm-cli.js"
"$NODE" --version
"$NODE" "$NPM" --version
# Next loads these same public endpoint settings at build and runtime.
"$NODE" <<'NODE_ENV_FILE'
const fs = require("node:fs");
const path = ".env.production.local";
const names = ["NODE_ENV", "NEXT_PUBLIC_SITE_URL", "WORDPRESS_SITE_URL", "WORDPRESS_API_URL",
  "WOOCOMMERCE_STORE_API_URL", "WOOCOMMERCE_CHECKOUT_URL", "WOOCOMMERCE_ACCOUNT_URL",
  "CONTENT_REVALIDATE_SECONDS"];
let contents = fs.existsSync(path) ? fs.readFileSync(path, "utf8") : "";
for (const name of names) {
  const assignment = name + "=" + process.env[name];
  const existing = new RegExp("^([ \\t]*(?:export[ \\t]+)?)" + name + "[ \\t]*=[^\\r\\n]*", "gm");
  if (existing.test(contents)) {
    contents = contents.replace(existing, (_, prefix) => prefix + assignment);
  } else {
    if (contents && !contents.endsWith("\n")) contents += "\n";
    contents += assignment + "\n";
  }
}
const tempPath = path + "." + process.pid + ".tmp";
fs.writeFileSync(tempPath, contents, { mode: 0o600, flag: "wx" });
fs.renameSync(tempPath, path);
NODE_ENV_FILE
# The hosting account does not expose the cloudlinux-selector CLI.
# Next.js reads .env.production.local itself, so the settings also survive restarts.
# Install in CloudLinux's virtual environment and preserve its module symlink.
mkdir -p "$VENV/lib/node_modules"
if [ ! -e "$APP/node_modules" ] && [ ! -L "$APP/node_modules" ]; then
  ln -s "$VENV/lib/node_modules" "$APP/node_modules"
fi
test "$(realpath "$APP/node_modules")" = "$VENV/lib/node_modules"
ln -sfn "$APP/package.json" "$VENV/lib/package.json"
ln -sfn "$APP/package-lock.json" "$VENV/lib/package-lock.json"
"$NODE" "$NPM" --prefix "$VENV/lib" install --include=dev --no-audit --no-fund
"$NODE" "$APP/node_modules/next/dist/bin/next" build --webpack
cp "$SOURCE/server.cjs" "$APP/server.cjs"
touch tmp/restart.txt
printf 'Preview deployment completed\n'
