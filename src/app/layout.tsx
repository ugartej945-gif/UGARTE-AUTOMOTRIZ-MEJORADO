import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ugarte Automotriz | Vehículos exclusivos",
  description: "Catálogo y administración de ventas de Ugarte Automotriz.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
