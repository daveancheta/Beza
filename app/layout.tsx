import localFont from "next/font/local";
import "./globals.css";

const geist = localFont({
  src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  weight: "100 900",
});

export const metadata = {
  title: "Beza — Sketch to SVG",
  description:
    "Draw by hand and turn your strokes into smooth, editable SVG paths.",
  icons: { icon: "/beza.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={geist.className}>{children}</body>
    </html>
  );
}
