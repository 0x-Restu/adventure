import { motion } from 'motion/react';

const SPLASH_LOGO_PATH = '/assets/aistudio/image_c5095af6.png';

export function SplashScreen() {
  return (
    <motion.div
      key="app-splash"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-white select-none"
      aria-label="Memuat Fraction Adventure"
    >
      <motion.img
        src={SPLASH_LOGO_PATH}
        alt="Fraction Adventure"
        initial={{ opacity: 0, scale: 0.84, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="h-auto w-[260px] max-w-[80vw] object-contain sm:w-[360px] md:w-[420px] [@media(max-height:520px)]:w-[230px]"
        draggable={false}
      />
    </motion.div>
  );
}
