import type { Metadata } from "next";
import "./globals.css";
import "@/styles/fonts.css";
import "@/styles/design-tokens.css";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LanguageProvider } from "@/contexts/LanguageContext";

export const metadata: Metadata = {
  title: "ГриндерМастер - Профессиональные гриндеры и услуги ремонта",
  description: "Продажа и профессиональный ремонт гриндеров и ленточно-шлифовальных станков.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="antialiased">
        <ThemeProvider>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
