export function normalizePathname(pathname: string): string {
  const trimmed = pathname.trim();
  if (!trimmed || trimmed === '/') {
    return '/';
  }

  const normalized = trimmed.replace(/\/+$/, '');
  return normalized || '/';
}

export function isNavItemActive(currentPathname: string, itemHref: string): boolean {
  const current = normalizePathname(currentPathname);
  const href = normalizePathname(itemHref);

  if (href === '/') {
    return current === '/';
  }

  return current === href || current.startsWith(`${href}/`);
}
