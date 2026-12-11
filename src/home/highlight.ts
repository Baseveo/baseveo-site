/**
 * Colours the short TypeScript samples of the home page: comments, strings and a few keywords.
 * Astro's <Code> component fails next to Starlight (its Shiki bundle has no theme), and the
 * samples are too small to need a full highlighter.
 */

const token = /(\/\/[^\n]*)|('(?:[^'\\\n]|\\.)*')|\b(const|await|if|return|new)\b/g;

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Returns the sample as HTML, with each token in a span whose class names its kind. */
export function highlight(code: string): string {
  let html = '';
  let last = 0;
  for (const match of code.matchAll(token)) {
    const [text, comment, string] = match;
    html += escapeHtml(code.slice(last, match.index));
    const kind = comment ? 'comment' : string ? 'string' : 'keyword';
    html += `<span class="token-${kind}">${escapeHtml(text)}</span>`;
    last = match.index + text.length;
  }
  return html + escapeHtml(code.slice(last));
}
