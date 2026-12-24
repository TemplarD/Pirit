import type { Metadata } from "next";
import "./globals.css";
import "@/styles/fonts.css";
import "@/styles/design-tokens.css";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { SettingsProvider } from "@/contexts/SettingsContext";
import AnnouncementBanner from "@/components/AnnouncementBanner";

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
          <LanguageProvider>
            <SettingsProvider>
              {children}
              <AnnouncementBanner />
            </SettingsProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
