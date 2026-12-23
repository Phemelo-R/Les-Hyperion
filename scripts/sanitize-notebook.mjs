import { parseFragment, serialize } from 'parse5';

// Notebook markdown and saved HTML output are data, not executable website code.
const elements = new Set(
  'a abbr b blockquote br button caption code dd del details div dl dt em figcaption figure h1 h2 h3 h4 h5 h6 hr i img kbd li ol p pre s samp section small span strong sub summary sup table tbody td th thead tfoot tr u ul var'.split(' '),
);
const discard = new Set(
  'script style iframe frame frameset object embed applet base meta link form input textarea select option template svg math noscript'.split(' '),
);
const attributes = new Set(
  'alt class id title width height align colspan rowspan scope start open loading role aria-label aria-hidden aria-pressed type'.split(' '),
);

function safeUrl(value, image) {
  const compact = value.replace(/[\u0000-\u0020\u007f-\u009f]/g, '');
  if (!compact || compact.startsWith('//') || compact.startsWith('\\')) return false;
  if (image && /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(compact))
    return true;
  // Reject active schemes, including schemes obfuscated by whitespace.
  if (/^[a-z][a-z0-9+.-]*:/i.test(compact))
    return /^https?:\/\//i.test(compact) || (!image && /^mailto:/i.test(compact));
  return true;
}

export function sanitizeNotebookHtml(html) {
  const fragment = parseFragment(html);
  const clean = (parent) => {
    const children = [];
    for (const node of parent.childNodes || []) {
      if (node.nodeName === '#text') {
        children.push(node);
        continue;
      }
      if (!node.tagName || node.namespaceURI !== 'http://www.w3.org/1999/xhtml' || discard.has(node.tagName))
        continue;
      clean(node);
      if (!elements.has(node.tagName)) {
        for (const child of node.childNodes || []) {
          child.parentNode = parent;
          children.push(child);
        }
        continue;
      }
      node.attrs = (node.attrs || []).filter(({ name, value, namespace }) => {
        if (namespace) return false;
        if (name === 'href' && node.tagName === 'a') return safeUrl(value, false);
        if (name === 'src' && node.tagName === 'img') return safeUrl(value, true);
        return attributes.has(name);
      });
      if (node.tagName === 'button') {
        node.attrs = node.attrs.filter(({ name }) => name !== 'type');
        node.attrs.push({ name: 'type', value: 'button' });
      }
      children.push(node);
    }
    parent.childNodes = children;
  };
  clean(fragment);
  return serialize(fragment);
}

// Read heading labels as text nodes, never by removing HTML tags with a
// regular expression. The HTML parser also decodes character references.
// Callers escape this plain text at the point it is written to HTML.
export function notebookHeadingText(html) {
  const fragment = parseFragment(sanitizeNotebookHtml(html));
  const readText = (node) =>
    node.nodeName === '#text'
      ? node.value
      : (node.childNodes || []).map(readText).join('');
  return readText(fragment);
}
