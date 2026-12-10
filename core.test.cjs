const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const context=vm.createContext({URL});
vm.runInContext(fs.readFileSync(path.join(__dirname,'build/core.js'),'utf8'),context);
const core=context.ViceCore;
const plain=value=>JSON.parse(JSON.stringify(value));
const activity={id:'catalog:sample',name:'Cofre',type:'Local',notes:'Uma nota',point:null,done:true,favorite:true,userNotes:'Voltar depois',gamePoint:{x:10,y:20,accuracy:'Aproximada',checked:'2026-12-09T10:00:00Z'}};
function diary(){return {version:1,items:[structuredClone(activity)],events:[{id:'event-1',text:'Local encontrado: Cofre',date:'2026-12-09T10:00:00Z'}],map:null}}

test('backup versão 1 preserva visitas, favoritos, notas e coordenadas',()=>{
  const original=diary();
  assert.deepEqual(plain(core.validateDiary(original)),original);
  const storage=new Map();
  const adapter={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};
  core.persistDiary(adapter,'meu-vice-v1',original);
  assert.deepEqual(plain(core.loadDiary(adapter,'meu-vice-v1')),original);
});
test('rejeita backup inválido antes de gravar',()=>{
  for(const mutate of [d=>d.items[0].done='sim',d=>d.items[0].gamePoint.x=Infinity,d=>d.items[0].point={x:2,y:0},d=>d.map='javascript:alert(1)',d=>d.events[0].date='inválida',d=>d.items[0].favorite='sim']){
    const invalid=diary();mutate(invalid);let wrote=false;
    assert.throws(()=>core.persistDiary({setItem:()=>wrote=true},'key',invalid));
    assert.equal(wrote,false);
  }
});
test('importar combina identificadores sem perder atividades não presentes no arquivo',()=>{
  const current=diary(),incoming=diary();
  current.items.push({...activity,id:'personal-1',done:false});
  incoming.items[0].userNotes='Nota do backup';
  const merged=core.mergeDiaries(current,incoming);
  assert.equal(merged.items.length,2);assert.equal(merged.events.length,1);
  assert.equal(merged.items[0].userNotes,'Nota do backup');
  assert.equal(current.items[0].userNotes,'Voltar depois');
});
test('migração antiga preserva grade e visitas, sem inventar posição atual',()=>{
  assert.equal(core.convertLegacy({pins:[],me:null}).length,0);
  const items=core.convertLegacy({pins:[{id:'old',name:'Meu local',kind:'Missão',x:.5,y:.5,url:'javascript:alert(1)',done:true}],me:{x:.2,y:.3}});
  assert.equal(items.length,2);assert.equal(items[0].done,true);
  assert.equal(items[0].legacy.url,'');assert.equal(items[0].gamePoint,null);
  assert.equal(items[0].legacy.grid,'G5');assert.equal(items[1].gamePoint,null);
  assert.throws(()=>core.convertLegacy({pins:[{id:'bad',name:'Ponto',x:2,y:0}]}));
  assert.throws(()=>core.convertLegacy({pins:[{id:'same',name:'A',x:0,y:0},{id:'same',name:'B',x:0,y:0}]}));
});
test('todos os locais mantêm coordenadas após conversão de ida e volta',()=>{
  const raw=JSON.parse(fs.readFileSync(path.join(__dirname,'locations.json'),'utf8'));
  const data=core.validateLocations(raw);
  assert.equal(data.items.length,10254);
  assert.equal(new Set(data.items.map(i=>i.category)).size,99);
  for(const item of data.items){const [lat,lng]=core.gameToMap(item.x,item.y),restored=core.mapToGame(lat,lng);assert.equal(restored.x,item.x);assert.equal(restored.y,item.y)}
  assert.throws(()=>core.validateLocations({...raw,items:[raw.items[0],raw.items[0]]}));
});
test('busca normaliza acentos sem alterar nomes armazenados',()=>{
  assert.equal(core.normalizeSearch('MISSÃO · São José'),'missao · sao jose');
  assert.equal(core.safeReferenceUrl('https://www.ign.com/wikis/gta-6'),'https://www.ign.com/wikis/gta-6');
  assert.equal(core.safeReferenceUrl('data:text/html,teste'),'');
});
test('preferências aceitam valores válidos e recuperam padrões quando inválidas',()=>{
  const valid=core.readMapPreferences({appearance:'ambient',theme:'day',brightness:70,markerSize:'bold',showGrid:true,showMarkers:false});
  assert.equal(valid.brightness,70);assert.equal(valid.markerSize,'bold');assert.equal(valid.showGrid,true);assert.equal(valid.showMarkers,false);
  const invalid=core.readMapPreferences({appearance:'unknown',theme:'invalid',brightness:10000,markerSize:'huge',showGrid:'sim',showMarkers:null});
  assert.deepEqual(plain(invalid),plain(core.defaultMapPreferences()));
  assert.deepEqual(plain(core.readMapPreferences(null)),plain(core.defaultMapPreferences()));
});
