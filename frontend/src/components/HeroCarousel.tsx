'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button, Sticker } from '@/components/ui';
import { useLanguage } from '@/contexts/LanguageContext';

const SLIDES = [
  {
    id: 1,
    titleKey: 'hero.1.title',
    subtitleKey: 'hero.1.subtitle',
    image: 'https://images.unsplash.com/photo-1581091002940-e8c4a4fab7a7?auto=format&fit=crop&w=1600&q=80',
    ctaKey: 'hero.1.cta',
    ctaLink: '/sales',
  },
  {
    id: 2,
    titleKey: 'hero.2.title',
    subtitleKey: 'hero.2.subtitle',
    image: 'https://images.unsplash.com/photo-1504384308090-c894fd958a26?auto=format&fit=crop&w=1600&q=80',
    ctaKey: 'hero.2.cta',
    ctaLink: '/repair',
  },
  {
    id: 3,
    titleKey: 'hero.3.title',
    subtitleKey: 'hero.3.subtitle',
    image: 'https://images.unsplash.com/photo-1494496185014-698488412357?auto=format&fit=crop&w=1600&q=80',
    ctaKey: 'hero.3.cta',
    ctaLink: '/contacts',
  },
];

export default function HeroCarousel() {
  const { t } = useLanguage();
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
      className="relative w-full h-[560px] sm:h-[680px] md:h-[760px] overflow-hidden"
      onMouseEnter={() => setAutoplay(false)}
      onMouseLeave={() => setAutoplay(true)}
    >
      {/* Фоновое изображение */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000"
        style={{
          backgroundImage: `url('${slide.image}')`,
          backgroundPosition: 'center',
          backgroundSize: 'cover',
        }}
      />

      {/* Цветной оверлей */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Градиентный слой */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/60 via-transparent to-purple-900/40" />

      {/* Стикеры в углу */}
      <div className="absolute top-6 right-6 z-10 flex gap-2">
        <Sticker color="orange">Новинка</Sticker>
        <Sticker color="blue">Гарантия 5 лет</Sticker>
      </div>

      {/* Контент */}
      <div className="relative z-10 h-full flex items-center">
        <div className="container-full">
          <div className="max-w-2xl ml-auto mr-0 text-right space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="space-y-6"
              >
                <motion.h1
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-white drop-shadow-2xl leading-tight"
                >
                  {slide.title}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  className="text-lg sm:text-xl text-gray-100 drop-shadow-lg max-w-xl ml-auto text-balance"
                >
                  {slide.subtitle}
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                  className="flex gap-4 justify-end pt-2"
                >
                  <Button
                    variant="secondary"
                    size="lg"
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
                    <a href={slide.ctaLink}>{slide.cta}</a>
                  </Button>
                </motion.div>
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
                  ? 'w-10 h-3 bg-gradient-to-r from-blue-500 to-purple-600'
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
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={prevSlide}
        className="absolute left-4 sm:left-6 top-1/2 transform -translate-y-1/2 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-all duration-200 border border-white/20"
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
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={nextSlide}
        className="absolute right-4 sm:right-6 top-1/2 transform -translate-y-1/2 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-all duration-200 border border-white/20"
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
