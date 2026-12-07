import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/components/providers/app-provider";

export const metadata: Metadata = {
  title: { default: "CALI PREPARADA · Entorno de demostración", template: "%s · CALI PREPARADA" },
  description: "Plataforma ciudadana de preparación y gestión del riesgo ante sismos para Santiago de Cali. Entorno de demostración con datos ficticios.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#004884",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO">
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
