export function getApiOrigin() {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
  return baseUrl.replace(/\/api\/?$/, '');
}

export function resolveMediaUrl(relativePath) {
  if (!relativePath) return '';
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }
  return `${getApiOrigin()}${relativePath}`;
}
