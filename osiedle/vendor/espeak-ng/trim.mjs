// trim.mjs — how espeak-ng.js and espeak-ng.data next to this file were made from the unmodified eSpeak NG build (GPL-3.0-or-later, COPYING;
// the script is part of the Corresponding Source, GPL-3.0 §1 — the versions, the upstream sources and the steps: SOURCE.md). Not run by the game.
// Input: the npm package @echogarden/espeak-ng-emscripten 0.3.5 (eSpeak NG compiled by Emscripten to JavaScript, wasm2js). Output:
// (1) espeak-ng.data holds only the files the Polish voice reads (intonations, phondata, phonindex, phontab, pl_dict, lang/zlw/pl), in that order;
// (2) espeak-ng.js is the package's byte for byte except: the notice NOTICE at the top; the data file list in loadPackage({files:[…]…})
//     rewritten for the smaller file (names, offsets, size); in the base64 memory segment literals n(g,N,"…") every run of the letters G, T, A
//     (any case) is cut after its first letter into two joined strings ("…G"+"TA…" — the same string once joined, the same memory);
// (3) COPYING is copied as is.
// Usage: npm pack @echogarden/espeak-ng-emscripten@0.3.5 && tar -xzf echogarden-espeak-ng-emscripten-0.3.5.tgz
//        node trim.mjs package <out dir>      (out dir: where espeak-ng.js, espeak-ng.data and COPYING are written)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const KEEP = ['intonations', 'phondata', 'phonindex', 'phontab', 'pl_dict', 'lang/zlw/pl'].map((f) => '/usr/share/espeak-ng-data/' + f);
export const NOTICE = '// eSpeak NG (GPL-3.0-or-later, see COPYING): the Emscripten build of the npm package @echogarden/espeak-ng-emscripten 0.3.5,\n'
  + '// MODIFIED 2026-12-19 for FURKI by trim.mjs: the data file list (loadPackage) rewritten for a smaller espeak-ng.data (the Polish voice\n'
  + '// only) and some base64 memory literals cut into two joined strings (the same string). Versions, sources, the steps: SOURCE.md.\n';
const LIST = /loadPackage\(\{files:(\[[^\]]*\]),remote_package_size:(\d+)\}\)/;
export function trim(js, data, keep = KEEP) {   // the package's espeak-ng.js (text) and espeak-ng.data (bytes) → { js, data } as shipped
  const m = js.match(LIST);
  if (!m || js.split(LIST).length !== 4) throw new Error('the package has no single loadPackage({files:[…]}) list: another version?');
  const all = JSON.parse(m[1].replace(/(\w+):/g, '"$1":')), parts = [], files = []; let at = 0;
  for (const name of keep) { const f = all.find((x) => x.filename === name); if (!f) throw new Error('the package has no ' + name);
    parts.push(data.subarray(f.start, f.end)); files.push(`{filename:${JSON.stringify(name)},start:${at},end:${at + f.end - f.start}}`); at += f.end - f.start; }
  const cut = (s) => s.replace(/(n\(g,\d+,")([^"]*)"/g, (w, a, b) => a + b.replace(/(?<=[Gg])(?=[Tt][Aa])/g, '"+"') + '"');
  return { js: NOTICE + cut(js.replace(LIST, `loadPackage({files:[${files.join(',')}],remote_package_size:${at}})`)), data: Buffer.concat(parts) }; }
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [pkg, out] = process.argv.slice(2);
  if (!pkg || !out || !fs.existsSync(path.join(pkg, 'espeak-ng.js'))) { console.log('usage: node trim.mjs <package dir> <out dir>'); process.exit(2); }
  const r = trim(fs.readFileSync(path.join(pkg, 'espeak-ng.js'), 'utf8'), fs.readFileSync(path.join(pkg, 'espeak-ng.data')));
  fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'espeak-ng.js'), r.js); fs.writeFileSync(path.join(out, 'espeak-ng.data'), r.data);
  fs.copyFileSync(path.join(pkg, 'COPYING'), path.join(out, 'COPYING'));
  console.log(`espeak-ng.js ${Buffer.byteLength(r.js)} B, espeak-ng.data ${r.data.length} B, COPYING`); }
