export function getAppPublicUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!configuredUrl) {
    throw new Error("NEXT_PUBLIC_APP_URL is required to build public EcoLoop URLs.");
  }

  return normalizePublicBaseUrl(configuredUrl);
}

export function getContainerPublicUrl(qrCode: string) {
  return buildContainerPublicUrl(getAppPublicUrl(), qrCode);
}

export function buildContainerPublicUrl(baseUrl: string, qrCode: string) {
  return `${normalizePublicBaseUrl(baseUrl)}/envase/${encodeURIComponent(qrCode.trim().toUpperCase())}`;
}

export function normalizePublicBaseUrl(url: string) {
  return url.replace(/\/+$/, "");
}
