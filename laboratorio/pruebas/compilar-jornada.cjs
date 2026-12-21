// Compila el calendario y las partidas con el contenido oficial, sin peticiones de JSON.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),bank=path.join(root,'temporadas','01');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const manifest=JSON.parse(fs.readFileSync(path.join(bank,'manifest.json'),'utf8'));
const files=Object.fromEntries(fs.readdirSync(bank).filter(f=>f.endsWith('.json')&&f!=='manifest.json').sort().map(f=>[f,JSON.parse(fs.readFileSync(path.join(bank,f),'utf8'))]));
assert.equal(Object.keys(files).length,12);assert.equal(Object.values(files).flat().length,642);assert.equal(Object.keys(manifest.assignments).length,618);
for(const [k,a] of Object.entries(manifest.assignments)){const rows=files[a.file]?.filter(x=>x.id===a.id);assert.equal(rows?.length,1,'Asignación sin registro: '+k);const [,g,p]=k.split('/');assert.equal(rows[0].juego,g);assert.equal(rows[0].variante==='plus',p==='plus');}
const data=full=>'const FX_TEMPORADA_01='+JSON.stringify(full?{manifest,files}:{manifest}).replace(/</g,'\\u003c')+';\n';
const sources=['contratos.js','validador.js','vistas.js','vistas-v2.js','v2/emergencia.js','v2/validar.js','temporada.js','jugar-final.js'];
const join=names=>names.map(f=>'/* '+f+' */\n'+read(f)).join('\n;\n');
const runtime=data(true)+join(sources),calendar=data(false)+join(['iconos.js','temporada.js','diario-final.js']);
// En scripts inline, las secuencias </script> contenidas en las plantillas son cadenas JS.
// Escapar la barra preserva su valor al construir el srcdoc, evitando cerrar el script exterior.
const inline=s=>'<script>\n'+s.replace(/<\/script/gi,'<\\/script')+'\n</script>';
for(const [file,code] of [['jugar.html',runtime],['index.html',calendar]]){const html=read(file),re=/<!-- FX_BUILD_START -->[\s\S]*?<!-- FX_BUILD_END -->/;assert.ok(re.test(html));fs.writeFileSync(path.join(root,file),html.replace(re,()=>`<!-- FX_BUILD_START -->${inline(code)}<!-- FX_BUILD_END -->`));}
// Compatibilidad para pestañas antiguas que aún referencian el bundle de v4.20.
fs.writeFileSync(path.join(root,'jornada-420.js'),runtime+'\n');
console.log('OK: compilación con 12 archivos, 642 registros y 618 asignaciones.');
