import localFont from "next/font/local";
import "./globals.css";

const geist = localFont({
  src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  weight: "100 900",
});

export const metadata = {
  title: "Beza — Sketch to SVG",
  description:
    "Sketch freehand, build characters from ready-made parts, and try four illustration styles. Download your artwork as an editable SVG.",
  icons: { icon: "/beza.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={geist.className}>{children}</body>
    </html>
  );
}
