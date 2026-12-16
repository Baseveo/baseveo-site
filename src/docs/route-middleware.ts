import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

import { documentationBanner } from './preview.ts';
import { publicRepositories, repositoriesOpen } from '../home/launch.ts';
import { isPrivateRepositoryLink } from './repository-links.ts';

/**
 * Hides the "Edit page" link of a page whose source sits in a repository that is not public yet:
 * the reference pages set their own `editUrl`, which Markdown plugins never see.
 */
export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  route.entry.data.banner ??= documentationBanner(repositoriesOpen);
  if (route.editUrl && isPrivateRepositoryLink(route.editUrl.href, publicRepositories)) {
    route.editUrl = undefined;
  }
});
