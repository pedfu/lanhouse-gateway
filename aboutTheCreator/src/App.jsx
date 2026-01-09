import Spotlight from './components/Spotlight';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import SelectedWork from './components/SelectedWork';
import WorkExperience from './components/WorkExperience';
import EducationAndLanguage from './components/EducationAndLanguage';
import { LanguageProvider, useLanguage } from './context/LanguageContext';

function PortfolioContent() {
  const { t } = useLanguage();

  return (
    <main className="bg-black min-h-screen text-white relative selection:bg-white/20 font-sans">
      <Spotlight />
      <Navbar />
      
      <Hero />

      <section id="about" className="py-32 px-8 sm:px-20 max-w-7xl mx-auto border-t border-white/10 bg-black relative z-20">
        <h2 className="text-4xl font-bold mb-12 tracking-tight">{t('about.title')}</h2>
        <div className="grid md:grid-cols-2 gap-12 text-gray-400 text-lg leading-relaxed">
           <p dangerouslySetInnerHTML={{ 
             __html: t('about.p1')
               .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold">$1</strong>') 
           }} />
           <p dangerouslySetInnerHTML={{ 
             __html: t('about.p2')
               .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold">$1</strong>') 
           }} />
        </div>
      </section>

      <SelectedWork />

      <WorkExperience />

      <EducationAndLanguage />

      <section id="contact" className="py-32 px-8 sm:px-20 max-w-7xl mx-auto border-t border-white/10 mb-20 bg-black relative z-20">
         <h2 className="text-6xl md:text-8xl font-bold tracking-tighter mb-12 text-center md:text-left text-white">
           {t('contact.title_part1')} <br/> {t('contact.title_part2')}
         </h2>
         <div className="flex flex-col md:flex-row gap-8 text-xl text-gray-400 justify-center md:justify-start items-center md:items-start">
            <a href={`mailto:${t('contact.email')}`} className="hover:text-white transition-colors border-b border-transparent hover:border-white pb-1">{t('contact.email')}</a>
            <a href={t('contact.linkedin_url')} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors border-b border-transparent hover:border-white pb-1">{t('contact.linkedin')}</a>
            <a href={t('contact.github_url')} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors border-b border-transparent hover:border-white pb-1">{t('contact.github')}</a>
            <span className="text-gray-500 hidden md:inline">|</span>
            <span className="text-gray-500">{t('contact.location')}</span>
         </div>
      </section>

      <footer className="py-8 text-center text-gray-700 text-sm bg-black relative z-20 border-t border-white/5">
        {t('footer')}
      </footer>
    </main>
  );
}

function App() {
  return (
    <LanguageProvider>
      <PortfolioContent />
    </LanguageProvider>
  );
}

export default App;
