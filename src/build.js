const fs = require('fs'), path = require('path');
const src = __dirname;
const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(src, 'core.css'), 'utf8');
const core = fs.readFileSync(path.join(src, 'core.js'), 'utf8');
const ALL = ['tr-909','tr-808','tr-606','tr-8s','analog-rytm','machinedrum','xbase-999','drm1','tanzbar','rd-9'];
const list = process.argv.slice(2).length ? process.argv.slice(2) : ALL;

for (const id of list) {
  const jsPath = path.join(src, id + '.js');
  if (!fs.existsSync(jsPath)) { console.log('skip missing', id); continue; }
  const js = fs.readFileSync(jsPath, 'utf8');
  const m = js.match(/\/\/TITLE:(.*)/);
  const title = m ? m[1].trim() : id;
  const xcss = (js.match(/\/\*CSS([\s\S]*?)CSS\*\//) || ['', ''])[1];
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#0e0e10">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="data:,">
<title>${title}</title>
<style>
${css}
${xcss}
</style>
</head>
<body>
<div id="rot">↻ Rotate phone to landscape for a bigger panel</div>
<div id="stage"><div id="panel"></div></div>
<div id="toast"></div>
<script>
${core}
</script>
<script>
${js}
</script>
</body>
</html>`;
  const dir = path.join(root, id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('built', id, html.length, 'bytes');
}
