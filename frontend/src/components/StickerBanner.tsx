'use client';

import { motion } from 'framer-motion';
import { useSettings } from '@/contexts/SettingsContext';

/**
 * Плашки-преимущества под главным экраном. Тексты задаются в админке
 * (Настройки сайта → плашки под баннером); пустое поле — плашка скрыта.
 */
export default function StickerBanner() {
  const { settings } = useSettings();

  const stickers = [
    {
      id: 1,
      text: settings.stickerWarranty,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      ),
    },
    {
      id: 2,
      text: settings.stickerDelivery,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
          <circle cx="7" cy="18" r="1.6" />
          <circle cx="17" cy="18" r="1.6" />
        </svg>
      ),
    },
    {
      id: 3,
      text: settings.stickerSupport,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      ),
    },
    {
      id: 4,
      text: settings.stickerPickup,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z" />
          <circle cx="12" cy="10" r="2.4" />
        </svg>
      ),
    },
  ].filter((sticker) => sticker.text.trim() !== '');

  if (stickers.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="container mx-auto px-4 -mt-14 sm:-mt-16 z-20 relative mb-12"
    >
      <div className="flex flex-wrap justify-center gap-3 sm:gap-4 bg-white dark:bg-gray-800 rounded-2xl p-4 sm:p-5 shadow-lg border border-gray-100 dark:border-gray-700">
        {stickers.map((sticker, index) => (
          <motion.div
            key={sticker.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1 + index * 0.08 }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-100 font-medium text-sm"
          >
            <span className="flex-shrink-0 text-primary-600 dark:text-primary-400">{sticker.icon}</span>
            <span>{sticker.text}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
