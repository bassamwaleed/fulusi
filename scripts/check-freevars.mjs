// Static guard for the task-5 module split: every identifier a module uses must
// be imported, declared locally, or a known browser/global. Catches the kind of
// breakage where a split file still references a helper that stayed behind.
import * as acorn from 'acorn';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.argv[2] || 'src');
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p);
    else if (p.endsWith('.js')) files.push(p);
  }
})(ROOT);

const GLOBALS = new Set(['window', 'document', 'localStorage', 'sessionStorage', 'console', 'navigator', 'location', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'fetch', 'Promise', 'Math', 'JSON', 'Date', 'Number', 'String', 'Boolean', 'Array', 'Object', 'Set', 'Map', 'RegExp', 'Error', 'parseInt', 'parseFloat', 'isNaN', 'isFinite', 'encodeURIComponent', 'decodeURIComponent', 'Intl', 'URL', 'URLSearchParams', 'Blob', 'FileReader', 'Image', 'Audio', 'CustomEvent', 'Event', 'MutationObserver', 'IntersectionObserver', 'crypto', 'structuredClone', 'alert', 'confirm', 'prompt', 'performance', 'history', 'screen', 'matchMedia', 'getComputedStyle', 'Notification', 'indexedDB', 'globalThis', 'undefined', 'NaN', 'Infinity', 'Symbol', 'WeakMap', 'WeakSet', 'Proxy', 'Reflect', 'AbortController', 'TextEncoder', 'TextDecoder', 'btoa', 'atob', 'queueMicrotask', 'requestIdleCallback', 'caches', 'self', 'top', 'parent', 'frames', 'WebSocket', 'FormData', 'Headers', 'Request', 'Response', 'Element', 'HTMLElement', 'Node', 'NodeList', 'DOMParser', 'XMLHttpRequest', 'Function', 'eval', 'Int8Array', 'Uint8Array', 'Float32Array', 'BigInt', 'process', '__APPVER__', 'addEventListener', 'removeEventListener', 'dispatchEvent', 'scrollTo', 'scrollBy', 'innerWidth', 'innerHeight', 'File', 'FileList', 'NodeFilter', 'arguments', 'AudioContext', 'speechSynthesis', 'SpeechRecognition', 'webkitSpeechRecognition']);

const problems = [];
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  let ast;
  try { ast = acorn.parse(src, { ecmaVersion: 2023, sourceType: 'module', locations: true }); }
  catch (e) { problems.push(f + ': parse error ' + e.message); continue; }
  const declared = new Set();
  const refs = new Map();
  const addPattern = (p) => {
    if (!p) return;
    if (p.type === 'Identifier') declared.add(p.name);
    else if (p.type === 'ObjectPattern') p.properties.forEach((q) => addPattern(q.type === 'RestElement' ? q.argument : q.value));
    else if (p.type === 'ArrayPattern') p.elements.forEach(addPattern);
    else if (p.type === 'AssignmentPattern') addPattern(p.left);
    else if (p.type === 'RestElement') addPattern(p.argument);
  };
  (function decl(node) {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'ImportDeclaration') node.specifiers.forEach((s) => declared.add(s.local.name));
    else if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression') {
      if (node.id) declared.add(node.id.name);
      node.params.forEach(addPattern);
    } else if (node.type === 'ClassDeclaration') { if (node.id) declared.add(node.id.name); }
    else if (node.type === 'VariableDeclarator') addPattern(node.id);
    else if (node.type === 'CatchClause') addPattern(node.param);
    for (const k of Object.keys(node)) {
      if (k === 'loc' || k === 'start' || k === 'end') continue;
      const v = node[k];
      if (Array.isArray(v)) v.forEach((c) => c && typeof c.type === 'string' && decl(c));
      else if (v && typeof v.type === 'string') decl(v);
    }
  })(ast);
  (function collect(node, parent, key) {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'Identifier') {
      const memberProp = parent && ((parent.type === 'MemberExpression' && key === 'property' && !parent.computed) || (parent.type === 'Property' && key === 'key' && !parent.computed) || (parent.type === 'MethodDefinition' && key === 'key'));
      const declName = parent && ((parent.type === 'VariableDeclarator' && key === 'id') || ((parent.type === 'FunctionDeclaration' || parent.type === 'FunctionExpression' || parent.type === 'ClassDeclaration') && key === 'id') || parent.type.startsWith('Import') || parent.type === 'ExportSpecifier' || parent.type === 'LabeledStatement' || parent.type === 'BreakStatement' || parent.type === 'ContinueStatement');
      if (!memberProp && !declName && !refs.has(node.name)) refs.set(node.name, node.loc.start.line);
      return;
    }
    for (const k of Object.keys(node)) {
      if (k === 'loc' || k === 'start' || k === 'end') continue;
      const v = node[k];
      if (Array.isArray(v)) v.forEach((c) => collect(c, node, k));
      else if (v && typeof v.type === 'string') collect(v, node, k);
    }
  })(ast, null, null);
  const free = [...refs.entries()].filter(([n]) => !declared.has(n) && !GLOBALS.has(n));
  if (free.length) problems.push(f + ': ' + free.map(([n, l]) => n + '@' + l).join(', '));
}
if (problems.length) { console.log(problems.join('\n')); process.exitCode = 1; }
else console.log('check-freevars: clean (' + files.length + ' files)');
