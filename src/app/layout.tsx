import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "El Código Futbolero",
    template: "%s | El Código Futbolero",
  },
  description:
    "El juego de palabras por equipos para futboleros. Creá una sala, pasá el link y jugá con tus amigos por Discord o en persona.",
  applicationName: "El Código Futbolero",
};

export const viewport: Viewport = { themeColor: "#050816" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
