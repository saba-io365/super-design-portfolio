export function httpsUrl(value: string | undefined): string | undefined {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) {
      return url.href.replace(/\/$/, '');
    }
  } catch {
    return;
  }
}
