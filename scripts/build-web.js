const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const modules = new Map();
function add(file) {
  file = path.resolve(file);
  const id = path.relative(root, file).replace(/\\/g, '/').replace(/\.ts$/, '');
  if (modules.has(id)) return id;
  const source = fs.readFileSync(file, 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
  modules.set(id, output);
  for (const match of output.matchAll(/require\("(\.[^"]+)"\)/g)) add(path.resolve(path.dirname(file), match[1] + '.ts'));
  return id;
}
const entry = add(path.join(root, 'web/creator.ts'));
const definitions = [...modules].map(([id, code]) => `${JSON.stringify(id)}: function(require, module, exports) {\n${code}\n}`).join(',\n');
const bundle = `(function(){\nconst modules = {${definitions}};\nconst cache = {};\nfunction load(id) { if (cache[id]) return cache[id].exports; const module = cache[id] = {exports:{}}; modules[id](function(name) { const parts = id.split('/'); parts.pop(); for (const part of name.split('/')) { if (part === '..') parts.pop(); else if (part !== '.') parts.push(part); } return load(parts.join('/')); }, module, module.exports); return module.exports; }\nload(${JSON.stringify(entry)});\n})();\n`;
fs.writeFileSync(path.join(root, 'web/create/creator.js'), bundle);
