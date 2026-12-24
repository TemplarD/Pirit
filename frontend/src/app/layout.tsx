import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import "@/styles/fonts.css";
import "@/styles/design-tokens.css";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { SettingsProvider } from "@/contexts/SettingsContext";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";

export const metadata: Metadata = {
  title: "ГриндерМастер - Профессиональные гриндеры и услуги ремонта",
  description: "Продажа и профессиональный ремонт гриндеров и ленточно-шлифовальных станков.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Тема и язык читаются из cookie уже на сервере — тогда первый кадр совпадает
  // с тем, что человек выбрал раньше: нет мигания белым и прыжка меню RU→EN.
  const cookieStore = cookies();
  const themeCookie = cookieStore.get("theme")?.value;
  const langCookie = cookieStore.get("language")?.value;

  const initialTheme = themeCookie === "dark" ? "dark" : themeCookie === "light" ? "light" : undefined;
  const initialLanguage: "ru" | "en" = langCookie === "en" ? "en" : "ru";

  return (
    <html
      lang={initialLanguage}
      className={initialTheme === "dark" ? "dark" : undefined}
      suppressHydrationWarning
    >
      <head>
        {/* До первой отрисовки: тема из cookie/localStorage или системная */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased">
        <ThemeProvider initialTheme={initialTheme}>
          <LanguageProvider initialLanguage={initialLanguage}>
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
