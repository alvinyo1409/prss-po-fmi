export function getSafeNextPath(rawNext, origin) {
  const candidate = String(rawNext || "").trim();
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) {
    return "/";
  }

  try {
    const parsed = new URL(candidate, origin);
    if (parsed.origin !== origin || parsed.pathname.startsWith("//")) {
      return "/";
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/";
  }
}
