import type * as PageTree from 'fumadocs-core/page-tree';

/** The page a sidebar is drawn for. */
export interface CurrentPage {
  url: string;
  title: string;
}

function contains(nodes: PageTree.Node[], url: string): boolean {
  return nodes.some(
    (node) =>
      (node.type === 'page' && node.url === url) ||
      (node.type === 'folder' && (node.index?.url === url || contains(node.children, url))),
  );
}

/**
 * The sidebar for one page. The Integrations sidebar names only the popular
 * apps, so an app it leaves out is added to that page's own sidebar, after
 * them, where it shows as the current page and keeps the Integrations tab
 * selected.
 *
 * Fumadocs would otherwise send every page the sidebar leaves out with every
 * page (its "fallback" tree): ~3,300 apps, ~600 KB in each page, and a build
 * that grew with the square of the catalog until it filled the deploy's disk.
 */
export function treeForPage(tree: PageTree.Root, page: CurrentPage): PageTree.Root {
  if (contains(tree.children, page.url)) return tree;

  // The folder that already holds this page's neighbours: for
  // /docs/integrations/zluri, the one with /docs/integrations and the
  // popular apps beside it in /docs/integrations/.
  const parent = page.url.slice(0, page.url.lastIndexOf('/'));
  if (!parent) return tree;
  const dir = (url: string) => url.slice(0, url.lastIndexOf('/'));
  const holds = (folder: PageTree.Folder) =>
    [folder.index, ...folder.children].some(
      (node) => node?.type === 'page' && (node.url === parent || dir(node.url) === parent),
    );
  let done = false;

  const insert = (nodes: PageTree.Node[]): PageTree.Node[] =>
    nodes.map((node) => {
      if (done || node.type !== 'folder') return node;
      if (!holds(node)) return { ...node, children: insert(node.children) };
      done = true;
      const entry: PageTree.Item = { type: 'page', name: page.title, url: page.url };
      // Before the link to the full directory, if the folder ends with one.
      const last = node.children.at(-1);
      const at =
        last?.type === 'page' && last.url === parent ? node.children.length - 1 : node.children.length;
      return { ...node, children: node.children.toSpliced(at, 0, entry) };
    });

  const children = insert(tree.children);
  return done ? { ...tree, children } : tree;
}
