import { buildGreeting, parsePathSegment } from "./path-handle.ts";

// Pure and dependency-free so the browser and the Netlify edge function share it.
// Explicit .ts imports are required by Deno.
export interface PageMeta {
  title: string;
  description: string;
}

const EVENT = "Join me to celebrate my graduation at RMIT University, April 14, 2025.";
const MAX_DESCRIPTION = 200; // most link previews cut off around here

// First sentence of a message (up to the first . ! ? or line break).
const firstSentence = (message: string) =>
  message.split("\n")[0].match(/^.*?[.!?](?=\s|$)/)?.[0] ?? message.split("\n")[0];

// Metadata for a path segment; null keeps the static defaults from index.html.
export function buildPageMeta(segment: string): PageMeta | null {
  if (!segment) return null;
  if (segment.toLowerCase() === "demo") {
    return {
      title: "Make a personal link | Nhung's Graduation Invitation",
      description: "Type a name, choose who it is for, and share a personal graduation invitation link.",
    };
  }
  const parsed = parsePathSegment(segment);
  const greeting = buildGreeting(parsed.type, parsed.name);

  // Name first, then the personal line, trimmed so the event details always fit
  const lead = `${greeting.name}! `;
  const room = MAX_DESCRIPTION - lead.length - EVENT.length - 1;
  let line = firstSentence(greeting.message).trim();
  if (line.length > room) line = line.slice(0, Math.max(0, room - 1)).trimEnd() + "…";

  return {
    title: `${greeting.name}, you're invited to Nhung's graduation`,
    description: `${lead}${line} ${EVENT}`,
  };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Rewrites the head tags of the built index.html for one page (used on the server).
export function rewriteMetaHtml(html: string, meta: PageMeta, pageUrl: string): string {
  const t = escapeHtml(meta.title);
  const d = escapeHtml(meta.description);
  const u = escapeHtml(pageUrl);
  const attr = (selector: string, value: string) => (source: string) =>
    source.replace(new RegExp(`(<meta\\s+${selector}\\s+content=")[^"]*(")`), `$1${value}$2`);
  return [
    (h: string) => h.replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`),
    attr('name="description"', d),
    attr('property="og:title"', t),
    attr('property="og:description"', d),
    attr('property="og:url"', u),
    attr('name="twitter:title"', t),
    attr('name="twitter:description"', d),
    (h: string) => h.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${u}$2`),
  ].reduce((acc, step) => step(acc), html);
}

// Browser side: keeps the tab title and head tags in step with the path.
export function applyPageMeta(meta: PageMeta, pageUrl: string) {
  document.title = meta.title;
  const set = (selector: string, attribute: string, value: string) =>
    document.querySelector(selector)?.setAttribute(attribute, value);
  set('meta[name="description"]', "content", meta.description);
  set('meta[property="og:title"]', "content", meta.title);
  set('meta[property="og:description"]', "content", meta.description);
  set('meta[property="og:url"]', "content", pageUrl);
  set('meta[name="twitter:title"]', "content", meta.title);
  set('meta[name="twitter:description"]', "content", meta.description);
  set('link[rel="canonical"]', "href", pageUrl);
}
