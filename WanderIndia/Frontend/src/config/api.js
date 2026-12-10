const configuredOrigin = (import.meta.env.VITE_API_URL || 'http://localhost:4000')
  .trim()
  .replace(/\/+$/, '')
  .replace(/(?:\/api)+$/i, '');

export const API_BASE_URL = `${configuredOrigin}/api`;
