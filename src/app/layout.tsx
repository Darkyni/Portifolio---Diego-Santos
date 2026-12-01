import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://example.com"),
  title: "Diego Santos | Corretor de Imóveis em Surubim-PE",
  description: "Conheça Diego Santos, corretor de imóveis em Surubim-PE. Veja oportunidades residenciais e fale diretamente pelo WhatsApp.",
  openGraph: {
    images: [{ url: "/opengraph-image.svg", width: 1200, height: 630, alt: "Diego Santos — Corretor de Imóveis em Surubim" }],
    title: "Diego Santos | Seu próximo imóvel começa aqui",
    description: "Conheça empreendimentos em Surubim e região. Atendimento direto e acompanhamento em cada etapa.",
    type: "website",
    locale: "pt_BR"
  },
  twitter: { card: "summary_large_image", title: "Diego Santos | Corretor de Imóveis", description: "Imóveis em Surubim e região." },
  robots: { index: true, follow: true }
};
export const viewport: Viewport = { themeColor: "#102b35", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
