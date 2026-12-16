export const basePath = "/Portfolio";

export function assetPath(path: string) {
  return path.startsWith("/") ? `${basePath}${path}` : path;
}
