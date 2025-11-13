  // very small helper to generate short unique ids
export function uid(prefix = '') {
  return prefix + Math.random().toString(36).substr(2, 9);
}
