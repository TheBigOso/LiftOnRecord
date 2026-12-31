/**
 * The small part of XML that the history files need (GYM-429, GYM-430): elements, attributes and text. A file from
 * outside is never trusted: a document type, where outside entities would come from, is refused, and only the five
 * built in entities and character numbers are read.
 */

export type XmlNode = { name: string; attributes: Record<string, string>; children: XmlNode[]; text: string };

const named: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/** Text safe inside an element or an attribute. Control characters, which XML can't hold, are left out. */
export function escapeXml(text: string): string {
  return (
    text
       
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
      // Half of a two part character, which is not text on its own.
      .replace(/[\ud800-\udbff][\udc00-\udfff]|[\ud800-\udfff]/g, (found) => (found.length === 2 ? found : ''))
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/[\t\n\r]/g, (found) => `&#${found.charCodeAt(0)};`)
  );
}

function plain(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (whole, code: string) => {
    if (code[0] !== '#') return named[code] ?? whole;
    const value = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : '';
  });
}

/** The name without its prefix: Excel files may write `x:row` for `row`. */
const bare = (name: string) => name.slice(name.indexOf(':') + 1);

/** Reads a whole document, or throws. */
export function parseXml(source: string): XmlNode {
  const root: XmlNode = { name: '', attributes: {}, children: [], text: '' };
  const open: XmlNode[] = [root];
  let at = source.charCodeAt(0) === 0xfeff ? 1 : 0;
  const until = (end: string, from: number) => {
    const found = source.indexOf(end, from);
    if (found < 0) throw new Error('XML ends too early');
    return found;
  };
  while (at < source.length) {
    const top = open[open.length - 1];
    if (source[at] !== '<') {
      const next = source.indexOf('<', at);
      const end = next < 0 ? source.length : next;
      if (open.length > 1) top.text += plain(source.slice(at, end));
      else if (source.slice(at, end).trim()) throw new Error('XML has text outside its elements');
      at = end;
    } else if (source.startsWith('<!--', at)) {
      at = until('-->', at + 4) + 3;
    } else if (source.startsWith('<![CDATA[', at)) {
      const end = until(']]>', at + 9);
      top.text += source.slice(at + 9, end);
      at = end + 3;
    } else if (source.startsWith('<?', at)) {
      at = until('?>', at + 2) + 2;
    } else if (source.startsWith('<!', at)) {
      throw new Error('XML with a document type is not read');
    } else if (source.startsWith('</', at)) {
      const end = until('>', at);
      if (open.length < 2 || top.name !== bare(source.slice(at + 2, end).trim())) throw new Error('XML elements do not match');
      open.pop();
      at = end + 1;
    } else {
      const tag = /<([^\s/>=<"']+)((?:\s+[^\s=/>"'<]+\s*=\s*(?:"[^"<]*"|'[^'<]*'))*)\s*(\/?)>/y;
      tag.lastIndex = at;
      const found = tag.exec(source);
      if (!found) throw new Error('XML element can not be read');
      const node: XmlNode = { name: bare(found[1]), attributes: {}, children: [], text: '' };
      for (const [, name, value] of found[2].matchAll(/([^\s=]+)\s*=\s*("[^"]*"|'[^']*')/g)) node.attributes[bare(name)] = plain(value.slice(1, -1));
      top.children.push(node);
      if (!found[3]) open.push(node);
      if (open.length > 50) throw new Error('XML is too deep');
      at = tag.lastIndex;
    }
  }
  if (open.length !== 1 || root.children.length !== 1) throw new Error('XML is not one whole document');
  return root.children[0];
}

export const childrenOf = (node: XmlNode | undefined, name: string): XmlNode[] => node?.children.filter((child) => child.name === name) ?? [];
