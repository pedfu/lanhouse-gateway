import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

export default function EducationAndLanguage() {
  const { getData } = useLanguage();
  const education = getData('education');
  const languages = getData('languages');

  return (
    <section id="education" className="py-20 px-8 sm:px-20 max-w-7xl mx-auto bg-black relative z-20">
      <div className="grid md:grid-cols-2 gap-16">
        
        {/* Education Column */}
        <div>
          <h2 className="text-3xl font-bold mb-8 tracking-tight text-white flex items-center gap-3">
            <span className="w-2 h-8 bg-blue-500 rounded-full"></span>
            {education.title}
          </h2>
          <div className="space-y-8">
            {education.items.map((item, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="group border-l-2 border-neutral-800 pl-6 hover:border-blue-500 transition-colors"
              >
                <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">{item.degree}</h3>
                <div className="text-neutral-400 mb-2">{item.institution} • <span className="text-sm font-mono">{item.period}</span></div>
                <p className="text-neutral-500 text-sm leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Language Column */}
        <div>
          <h2 className="text-3xl font-bold mb-8 tracking-tight text-white flex items-center gap-3">
            <span className="w-2 h-8 bg-purple-500 rounded-full"></span>
            {languages.title}
          </h2>
          <div className="grid gap-6">
            {languages.items.map((item, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-neutral-900/50 border border-white/5 p-6 rounded-xl hover:bg-neutral-900 transition-all"
              >
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xl font-bold text-white">{item.language}</h3>
                    <span className="text-xs font-black uppercase tracking-wider bg-white/10 px-2 py-1 rounded text-white/70">{item.level}</span>
                </div>
                <p className="text-neutral-500 text-sm">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
