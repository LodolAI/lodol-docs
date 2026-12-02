import type { ReactNode } from 'react';

// Each page draws the docs layout itself (app/docs/[[...slug]]/page.tsx), so
// its sidebar can include that page when the sidebar doesn't list it: most
// apps (lib/page-tree.ts).
export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
