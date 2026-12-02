import type * as PageTree from 'fumadocs-core/page-tree';
import { treeForPage } from '@/lib/page-tree';

const page = (name: string, url: string): PageTree.Item => ({ type: 'page', name, url });

const tree: PageTree.Root = {
  name: 'Docs',
  children: [
    {
      type: 'folder',
      name: 'Documentation',
      root: true,
      children: [page('Documentation', '/docs'), page('Approvals', '/docs/guides/approvals')],
    },
    {
      type: 'folder',
      name: 'Integrations',
      root: true,
      children: [
        page('Integrations', '/docs/integrations'),
        { type: 'separator', name: 'Built-in steps' },
        {
          type: 'folder',
          name: 'Built-in steps',
          children: [page('Code', '/docs/integrations/built-in/code')],
        },
        { type: 'separator', name: 'Popular apps' },
        page('Gmail', '/docs/integrations/gmail'),
        page('All 3,298 apps', '/docs/integrations'),
      ],
    },
  ],
};

const integrations = (root: PageTree.Root) =>
  (root.children[1] as PageTree.Folder).children;

describe('treeForPage', () => {
  it('leaves the sidebar alone for a page it lists', () => {
    expect(treeForPage(tree, { url: '/docs/integrations/gmail', title: 'Gmail' })).toBe(tree);
    expect(treeForPage(tree, { url: '/docs/integrations/built-in/code', title: 'Code' })).toBe(tree);
    expect(treeForPage(tree, { url: '/docs/integrations', title: 'Integrations' })).toBe(tree);
  });

  it('adds an unlisted app after the popular ones, before the link to all apps', () => {
    const out = treeForPage(tree, { url: '/docs/integrations/zluri', title: 'Zluri' });
    expect(integrations(out).map((n) => n.name)).toEqual([
      'Integrations',
      'Built-in steps',
      'Built-in steps',
      'Popular apps',
      'Gmail',
      'Zluri',
      'All 3,298 apps',
    ]);
    // The shared tree is untouched: it serves every other page.
    expect(integrations(tree)).toHaveLength(6);
  });

  it('adds an unlisted page to a folder that uses an index page too', () => {
    const indexed: PageTree.Root = {
      name: 'Docs',
      children: [
        {
          type: 'folder',
          name: 'Integrations',
          index: page('Integrations', '/docs/integrations'),
          children: [page('Gmail', '/docs/integrations/gmail')],
        },
      ],
    };
    const out = treeForPage(indexed, { url: '/docs/integrations/zluri', title: 'Zluri' });
    const folder = out.children[0] as PageTree.Folder;
    expect(folder.children.map((n) => n.name)).toEqual(['Gmail', 'Zluri']);
  });

  it('leaves a page outside every folder alone', () => {
    expect(treeForPage(tree, { url: '/elsewhere', title: 'Elsewhere' })).toBe(tree);
  });
});
