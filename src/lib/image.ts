/**
 * Stored image URL → URL the browser can load.
 *
 * Demo data seeded on a developer machine stores this app's own photos as absolute local URLs
 * (`http://localhost:3000/photos/mango.jpg`), which a visitor's browser cannot reach. Any URL that
 * points at a local host and at `/photos/…` is served from THIS site's own `/photos` folder instead.
 * Every other URL (ImgBB, operator links, the deployed domain) is returned unchanged.
 */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "[::1]"]);

export function resolveImageUrl(src: string | null | undefined): string | null {
  if (!src) return null;
  try {
    const u = new URL(src);
    if (LOCAL_HOSTS.has(u.hostname) && u.pathname.startsWith("/photos/"))
      return u.pathname;
  } catch {
    // relative path or not a URL: leave it to the caller
  }
  return src;
}
