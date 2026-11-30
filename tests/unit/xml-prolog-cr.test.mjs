// Firefox on Windows serializes an XML document with the platform's line break after the declaration (CR LF). The CR step in
// XmlUtils.serialize (a CR inside a value must survive, so it is written as &#13;) used to turn that one into "&#13;" too, which is
// not well-formed outside the root element: every save from that browser wrote a file nobody could open (issue 289).
// The stand-ins below behave like a strict browser parser and like that serializer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { kdbxweb } from './vault-harness.mjs';

const { XmlUtils } = kdbxweb;
const xmldom = await import('@xmldom/xmldom');

/** Refuses a character reference between the declaration and the root element, like every browser's DOMParser. */
class StrictParser {
    parseFromString(text, type) {
        if (/^\s*<\?xml[^>]*\?>\s*&#/.test(text)) throw new Error('not well-formed: character reference before the root element');
        return new xmldom.DOMParser().parseFromString(text, type);
    }
}
/** Puts the platform's line break after the declaration, as Firefox on Windows does (and Chrome does not). */
class WindowsSerializer {
    serializeToString(doc) {
        const xml = new xmldom.XMLSerializer().serializeToString(doc);
        return xml.replace(/^(<\?xml[^>]*\?>)\s*/, '$1\r\n');
    }
}

const withBrowser = (fn) => {
    const [parser, serializer] = [globalThis.DOMParser, globalThis.XMLSerializer];
    globalThis.DOMParser = StrictParser;
    globalThis.XMLSerializer = WindowsSerializer;
    try { return fn(); } finally { [globalThis.DOMParser, globalThis.XMLSerializer] = [parser, serializer]; }
};

const sample = () => {
    const doc = XmlUtils.parse('<?xml version="1.0" encoding="utf-8" standalone="yes"?><KeePassFile><Root><Notes/></Root></KeePassFile>');
    doc.getElementsByTagName('Notes')[0].textContent = 'one\r\ntwo';
    return doc;
};

test('serialize: the line break after the declaration stays raw, so the file is well-formed', () => withBrowser(() => {
    const xml = XmlUtils.serialize(sample());
    assert.match(xml, /^<\?xml[^>]*\?>\r\n<KeePassFile>/);
    assert.doesNotThrow(() => XmlUtils.parse(xml));
}));

test('serialize: a CR inside a value is still written as a character reference and survives', () => withBrowser(() => {
    const xml = XmlUtils.serialize(sample());
    assert.ok(xml.includes('one&#13;\ntwo'), xml);
    assert.equal(XmlUtils.parse(xml).getElementsByTagName('Notes')[0].textContent, 'one\r\ntwo');
}));

test('serialize: pretty-printing keeps the declaration and the root element apart', () => withBrowser(() => {
    const xml = XmlUtils.serialize(sample(), true);
    assert.doesNotThrow(() => XmlUtils.parse(xml));
    assert.ok(!/\?>&#13;/.test(xml));
}));

test('parse: a file written with "&#13;" after the declaration (1.2.0 to 1.3.1 in Firefox on Windows) opens again', () => withBrowser(() => {
    const broken = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>&#13;\n<KeePassFile><Root><Notes>a&#13;\nb</Notes></Root></KeePassFile>';
    const doc = XmlUtils.parse(broken);
    assert.equal(doc.documentElement.tagName, 'KeePassFile');
    assert.equal(doc.getElementsByTagName('Notes')[0].textContent, 'a\r\nb', 'values keep their CR');
}));
