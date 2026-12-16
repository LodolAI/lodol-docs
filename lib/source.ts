import { docs } from '@/.source/server';
import { loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/plugins/lucide-icons';

export const source = loader({
  baseUrl: '/docs',
  source: docs.toFumadocsSource(),
  // Lets meta.json files and page frontmatter name an icon, e.g. "Workflow".
  plugins: [lucideIconsPlugin()],
  pageTree: {
    // Pages the sidebar leaves out (most apps) are added one at a time, to
    // their own page's sidebar: see lib/page-tree.ts.
    generateFallback: false,
    transformers: [
      {
        // The page tree goes to the browser with every page, so the
        // Integrations sidebar names only the popular apps (meta.json, from
        // scripts/render-actions-docs.py) and their descriptions are dropped:
        // nothing in the sidebar shows them. Hand-written pages keep theirs:
        // the previous/next links at the foot of a page show them.
        file(node, filePath) {
          if (!filePath?.startsWith('integrations/')) return node;
          const { description: _description, ...rest } = node;
          return rest;
        },
      },
    ],
  },
});
