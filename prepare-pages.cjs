// Assemble only public app assets and the pinned, licensed Leonida tile set.
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const revision = '12a297d7fabe492437eb124c4fb9388a9ca7b432';
const upstream = path.resolve(process.argv[2] || '_upstream');
const output = path.resolve('_site');
if (execFileSync('git', ['rev-parse', 'HEAD'], {cwd: upstream, encoding: 'utf8'}).trim() !== revision)
  throw Error('A revisão da cartografia não corresponde à versão validada.');
const tiles = path.join(upstream, 'maps/tiles/6/day');
const expected = [12, 30, 99, 374, 1496, 5829, 23182];
let totalBytes = 0;
for (let zoom = 0; zoom <= 6; zoom++) {
  const directory = path.join(tiles, String(zoom));
  const files = fs.readdirSync(directory).filter(file => file.endsWith('.jpg'));
  if (files.length !== expected[zoom]) throw Error('Cartografia incompleta no zoom ' + zoom);
  for (const file of files) totalBytes += fs.statSync(path.join(directory, file)).size;
}
if (totalBytes !== 86207248) throw Error('Tamanho inesperado da cartografia.');
if (fs.existsSync(output)) throw Error('A pasta _site já existe. Use uma pasta de trabalho limpa.');
fs.mkdirSync(output);
const publicFiles = ['index.html', 'style.css', 'app.js', 'pt-br.js', 'category-icons.js',
  'category-icons.css', 'catalog.js', 'locations.json', 'world-map.js', 'world-map.css',
  'desktop.js', 'desktop.css', 'map-tools.css', 'explore-tools.css', 'location-details.css', 'backup-reminder.css', 'mobile-map.css', '.nojekyll'];
for (const file of publicFiles) fs.copyFileSync(file, path.join(output, file));
for (const directory of ['vendor', 'build']) fs.cpSync(directory, path.join(output, directory), {recursive: true});
fs.mkdirSync(path.join(output, 'tiles/gtadb'), {recursive: true});
fs.cpSync(tiles, path.join(output, 'tiles/gtadb/day'), {recursive: true});
fs.writeFileSync(path.join(output, 'tiles/gtadb/empty.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><path fill="#2f90b0" d="M0 0h256v256H0z"/></svg>');
fs.copyFileSync(path.join(upstream, 'LICENSE-DATA'), path.join(output, 'tiles/gtadb/LICENSE-DATA.txt'));
fs.writeFileSync(path.join(output, 'tiles/gtadb/source.json'), JSON.stringify({
  source: 'https://github.com/rolux/gtadb.org', revision,
  path: 'maps/tiles/6/day', attribution: 'GTA VI Map Tiles (CC BY 4.0) — gtadb.org and all contributors',
  license: 'https://creativecommons.org/licenses/by/4.0/',
  files: expected.reduce((a, b) => a + b), bytes: totalBytes,
  changes: 'Original JPEG files unchanged. Optional dimming is applied by CSS in the viewer.'
}, null, 2));
console.log('Pages preparado: 31.022 imagens Leonida, ' + totalBytes + ' bytes; somente arquivos públicos.');

require('./prepare-landmarks.cjs')(upstream, output);
