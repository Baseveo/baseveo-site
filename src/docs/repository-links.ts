/**
 * Links into Baseveo repositories that are not public yet. The documentation is online before
 * the repositories open, and a visitor following such a link would land on a GitHub 404: the
 * link loses its target and is styled as disabled, until its repository is listed as public.
 */

import type { SatteriProcessorOptions } from '@astrojs/markdown-satteri';

const organization = 'baseveo';
const githubHosts = new Set(['github.com', 'www.github.com', 'raw.githubusercontent.com']);

/**
 * Whether `href` points to the Baseveo organization on GitHub, or into one of its repositories,
 * that a visitor cannot open yet. Any other link, relative ones included, is left alone.
 */
export function isPrivateRepositoryLink(href: string, publicRepositories: readonly string[]): boolean {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    // A relative link points inside the site, never into a repository.
    return false;
  }
  if (!githubHosts.has(url.hostname)) return false;
  const [owner, repository] = url.pathname.split('/').filter(Boolean);
  if (owner?.toLowerCase() !== organization) return false;
  const publicNames = new Set(publicRepositories.map((name) => name.toLowerCase()));
  // The organization page lists only public repositories: it is empty until one opens.
  if (repository === undefined) return publicNames.size === 0;
  return !publicNames.has(repository.replace(/\.git$/, '').toLowerCase());
}

/** Title shown on hover over a disabled link. */
export const disabledLinkTitle = 'Available when the repository is public';

type HastPluginEntry = NonNullable<SatteriProcessorOptions['hastPlugins']>[number];

/**
 * Sätteri plugin for the Markdown pages: removes the target of every link to a repository that
 * is not public. An `<a>` without `href` is a placeholder link in HTML: neither focusable nor
 * announced as a link, it keeps its text in place.
 */
export function disablePrivateRepositoryLinks(publicRepositories: readonly string[]): HastPluginEntry {
  return {
    name: 'disable-private-repository-links',
    element: {
      filter: ['a'],
      visit(node, context) {
        const href = node.properties.href;
        if (typeof href !== 'string' || !isPrivateRepositoryLink(href, publicRepositories)) return;
        context.setField(node, 'properties', { className: ['link-disabled'], title: disabledLinkTitle });
      },
    },
  };
}
