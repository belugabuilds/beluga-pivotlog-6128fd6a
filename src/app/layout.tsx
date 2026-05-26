import "./globals.css";
export const metadata = { title: "PivotLog", description: "A private, structured journal that helps struggling founders track their runway, reflect on pivots, and decide whether to push forward or walk away." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
