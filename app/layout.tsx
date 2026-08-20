import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EcoLoop MVP",
  description: "Demo academica de envases reutilizables para cafeterias de CABA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
