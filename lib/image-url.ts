// Rejects image addresses that point to SVG files. It judges the address only; a server that
// returns SVG from an address without any sign of it cannot be detected this way.

export const SVG_URL_MESSAGE = "SVG images are not allowed. Use a JPG, PNG or WebP image.";

export function isSvgUrl(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const address = value.trim();
  if (!address) return false;
  if (/^data:image\/svg/i.test(address)) return true;

  let url: URL;
  try {
    url = new URL(address, "https://relative.invalid");
  } catch {
    return false;
  }

  let path = url.pathname;
  try {
    path = decodeURIComponent(path);
  } catch {
    // keep the encoded path
  }
  path = path.toLowerCase().replace(/\/+$/, "");

  return (
    /\.svgz?$/.test(path) ||
    /(^|[/,])f_svg([/,]|$)/.test(path) || // Cloudinary "deliver as SVG"
    ["fm", "format"].some((key) => url.searchParams.get(key)?.toLowerCase() === "svg")
  );
}
