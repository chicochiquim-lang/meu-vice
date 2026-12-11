// Stage original GTADB photographs and metadata for existing catalogue IDs only.
const fs = require('node:fs'), path = require('node:path');
module.exports = function prepareLandmarks(upstream, output) {
  const raw = JSON.parse(fs.readFileSync(path.join(upstream, 'map/data/6/landmarks.json'), 'utf8'));
  const catalogue = JSON.parse(fs.readFileSync('locations.json', 'utf8')).items;
  const items = {}; let photos = 0, bytes = 0;
  fs.mkdirSync(path.join(output, 'photos/gtadb'), {recursive:true});
  for (const item of catalogue) {
    if (!/^gtadb:L[0-9]+$/.test(item.key)) continue;
    const id = item.key.slice(6), record = raw[id]; if (!Array.isArray(record)) continue;
    const photo = path.join(upstream, 'map/photos/6', id + ',ig.jpg');
    const entry = {address: typeof record[0] === 'string' ? record[0] : '', realPlace: typeof record[3] === 'string' ? record[3] : '', tags: Array.isArray(record[6]) ? record[6].filter(t => typeof t === 'string').slice(0,30) : [], photo:null};
    if (Array.isArray(record[2]) && fs.existsSync(photo)) {
      entry.photo = 'photos/gtadb/' + id + ',ig.jpg';
      fs.copyFileSync(photo, path.join(output, entry.photo)); photos++; bytes += fs.statSync(photo).size;
    }
    items[item.key] = entry;
  }
  if (photos !== 2743 || bytes !== 488716382) throw Error('Fotos GTADB incompletas: esperado 2.743 originais da revisão fixada.');
  fs.copyFileSync(path.join(upstream, 'LICENSE-DATA'), path.join(output, 'photos/gtadb/LICENSE-DATA.txt'));
  fs.writeFileSync(path.join(output, 'landmark-details.json'), JSON.stringify({revision:'12a297d7fabe492437eb124c4fb9388a9ca7b432', credit:'GTA VI Landmarks Data — GTADB.ORG e colaboradores', license:'https://creativecommons.org/licenses/by/4.0/', photos, items}));
  console.log('Fichas GTADB: '+Object.keys(items).length+'; fotos originais: '+photos+' ('+bytes+' bytes).');
};
