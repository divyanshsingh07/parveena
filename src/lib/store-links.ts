export function storeLink(path: string, hindi: boolean) {
  return hindi ? `${path}${path.includes('?') ? '&' : '?'}lang=hi` : path;
}
