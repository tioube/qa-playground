/* =====================================================================
   Lightweight Single-Pass Syntax Highlighter (Light Theme, Zero Deps)
   Supports: ts/js, py, bash/sh, json, yaml, ini, and auto-detection.
   All output is HTML-escaped token-by-token (XSS-safe).
   ===================================================================== */
(function () {
  'use strict';

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));

  const span = (cls, text) => `<span class="tok-${cls}">${esc(text)}</span>`;

  const KW_TS = new Set([
    'import', 'from', 'export', 'default', 'const', 'let', 'var', 'function',
    'async', 'await', 'return', 'for', 'of', 'in', 'if', 'else', 'try', 'catch',
    'finally', 'throw', 'new', 'class', 'constructor', 'private', 'public',
    'readonly', 'this', 'true', 'false', 'null', 'undefined', 'typeof', 'void',
  ]);

  const KW_PY = new Set([
    'import', 'from', 'as', 'def', 'class', 'return', 'for', 'in', 'if', 'elif',
    'else', 'with', 'try', 'except', 'finally', 'raise', 'assert', 'lambda',
    'pass', 'and', 'or', 'not', 'is', 'True', 'False', 'None', 'self', 'async', 'await',
  ]);

  const TYPES = new Set([
    'Page', 'Browser', 'BrowserContext', 'Locator', 'APIRequestContext',
    'Buffer', 'Promise', 'RegExp', 'Error', 'string', 'number', 'boolean', 'str', 'int',
    'LoginPage', 'ShopPage', 'CheckoutPage', 'AdminPage',
  ]);

  function detectLang(code, hint) {
    if (hint && hint !== 'auto') return hint;
    const s = String(code || '').trim();
    if (/^[\[{]/.test(s) && /"[^"]+"\s*:/.test(s)) return 'json';
    if (/^\[pytest\]/m.test(s)) return 'ini';
    if (/^(name:|on:|jobs:)/m.test(s)) return 'yaml';
    if (/^(\$\s|npm |npx |pytest|playwright |python3? |pip |mkdir |cd |source |git |PWDEBUG=)/m.test(s)) return 'bash';
    if (/^\s*(def |from .+ import |@pytest|class \w+:)/m.test(s)) return 'py';
    return 'ts';
  }

  function highlightCode(raw, langHint = 'auto') {
    const src = String(raw ?? '');
    const lang = detectLang(src, langHint);

    if (lang === 'bash' || lang === 'sh') {
      return src.split('\n').map((line) => {
        if (/^\s*#/.test(line)) return span('cmt', line);
        if (/^\s*✔/.test(line)) return span('ok', line);
        const re = /(#.*$)|("[^"]*"|'[^']*')|(--?[a-zA-Z0-9_-]+)|(\b(?:npm|npx|node|pytest|playwright|python3?|pip|mkdir|cd|source|git|curl)\b)|(\$)/g;
        let out = '', last = 0, m;
        while ((m = re.exec(line)) !== null) {
          if (m.index > last) out += esc(line.slice(last, m.index));
          if (m[1]) out += span('cmt', m[1]);
          else if (m[2]) out += span('str', m[2]);
          else if (m[3]) out += span('prop', m[3]);
          else if (m[4]) out += span('fn', m[4]);
          else if (m[5]) out += span('op', m[5]);
          last = re.lastIndex;
        }
        return out + esc(line.slice(last));
      }).join('\n');
    }

    if (lang === 'ini' || lang === 'yaml') {
      return src.split('\n').map((line) => {
        if (/^\s*#/.test(line)) return span('cmt', line);
        if (/^\s*\[[^\]]+\]\s*$/.test(line)) return span('type', line);
        const kv = line.match(/^(\s*-?\s*)([a-zA-Z0-9_.-]+)(\s*[:=]\s*)(.*)$/);
        if (kv) {
          const val = kv[4];
          const valHtml = /^\s*["'].*["']\s*$/.test(val)
            ? span('str', val)
            : /^\s*\d+\s*$/.test(val)
            ? span('num', val)
            : highlightInline(val, 'bash');
          return esc(kv[1]) + span('prop', kv[2]) + span('op', kv[3]) + valHtml;
        }
        return esc(line);
      }).join('\n');
    }

    if (lang === 'json') {
      const re = /("(?:\\.|[^"\\])*")\s*:|("(?:\\.|[^"\\])*")|(\b(?:true|false|null)\b)|(-?\b\d+(?:\.\d+)?\b)/g;
      let out = '', last = 0, m;
      while ((m = re.exec(src)) !== null) {
        if (m.index > last) out += esc(src.slice(last, m.index));
        if (m[1]) out += span('prop', m[1]) + span('op', ':');
        else if (m[2]) out += span('str', m[2]);
        else if (m[3]) out += span('kw', m[3]);
        else if (m[4]) out += span('num', m[4]);
        last = re.lastIndex;
      }
      return out + esc(src.slice(last));
    }

    // TypeScript / JavaScript / Python single-pass tokenizer
    const kwSet = lang === 'py' ? KW_PY : KW_TS;
    const re = lang === 'py'
      ? /(#.*$)|("""[\s\S]*?"""|'''[\s\S]*?'''|f?"(?:\\.|[^"\\])*"|f?'(?:\\.|[^'\\])*'|r"(?:\\.|[^"\\])*")|(@[a-zA-Z_][\w.]*)|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_]\w*\b)(?=\s*\()|(\b[a-zA-Z_]\w*\b)/gm
      : /(\/\/.*$|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\/(?:\\.|[^/\n\\])+\/[gimsuy]*)|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_$][\w$]*\b)(?=\s*\()|(\b[a-zA-Z_$][\w$]*\b)|(=>)/gm;

    let out = '', last = 0, m;
    while ((m = re.exec(src)) !== null) {
      if (m.index > last) out += esc(src.slice(last, m.index));
      if (lang === 'py') {
        if (m[1]) out += span('cmt', m[1]);
        else if (m[2]) out += span('str', m[2]);
        else if (m[3]) out += span('prop', m[3]);
        else if (m[4]) out += span('num', m[4]);
        else if (m[5]) out += kwSet.has(m[5]) ? span('kw', m[5]) : span('fn', m[5]);
        else if (m[6]) {
          if (kwSet.has(m[6])) out += span('kw', m[6]);
          else if (TYPES.has(m[6])) out += span('type', m[6]);
          else out += esc(m[6]);
        }
      } else {
        if (m[1]) out += span('cmt', m[1]);
        else if (m[2]) out += span('str', m[2]);
        else if (m[3]) out += span('prop', m[3]);
        else if (m[4]) out += span('num', m[4]);
        else if (m[5]) out += kwSet.has(m[5]) ? span('kw', m[5]) : span('fn', m[5]);
        else if (m[6]) {
          if (kwSet.has(m[6])) out += span('kw', m[6]);
          else if (TYPES.has(m[6])) out += span('type', m[6]);
          else out += esc(m[6]);
        } else if (m[7]) out += span('op', m[7]);
      }
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  function highlightInline(text, lang) {
    return highlightCode(text, lang);
  }

  window.SyntaxHL = { highlight: highlightCode, detectLang };
})();
