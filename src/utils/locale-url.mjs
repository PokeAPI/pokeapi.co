export function getLocaleUrl(locale, path = "") {
  const localePrefix = locale === "root" ? "" : `${locale}/`;
  const normalizedPath = path.replace(/^\/+|\/+$/g, "");
  const route = normalizedPath ? `${normalizedPath}/` : "";

  return `${import.meta.env.BASE_URL}${localePrefix}${route}`;
}
