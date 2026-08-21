const CONTAINER_CODE_PATTERN = /^ECO-\d{3,}$/;

export function extractContainerCode(rawValue: string) {
  const value = rawValue.trim();

  if (!value) {
    return null;
  }

  const directCode = normalizeContainerCode(value);

  if (directCode) {
    return directCode;
  }

  try {
    const url = new URL(value);
    const segments = url.pathname.split("/").filter(Boolean);
    const envaseIndex = segments.findIndex((segment) => segment.toLowerCase() === "envase");
    const possibleCode = envaseIndex >= 0 ? segments[envaseIndex + 1] : undefined;

    return possibleCode ? normalizeContainerCode(decodeURIComponent(possibleCode)) : null;
  } catch {
    return null;
  }
}

export function normalizeContainerCode(rawValue: string) {
  const normalized = rawValue.trim().toUpperCase();

  return CONTAINER_CODE_PATTERN.test(normalized) ? normalized : null;
}
