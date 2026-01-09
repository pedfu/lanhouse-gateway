import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative h-screen w-full overflow-hidden flex flex-col justify-center px-8 sm:px-20">
      {/* Video Background */}
      <div className="absolute inset-0 z-0 bg-neutral-900">
         <video 
            autoPlay 
            loop 
            muted 
            playsInline
            className="w-full h-full object-cover opacity-60"
         >
            <source src={`${import.meta.env.BASE_URL}video_fundo.mp4`} type="video/mp4" />
         </video>
      </div>
      
      {/* Vignette & Gradient Overlays */}
      <div className="absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_0%,black_100%)] pointer-events-none"></div>
      <div className="absolute inset-y-0 left-0 w-1/4 z-10 bg-gradient-to-r from-black via-black/80 to-transparent pointer-events-none"></div>
      <div className="absolute inset-y-0 right-0 w-1/4 z-10 bg-gradient-to-l from-black via-black/80 to-transparent pointer-events-none"></div>
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/30 via-transparent to-black"></div>

      {/* Content */}
      <div className="relative z-20 max-w-5xl pt-20">
         <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-8xl font-bold tracking-tighter mb-6"
         >
           {t('hero.title_part1')} <br/>
           <span className="text-gray-500">{t('hero.title_part2')}</span>
         </motion.h1>
         
         <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-400 max-w-2xl leading-relaxed"
         >
           {t('hero.subtitle_prefix')} <span className="text-white border-b border-gray-700 pb-0.5">{t('hero.frontend')}</span> {t('and') || '&'} <span className="text-white border-b border-gray-700 pb-0.5">{t('hero.mobile')}</span>.
           <br/>{t('hero.subtitle_suffix')}
         </motion.p>
      </div>
    </section>
  )
}
