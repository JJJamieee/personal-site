export const DEFAULT_OG_IMAGE_PATH = '/og-default.png';

export type OgType = 'website' | 'article';

export interface BuildSeoMetaOptions {
  title?: string;
  description?: string;
  siteTitle: string;
  siteDescription: string;
  pathname: string;
  siteBase: URL;
  ogType?: OgType;
  ogImage?: string;
  canonicalPath?: string;
}

export interface SeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogType: OgType;
  ogUrl: string;
  ogImage: string;
}

export function formatPageTitle(pageTitle: string | undefined, siteTitle: string): string {
  const trimmed = pageTitle?.trim();
  if (!trimmed || trimmed === siteTitle) {
    return siteTitle;
  }

  return `${trimmed} | ${siteTitle}`;
}

export function resolveAbsoluteUrl(pathOrUrl: string, siteBase: URL): string {
  return new URL(pathOrUrl, siteBase).toString();
}

export function buildSeoMeta(options: BuildSeoMetaOptions): SeoMeta {
  const resolvedTitle = formatPageTitle(options.title, options.siteTitle);
  const resolvedDescription = options.description?.trim() || options.siteDescription;
  const resolvedPath = options.canonicalPath?.trim() || options.pathname;
  const canonicalUrl = resolveAbsoluteUrl(resolvedPath, options.siteBase);
  const ogImagePath = options.ogImage?.trim() || DEFAULT_OG_IMAGE_PATH;
  const ogImage = resolveAbsoluteUrl(ogImagePath, options.siteBase);
  const ogType = options.ogType ?? 'website';

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    canonicalUrl,
    ogTitle: resolvedTitle,
    ogDescription: resolvedDescription,
    ogType,
    ogUrl: canonicalUrl,
    ogImage,
  };
}
