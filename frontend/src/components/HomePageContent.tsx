'use client';

import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import HeroCarousel from '@/components/HeroCarousel';
import StickerBanner from '@/components/StickerBanner';
import { Button } from '@/components/ui';

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
};

const ADVANTAGES = [
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
    titleKey: 'home.advantage.quality.title',
    descKey: 'home.advantage.quality.desc',
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
        <circle cx="7" cy="18" r="1.6" />
        <circle cx="17" cy="18" r="1.6" />
      </svg>
    ),
    titleKey: 'home.advantage.delivery.title',
    descKey: 'home.advantage.delivery.desc',
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M8 3v4M16 3v4M3 10h18" />
      </svg>
    ),
    titleKey: 'home.advantage.experience.title',
    descKey: 'home.advantage.experience.desc',
  },
];

export default function HomePageContent() {
  const { t } = useLanguage();
  const { settings, phoneHref } = useSettings();

  return (
    <>
      {/* Главный экран с каруселью */}
      <HeroCarousel />

      {/* Плашки-преимущества (тексты из админки) */}
      <StickerBanner />

      {/* Преимущества */}
      <section className="py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <motion.h2
            {...fadeUp}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl font-display font-bold text-center text-gray-900 dark:text-white mb-4"
          >
            {t('home.whyTitle')}
          </motion.h2>
          <motion.p
            {...fadeUp}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-center text-gray-600 dark:text-gray-300 mb-12 sm:mb-14 max-w-2xl mx-auto text-balance"
          >
            {t('home.whySubtitle')}
          </motion.p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ADVANTAGES.map((item, index) => (
              <motion.div
                key={item.titleKey}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 * index }}
                viewport={{ once: true }}
                className="group rounded-2xl p-8 text-center bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">
                  {item.icon}
                </div>
                <h3 className="text-lg font-display font-semibold text-gray-900 dark:text-white mb-2.5 transition-colors group-hover:text-primary-600 dark:group-hover:text-primary-400">
                  {t(item.titleKey)}
                </h3>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {t(item.descKey)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* О компании */}
      <section className="py-16 sm:py-20 bg-gray-50 dark:bg-gray-800/40 border-y border-gray-100 dark:border-gray-800">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="space-y-5">
              <motion.h2
                {...fadeUp}
                transition={{ duration: 0.5 }}
                className="text-3xl sm:text-4xl font-display font-bold text-gray-900 dark:text-white"
              >
                {t('home.aboutTitle')}
              </motion.h2>
              <motion.p
                {...fadeUp}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed"
              >
                {t('home.aboutText1')}
              </motion.p>
              <motion.p
                {...fadeUp}
                transition={{ duration: 0.5, delay: 0.15 }}
                className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed"
              >
                {t('home.aboutText2')}
              </motion.p>
              <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.2 }}>
                <Button
                  variant="primary"
                  size="lg"
                  href="/contacts"
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  }
                >
                  {t('home.contactUs')}
                </Button>
              </motion.div>
            </div>

            <motion.div
              {...fadeUp}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg"
            >
              <div className="aspect-[4/3] flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-primary-700 via-primary-800 to-primary-950 text-white">
                <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-2xl font-bold font-display">
                  ГМ
                </div>
                <div className="text-center">
                  <p className="font-display text-xl font-semibold">{settings.siteName}</p>
                  <p className="text-sm text-white/70 mt-1 max-w-xs mx-auto">{settings.tagline}</p>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-display font-semibold text-gray-900 dark:text-white mb-1.5">
                  {t('home.aboutFeatureTitle')}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {t('home.aboutFeatureText')}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Призыв к действию */}
      <section className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-br from-primary-700 via-primary-800 to-primary-950 text-white">
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" aria-hidden="true" />
        <div className="container mx-auto px-4 text-center relative">
          <motion.h2
            {...fadeUp}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl font-display font-bold mb-5"
          >
            {t('home.ctaTitle')}
          </motion.h2>
          <motion.p
            {...fadeUp}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-base sm:text-lg mb-8 sm:mb-10 max-w-2xl mx-auto text-white/85 text-balance"
          >
            {t('home.ctaText')}
          </motion.p>
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button
              variant="secondary"
              size="lg"
              href="/contacts"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              }
            >
              {t('home.contactUs')}
            </Button>
            <Button
              variant="ghost"
              size="lg"
              href={phoneHref}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              }
            >
              {t('home.call')}
            </Button>
          </motion.div>
        </div>
      </section>
    </>
  );
}
