import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { Globe } from 'lucide-react';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const [showLangMenu, setShowLangMenu] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleLanguage = (lang) => {
    setLanguage(lang);
    setShowLangMenu(false);
  };

  return (
    <motion.nav
      layout
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className={`fixed z-50 flex items-center ${
        isScrolled 
          ? 'top-4 left-1/2 -translate-x-1/2 w-[90%] md:w-[700px] bg-white/5 backdrop-blur-md rounded-full px-6 py-3 border border-white/10 justify-between'
          : 'top-8 left-8 md:left-20 bg-transparent gap-12'
      }`}
    >
       <motion.span layout className="font-bold mr-5 text-xl tracking-tighter whitespace-nowrap hidden sm:block">
         Pedro Fuziwara
       </motion.span>
       
       <motion.div layout className="flex items-center gap-6 text-sm font-medium">
          <a href="#about" className="hover:text-white text-gray-400 transition-colors">{t('nav.about')}</a>
          <a href="#work" className="hover:text-white text-gray-400 transition-colors">{t('nav.work')}</a>
          <a href="#experience" className="hover:text-white text-gray-400 transition-colors">{t('nav.experience')}</a>
          <a href="#education" className="hover:text-white text-gray-400 transition-colors">{t('nav.education')}</a>
          <a href="#contact" className="hover:text-white text-gray-400 transition-colors">{t('nav.contact')}</a>
          
          <div className="relative ml-4">
            <button 
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="flex items-center gap-1 hover:text-white text-gray-400 transition-colors"
            >
                <Globe size={16} />
                <span className="uppercase">{language}</span>
            </button>
            
            {showLangMenu && (
                <div className="absolute top-full right-0 mt-2 bg-neutral-900 border border-white/10 rounded-lg overflow-hidden flex flex-col min-w-[100px]">
                    <button onClick={() => toggleLanguage('en')} className="px-4 py-2 text-left hover:bg-white/10 text-gray-300">English</button>
                    <button onClick={() => toggleLanguage('pt')} className="px-4 py-2 text-left hover:bg-white/10 text-gray-300">Português</button>
                    <button onClick={() => toggleLanguage('jp')} className="px-4 py-2 text-left hover:bg-white/10 text-gray-300">日本語</button>
                </div>
            )}
          </div>
       </motion.div>
    </motion.nav>
  );
}
