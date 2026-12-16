import { defineConfig } from 'fumadocs-mdx/config';
import { rehypeCodeOutsideIntegrationReference } from './lib/rehype-code';

// The docs collection itself is defined in lib/source.ts.
export default defineConfig({
  mdxOptions: {
    // Highlight code as pages compile everywhere but the integration
    // reference, whose ~9,000 examples ran the build out of memory. See
    // lib/rehype-code.ts.
    rehypeCodeOptions: false,
    rehypePlugins: [rehypeCodeOutsideIntegrationReference],
  },
});
