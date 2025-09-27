import { visit } from 'unist-util-visit';

// Rehype plugin: Wrap every <table> in a div.md-table so only the table area scrolls
export default function rehypeWrapTables() {
  return function transformer(tree) {
    visit(tree, 'element', (node, index, parent) => {
      if (!parent || node.tagName !== 'table') return;

      parent.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['md-table'] },
        children: [node],
      };
    });
  };
}


