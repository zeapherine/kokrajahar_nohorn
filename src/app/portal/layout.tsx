import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Officials portal", template: "%s · Officials portal" },
  robots: { index: false, follow: false },
};

export default function PortalRootLayout({ children }: LayoutProps<"/portal">) {
  return children;
}
