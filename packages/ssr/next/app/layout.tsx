import type { ReactNode } from "react";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";

export const metadata = { title: "AnywhereUI · Next.js SSR" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
