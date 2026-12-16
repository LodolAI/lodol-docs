import { loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/plugins/lucide-icons';
import { pageSchema } from 'fumadocs-core/source/schema';
import { defineDocs } from 'fumadocs-mdx/macro';
import { z } from 'zod';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    // Load each page's compiled body when that page renders. Importing them all
    // up front ran the production build out of memory on CI once the
    // integration reference grew to ~770 pages.
    async: true,
    // Nothing here reads a page's processed Markdown (scripts/render-llms.py
    // writes the Markdown copies), so don't build it for every page.
    postprocess: { includeProcessedMarkdown: false },
    schema: pageSchema.extend({
      // Set on the pages scripts/render-actions-docs.py generates, so the page
      // header can show the integration's logo, its main category, and how
      // many actions and triggers it has.
      integration: z.enum(['app', 'built-in']).optional(),
      actions: z.number().int().nonnegative().optional(),
      triggers: z.number().int().nonnegative().optional(),
      logo: z.url().optional(),
      category: z.string().optional(),
    }),
  },
});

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
