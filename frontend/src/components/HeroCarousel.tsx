'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button, Sticker } from '@/components/ui';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';

const SLIDES = [
  {
    id: 1,
    titleKey: 'hero.1.title',
    subtitleKey: 'hero.1.subtitle',
    ctaKey: 'hero.1.cta',
    ctaLink: '/sales',
  },
  {
    id: 2,
    titleKey: 'hero.2.title',
    subtitleKey: 'hero.2.subtitle',
    ctaKey: 'hero.2.cta',
    ctaLink: '/repair',
  },
  {
    id: 3,
    titleKey: 'hero.3.title',
    subtitleKey: 'hero.3.subtitle',
    ctaKey: 'hero.3.cta',
    ctaLink: '/contacts',
  },
];

export default function HeroCarousel() {
  const { t } = useLanguage();
  const { settings } = useSettings();
  const slides = SLIDES.map((slide) => ({
    ...slide,
    title: t(slide.titleKey),
    subtitle: t(slide.subtitleKey),
    cta: t(slide.ctaKey),
  }));
  const [current, setCurrent] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  const goToSlide = useCallback((index: number) => {
    setCurrent(index);
  }, []);

  useEffect(() => {
    if (!autoplay) return;
    const timer = setInterval(nextSlide, 6000);
    return () => clearInterval(timer);
  }, [autoplay, nextSlide]);

  const slide = slides[current];

  return (
    <section
      className="relative w-full h-[520px] sm:h-[600px] md:h-[640px] overflow-hidden"
      onMouseEnter={() => setAutoplay(false)}
      onMouseLeave={() => setAutoplay(true)}
    >
      {/* Фон: фирменный градиент + чертёжная сетка (без внешних картинок) */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-800 via-primary-900 to-primary-950" />
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: '48px 48px',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute -right-24 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-accent-500/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Стикеры в углу */}
      <div className="absolute top-6 right-6 z-10 hidden sm:flex flex-wrap justify-end gap-2">
        <Sticker color="accent">{t('hero.badgeNew')}</Sticker>
        {settings.stickerWarranty && <Sticker color="light">{settings.stickerWarranty}</Sticker>}
      </div>

      {/* Водяной знак бренда справа */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute right-10 bottom-6 hidden lg:block font-display font-bold leading-none text-white/[0.06] text-[200px]"
      >
        ГМ
      </div>

      {/* Контент */}
      <div className="relative z-10 h-full flex items-center">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl space-y-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={slide.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="space-y-6"
              >
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-white drop-shadow-2xl leading-tight">
                  {slide.title}
                </h1>
                <p className="text-lg sm:text-xl text-gray-100/90 max-w-xl text-balance">
                  {slide.subtitle}
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <Button
                    variant="secondary"
                    size="lg"
                    href={slide.ctaLink}
                    icon={
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 8l4 4m0 0l-4 4m4-4H3"
                        />
                      </svg>
                    }
                  >
                    {slide.cta}
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Индикаторы */}
      <div className="absolute bottom-6 sm:bottom-8 left-1/2 transform -translate-x-1/2 flex justify-center space-x-2 sm:space-x-3 z-10">
        {slides.map((_, index) => (
          <motion.button
            key={index}
            onClick={() => goToSlide(index)}
            className={`relative transition-all duration-300 focus:outline-none`}
            onMouseDown={(e) => e.preventDefault()}
          >
            <div
              className={`relative overflow-hidden rounded-full transition-all duration-300 ${
                index === current
                  ? 'w-10 h-3 bg-accent-500'
                  : 'w-3 h-3 bg-white/30 hover:bg-white/50'
              }`}
            >
              {index === current && (
                <motion.div
                  layoutId="carousel-indicator"
                  className="absolute inset-0 bg-white/50 rounded-full"
                  initial={{ opacity: 0.7 }}
                  animate={{ opacity: [0.7, 0.4, 0.7] }}
                  transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
                />
              )}
            </div>
          </motion.button>
        ))}
      </div>

      {/* Кнопки навигации */}
      <motion.button
        type="button"
        aria-label={t('hero.prev')}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={prevSlide}
        className="absolute left-4 sm:left-6 top-1/2 transform -translate-y-1/2 z-10 p-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm transition-all duration-200 border border-white/30"
      >
        <svg
          className="w-6 h-6 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </motion.button>

      <motion.button
        type="button"
        aria-label={t('hero.next')}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={nextSlide}
        className="absolute right-4 sm:right-6 top-1/2 transform -translate-y-1/2 z-10 p-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm transition-all duration-200 border border-white/30"
      >
        <svg
          className="w-6 h-6 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </motion.button>
    </section>
  );
}
