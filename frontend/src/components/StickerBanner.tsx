'use client';

import { motion } from 'framer-motion';

const stickers = [
  {
    id: 1,
    text: 'Гарантия 5 лет',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2L15 8H21L16.5 12.5L18 19L12 15.5L6 19L7.5 12.5L3 8H9L12 2Z" />
      </svg>
    ),
    gradient: 'from-yellow-400 to-orange-500',
  },
  {
    id: 2,
    text: 'Доставка по России',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 16h3a2 2 0 1 0 0-4h-.5a1.5 1.5 0 0 1-.5-2.833A1.5 1.5 0 0 0 12 9h.5a1.5 1.5 0 1 0 0-3H9"
        />
      </svg>
    ),
    gradient: 'from-blue-500 to-indigo-600',
  },
  {
    id: 3,
    text: 'Поддержка 24/7',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4l3 3m-3-3h.01M12 6a6 6 0 100 12 6 6 0 000-12z"
        />
      </svg>
    ),
    gradient: 'from-green-500 to-emerald-600',
  },
  {
    id: 4,
    text: 'Самовывоз из Москвы',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 8l4 4m0 0l-4 4m4-4H3"
        />
      </svg>
    ),
    gradient: 'from-purple-500 to-pink-500',
  },
];

export default function StickerBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 1.0 }}
      className="container mx-auto px-4 -mt-16 sm:-mt-20 z-20 relative mb-12"
    >
      <div className="flex flex-wrap justify-center gap-3 sm:gap-4 bg-white dark:bg-gray-800 rounded-2xl p-4 sm:p-6 shadow-xl border border-gray-100 dark:border-gray-700">
        {stickers.map((sticker, index) => (
          <motion.div
            key={sticker.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            whileHover={{ scale: 1.05, y: -2 }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r ${sticker.gradient} text-white font-semibold text-sm shadow-md`}
          >
            <span className="flex-shrink-0">{sticker.icon}</span>
            <span>{sticker.text}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
