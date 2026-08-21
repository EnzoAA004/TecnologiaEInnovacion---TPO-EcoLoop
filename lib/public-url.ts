export function getAppPublicUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!configuredUrl) {
    throw new Error("NEXT_PUBLIC_APP_URL is required to build public EcoLoop URLs.");
  }

  return normalizeBaseUrl(configuredUrl);
}

export function getContainerPublicUrl(qrCode: string) {
  return `${getAppPublicUrl()}/envase/${encodeURIComponent(qrCode.trim().toUpperCase())}`;
}

function normalizeBaseUrl(url: string) {
  return url.replace(/\/+$/, "");
}
