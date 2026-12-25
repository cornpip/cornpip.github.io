// Turns the kramdown attribute lines used in _posts into HTML:
//   {: file="a.c" } after a code block   -> a file name bar above it
//   {: .prompt-tip } ending a blockquote -> a class on the blockquote
const LINE = /\n?\{:\s*([^}]*)\}\s*$/;

const lastText = (node) => {
  const last = node.children?.at(-1);
  return last?.type === 'text' ? last : last && lastText(last);
};

export function kramdown() {
  const visit = (parent) => {
    for (let i = 0; i < (parent.children?.length ?? 0); i++) {
      const node = parent.children[i];
      const prev = parent.children[i - 1];

      if (node.type === 'paragraph' && node.children.length === 1 && node.children[0].type === 'text') {
        const file = node.children[0].value.match(/^\{:\s*file="([^"]+)"\s*\}$/)?.[1];
        if (file && prev?.type === 'code') {
          const bar = {
            type: 'paragraph',
            data: { hName: 'div', hProperties: { className: ['file'] } },
            children: [{ type: 'text', value: file }],
          };
          parent.children.splice(i - 1, 2, bar, prev);
          continue;
        }
      }

      if (node.type === 'blockquote') {
        const text = lastText(node);
        const kind = text?.value.match(LINE)?.[1].match(/\.(prompt-\w+)/)?.[1];
        if (kind) {
          text.value = text.value.replace(LINE, '');
          node.data = { hProperties: { className: [kind] } };
        }
      }
      visit(node);
    }
  };
  return visit;
}

// Shell and nginx snippets use `$name` in prose. Only posts with `math: true`
// in their front matter treat dollar signs as formulas; elsewhere they stay text.
export function mathOnlyWhenEnabled() {
  return (tree, file) => {
    if (file.data.astro?.frontmatter?.math) return;
    const source = String(file.value);
    const restore = (node) => {
      if (node.type === 'inlineMath' || node.type === 'math') {
        const value = source.slice(node.position.start.offset, node.position.end.offset);
        for (const key of Object.keys(node)) delete node[key];
        Object.assign(node, { type: 'text', value });
      }
      node.children?.forEach(restore);
    };
    restore(tree);
  };
}

// `*[NDK]: Native Development Kit` lines define abbreviations: drop the
// definitions and give each use of the word an <abbr> tooltip.
export function abbreviations() {
  return (tree, file) => {
    const source = String(file.value);
    const terms = new Map();
    tree.children = tree.children.filter((node) => {
      if (node.type !== 'paragraph') return true;
      const lines = source.slice(node.position.start.offset, node.position.end.offset).trim().split(/\r?\n/);
      const found = lines.map((line) => line.match(/^\*\[([^\]]+)\]:\s*(.+)$/));
      if (!found.every(Boolean)) return true;
      found.forEach(([, term, meaning]) => terms.set(term, meaning.trim()));
      return false;
    });
    if (!terms.size) return;

    const escaped = [...terms.keys()].sort((a, b) => b.length - a.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const word = new RegExp(`(?<![A-Za-z0-9_])(${escaped.join('|')})(?![A-Za-z0-9_])`);
    const mark = (node) => {
      if (!node.children || node.type === 'heading') return;
      node.children = node.children.flatMap((child) => {
        if (child.type !== 'text') return mark(child), child;
        return child.value.split(word).filter(Boolean).map((value) =>
          terms.has(value)
            ? { type: 'emphasis', data: { hName: 'abbr', hProperties: { title: terms.get(value) } }, children: [{ type: 'text', value }] }
            : { type: 'text', value });
      });
    };
    mark(tree);
  };
}
