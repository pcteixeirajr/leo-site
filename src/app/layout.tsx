import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const sans = localFont({
  src: "./fonts/geist-latin.woff2",
  variable: "--font-sans-family",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Leonardo Santos — Conselheiro Comercial | Vendas e Negociação",
  description:
    "Campeão mundial de vendas pela P&G. Conselheiro comercial ao lado de donos, diretores e líderes: estratégia, processo e cultura de resultado. Criador do Método Vendas Assertivas.",
};

export const viewport: Viewport = { themeColor: "#0a0a0b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${sans.variable} antialiased`}>
      <body>
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
