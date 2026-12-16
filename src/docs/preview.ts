/** Explains disabled repository links until the open source release. */
export function documentationBanner(repositoriesOpen: boolean) {
  if (repositoriesOpen) return undefined;
  return {
    content: '<strong>Documentation preview</strong> · Source code and CLI downloads will be available at launch.',
  };
}
