import { lastSegmentFromPathname } from "../../src/utils/path-handle.ts";
import { buildPageMeta, rewriteMetaHtml } from "../../src/utils/page-meta.ts";

// Link previews (Slack, Messenger, Zalo, iMessage...) never run JavaScript, so the
// personal title/description for /lec_name, /toho_name, ... must be in the HTML.
export default async (
  request: Request,
  context: { next: () => Promise<Response> }
) => {
  const response = await context.next();
  if (!response.headers.get("content-type")?.includes("text/html")) return response;

  const url = new URL(request.url);
  const meta = buildPageMeta(lastSegmentFromPathname(url.pathname));
  if (!meta) return response;

  const html = rewriteMetaHtml(await response.text(), meta, url.origin + url.pathname);
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(html, { status: response.status, headers });
};

export const config = {
  path: "/*",
  excludedPath: ["/assets/*", "/fonts/*", "/models/*", "/textures/*", "/icons/*", "/og-image.jpg", "/manifest.webmanifest"],
};
