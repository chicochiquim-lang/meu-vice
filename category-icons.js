/* Original vector pictograms for Meu Vice. No third-party icon assets. */
const iconPaths={
pin:'M12 21s7-7 7-12A7 7 0 0 0 5 9c0 5 7 12 7 12Z M9 9a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
shirt:'M8 4 3 7l3 5 2-1v9h8v-9l2 1 3-5-5-3c0 4-8 4-8 0Z',
shoe:'M4 6h5l2 6 4 2h5v5H3V9Z M11 12l-3 2 M14 14l-2 2 M3 17h17',
tie:'m10 3 4 0-1 4 3 11-4 3-4-3 3-11Z',
sun:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
car:'m4 10 2-6h12l2 6 M3 10h18v8H3Z M6 18v3 M18 18v3 M6 13h2 M16 13h2',
gun:'M3 5h18v6h-9l-3 9H5l2-9H3Z M13 11v4h-3 M17 5v6',
paw:'M8 13c-5 5-3 9 1 7l3-1 3 1c4 2 6-2 1-7-2-3-6-3-8 0Z M5 6a2 3 0 1 0 0 .1 M10 3a2 3 0 1 0 0 .1 M16 3a2 3 0 1 0 0 .1 M21 6a2 3 0 1 0 0 .1',
rock:'m4 9 6-6 8 2 3 10-6 6-11-4Z M10 3l2 8-8-2 M12 11l3 10 M12 11l9 4',
bird:'M4 9h7l4-5 4 1v3l-4 2-1 5H8l-4-6Z M10 15v6 M14 15l3 6 M17 5h.1',
box:'m3 7 9-4 9 4v11l-9 4-9-4Z M3 7l9 4 9-4 M12 11v11 M7 5l9 4',
coin:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M15 7h-4a3 3 0 0 0 0 6h2a2 2 0 0 1 0 4H9 M12 5v14',
paint:'M4 8h16v10H4Z M6 5h12v3 M8 3v2 M12 3v2 M16 3v2 M8 12l3 3 5-4',
water:'M3 7c3-4 6 4 9 0s6 4 9 0 M3 13c3-4 6 4 9 0s6 4 9 0 M3 19c3-4 6 4 9 0s6 4 9 0',
scan:'M8 3H3v5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5 M7 12h10 M12 7v10',
book:'M12 6C8 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-6-1-10 2Z M12 6v15',
watch:'M9 6V2h6v4 M9 18v4h6v-4 M7 6h10v12H7Z M12 8v4l3 2',
music:'M9 17V5l11-2v12 M9 17c-8-5-8 8 0 3v-3 M20 15c-8-5-8 8 0 3v-3',
treasure:'M3 10V6h18v4 M2 10h20v10H2Z M10 10v5h4v-5 M6 6v4 M18 6v4',
lotus:'M12 19C3 19 2 15 3 10c5 0 7 3 9 9 2-6 4-9 9-9 1 5 0 9-9 9Z M12 19C5 13 9 7 12 3c3 4 7 10 0 16Z',
cards:'M7 5h13v16H7Z M4 17H2V2h13v2 M13 9l3 4-3 4-3-4Z',
jump:'M3 18h6l12-9 M4 21h17 M14 3h7v6 M15 9l6-6',
bridge:'M2 18h20 M3 18V6 M21 18V6 M3 7c4 9 14 9 18 0 M7 12v6 M12 14v4 M17 12v6',
plane:'m3 12 7-3V4l2-2 2 2v5l7 3v3l-7-2v5l3 2v2l-5-1-5 1v-2l3-2v-5l-7 2Z',
parachute:'M3 11a9 9 0 0 1 18 0H3Z M3 11l9 9 9-9 M8 11l4 9 4-9 M9 20h6',
drone:'M8 8h8v8H8Z M8 8 4 4 M16 8l4-4 M8 16l-4 4 M16 16l4 4 M2 2h4v4H2Z M18 2h4v4h-4Z M2 18h4v4H2Z M18 18h4v4h-4Z',
flag:'M4 22V3h16v11H4 M8 3v4h4V3 M12 7v4h4V7 M16 3v4h4 M4 7v4h4V7',
question:'M8 8a4 4 0 1 1 7 3l-3 2v2 M12 19h.1 M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20',
ball:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M3 12h18 M12 3v18 M6 5c8 4 8 10 0 14 M18 5c-8 4-8 10 0 14',
pool:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7a3 2 0 1 0 0 4 3 2 0 0 0 0-4 M12 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
arcade:'M6 3h12v9l3 9H3l3-9Z M8 6h8v5H8Z M7 17h4 M9 15v4 M15 16h.1 M17 18h.1',
fish:'M3 12c5-9 12-9 17 0-5 9-12 9-17 0Z M3 12l-2-4v8Z M14 8v8 M17 11h.1',
target:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10 M12 10v4 M10 12h4',
weights:'M3 7v10 M6 4v16 M6 12h12 M18 4v16 M21 7v10',
golf:'M8 21V3l11 4-11 4 M3 21h12 M17 19h.1',
safe:'M3 3h18v18H3Z M6 6h12v12H6Z M12 9v6 M9 12h6 M18 8h3 M18 16h3',
atm:'M4 3h16v18H4Z M7 6h10v6H7Z M7 16h10 M10 16v3 M14 16v3',
bank:'m2 8 10-6 10 6H2Z M4 11v7 M9 11v7 M15 11v7 M20 11v7 M2 21h20',
diamond:'m3 8 5-5h8l5 5-9 13Z M3 8h18 M8 3l4 18 4-18',
cash:'M2 6h20v13H2Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M5 9h1 M18 16h1',
skull:'M6 15a8 8 0 1 1 12 0v5H6Z M9 17v3 M15 17v3 M8 9v3 M16 9v3 M11 14h2',
person:'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M4 22v-4c0-8 16-8 16 0v4',
glass:'M3 3h18L12 13 3 3Z M12 13v8 M7 21h10',
cup:'M4 6h12v12H4Z M16 8h4v7h-4 M2 21h16 M7 2v2 M12 2v2',
burger:'M3 9c0-9 18-9 18 0H3Z M2 13h20 M4 17h16v4H4Z',
shop:'M3 9h18l-2-6H5Z M3 9c0 4 5 4 5 0 0 4 8 4 8 0 0 4 5 4 5 0 M4 13v8h16v-8 M10 15h4v6',
bottle:'M9 2h6v5l3 4v10H6V11l3-4Z M6 13h12 M9 2v3h6',
device:'M3 4h18v13H3Z M12 17v4 M7 21h10 M6 7h12',
scissors:'M8 9 20 21 M8 15 20 3 M5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M5 13a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
pen:'m4 20 2-7L17 2l5 5-11 11-7 2Z M14 5l5 5 M6 13l5 5',
fuel:'M4 3h10v18H3 M6 6h6v6H6Z M14 10h3v7c0 4 4 4 4 0V7l-3-3 M18 4v5h3',
bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
wrench:'M21 3a6 6 0 0 1-8 8l-9 10-3-3 10-9a6 6 0 0 1 8-8l-4 4 3 3 3-5Z',
wash:'M4 13h16v7H4Z M6 13l2-4h8l2 4 M6 16h2 M16 16h2 M5 2v3 M12 2v3 M19 2v3',
garage:'m3 9 9-6 9 6v12H3Z M6 21V11h12v10 M6 15h12 M6 18h12',
train:'M6 3h12v14H6Z M8 6h8v6H8Z M8 17l-3 5 M16 17l3 5 M7 20h10 M9 15h.1 M15 15h.1',
boat:'m3 13 9-3 9 3-3 6H6Z M6 12V6h12v6 M12 6V2 M3 22c3-3 6 3 9 0s6 3 9 0',
bus:'M5 3h14v16H5Z M5 8h14 M12 3v10 M5 13h14 M7 16h.1 M17 16h.1 M7 19v3 M17 19v3',
building:'M4 21V3h16v18 M2 21h20 M8 7h1 M15 7h1 M8 11h1 M15 11h1 M10 21v-6h4v6',
camera:'M3 7h5l2-3h5l2 3h4v14H3Z M12 10a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
medical:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
home:'m2 11 10-9 10 9 M5 9v12h14V9 M10 21v-7h4v7',
anchor:'M12 8v13 M9 5a3 3 0 1 0 6 0 3 3 0 0 0-6 0 M5 12H2v4 M19 12h3v4 M2 12c0 12 20 12 20 0 M8 11h8'
};
const categoryVisuals={};
function assignIcons(keys,glyph,color){for(const key of keys.split(' '))categoryVisuals[key]={glyph,color}}
assignIcons('casual-street sportswear thrift','shirt','#7660db');assignIcons('formal','tie','#7660db');assignIcons('souvenir-swimwear','sun','#7660db');assignIcons('footwear','shoe','#7660db');
assignIcons('car-meets standout-vehicles contact-cars','car','#d44a76');assignIcons('easter-eggs random-events','question','#9559e4');assignIcons('unique-weapons gun-stores','gun','#d75951');assignIcons('rare-animals','paw','#28a68b');
assignIcons('meteorites','rock','#d2a432');assignIcons('cocaine-flamingos','bird','#d2a432');assignIcons('scoop-containers','box','#d2a432');assignIcons('doubloons','coin','#d2a432');assignIcons('ahol-street-art murals','paint','#d2a432');assignIcons('underwater','water','#319db3');assignIcons('waink-scans','scan','#d2a432');assignIcons('reading style-magazines tattoo-magazines book-swaps','book','#d2a432');assignIcons('luxury-watches','watch','#d2a432');assignIcons('playlists','music','#d2a432');assignIcons('kenton-treasures','treasure','#d2a432');assignIcons('meditations','lotus','#47b493');
for(const key of Object.keys(categoryPT).filter(k=>k.startsWith('cards-')))categoryVisuals[key]={glyph:'cards',color:'#d2a432'};
assignIcons('stunt-jumps','jump','#e57830');assignIcons('under-the-bridge','bridge','#e57830');assignIcons('knife-flights airports','plane','#e57830');assignIcons('base-jumps','parachute','#e57830');assignIcons('drone-races','drone','#e57830');assignIcons('races race-challenges','flag','#e57830');
assignIcons('basketball','ball','#e57830');assignIcons('pool','pool','#6470de');assignIcons('arcade','arcade','#6470de');assignIcons('fishing','fish','#319db3');assignIcons('shooting-ranges','target','#d75951');assignIcons('gyms','weights','#e57830');assignIcons('golf mini-golf','golf','#28a68b');
assignIcons('safes','safe','#d2a432');assignIcons('towable-atms atms','atm','#6470de');assignIcons('banks','bank','#d2a432');assignIcons('jewelry-stores','diamond','#d2a432');assignIcons('payday-loans pawn-shops','cash','#d2a432');assignIcons('illegal-operations criminal-compounds','skull','#d75951');assignIcons('contacts','person','#9559e4');
assignIcons('bars-clubs','glass','#9559e4');assignIcons('cafes','cup','#b98b56');assignIcons('fast-food street-food','burger','#dfaa35');assignIcons('convenience-stores','shop','#28a68b');assignIcons('liquor-stores','bottle','#9559e4');assignIcons('electronics','device','#6470de');assignIcons('barbers','scissors','#6470de');assignIcons('tattoos','pen','#6470de');assignIcons('gas-stations','fuel','#6470de');assignIcons('ev-chargers','bolt','#28a68b');assignIcons('mod-shops pay-n-spray','wrench','#d44a76');assignIcons('car-washes','wash','#319db3');assignIcons('garages','garage','#d44a76');assignIcons('train-stations','train','#6470de');assignIcons('ferry-terminals','boat','#319db3');assignIcons('bus-stops','bus','#6470de');assignIcons('landmark-named landmark-real landmark-unnamed','building','#677787');assignIcons('sights','camera','#28a68b');assignIcons('public-services','medical','#d75951');assignIcons('safehouses','home','#e57830');assignIcons('marinas','anchor','#319db3');assignIcons('personal','pin','#319db3');
function categorySymbol(category){const visual=categoryVisuals[category]||categoryVisuals.personal,span=el('span',null,'categorySymbol');span.style.setProperty('--category-color',visual.color);span.setAttribute('aria-hidden','true');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',iconPaths[visual.glyph]);svg.append(path);span.append(svg);return span}
function locationIcon(i,entry,selected){const symbol=categorySymbol(i.category);symbol.classList.add('poiSymbol');if(entry?.done)symbol.classList.add('poiDone');if(selected)symbol.classList.add('poiSelected');if(entry?.done){symbol.append(el('b','✓','poiStatus'))}if(entry?.favorite){symbol.append(el('b','★','poiFavorite'))}return L.divIcon({className:'poiMarker',html:symbol,iconSize:[30,36],iconAnchor:[15,34],tooltipAnchor:[0,-29]})}
