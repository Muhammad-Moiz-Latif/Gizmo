/**
 * Asks the image host for a right-sized, modern-format version of a remote image.
 * Anything it doesn't recognise (placeholders, other hosts, local assets) is returned as-is.
 */
export function optimizeImage(
  url: string | undefined | null,
  width: number,
  options: { resize?: boolean } = {}
): string {
  if (!url) return "";

  // Cloudinary (admin uploads): /upload/<file>  ->  /upload/f_auto,q_auto,w_<n>/<file>
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
    const afterUpload = url.split("/upload/")[1] ?? "";
    // Leave URLs that already carry a transformation (e.g. w_500,c_fill/...) alone.
    if (/^[a-z]{1,3}_[^/]+\//.test(afterUpload)) return url;
    return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
  }

  // Unsplash: let the CDN pick WebP/AVIF for the browser. With `resize`, also request the
  // given width (keeping the crop mode) so large tiles are not upscaled from a 400px source.
  if (url.includes("images.unsplash.com")) {
    if (options.resize) {
      try {
        const u = new URL(url);
        u.searchParams.set("w", String(width));
        u.searchParams.delete("h");
        u.searchParams.set("q", "72");
        u.searchParams.set("auto", "format");
        return u.toString();
      } catch {
        return url;
      }
    }
    if (!url.includes("auto=format")) return url + (url.includes("?") ? "&" : "?") + "auto=format";
  }

  return url;
}
