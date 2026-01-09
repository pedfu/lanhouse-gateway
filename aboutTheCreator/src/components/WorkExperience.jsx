import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

export default function WorkExperience() {
  const { getData } = useLanguage();
  const experience = getData('experience');

  return (
    <section id="experience" className="py-20 px-8 sm:px-20 max-w-7xl mx-auto border-t border-white/10 bg-black relative z-20">
      <div className="flex flex-col md:flex-row items-start gap-12 md:gap-24">
        {/* Sticky Header */}
        <div className="md:w-1/3 md:sticky md:top-32 self-start">
          <h2 className="text-4xl font-bold mb-6 tracking-tight text-white">{experience.title}</h2>
          <p className="text-gray-400 text-lg leading-relaxed">
            My professional journey and the companies I've had the privilege to work with.
          </p>
        </div>

        {/* Stacking Cards List */}
        <div className="md:w-2/3 w-full flex flex-col gap-6 pb-32">
          {experience.jobs.map((job, index) => (
            <div 
              key={index}
              className="sticky transition-all duration-300"
              style={{
                top: `${140 + (index * 15)}px`,
                marginBottom: index === experience.jobs.length - 1 ? 0 : '60px',
                zIndex: index + 1
              }}
            >
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="bg-neutral-900/90 backdrop-blur-xl border border-white/10 p-8 rounded-2xl shadow-xl hover:border-white/20 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between mb-4">
                  <h3 className="text-2xl font-bold text-white">{job.role}</h3>
                  <span className="text-sm font-mono text-neutral-400 bg-white/5 px-3 py-1 rounded-full mt-2 sm:mt-0 inline-block">{job.period}</span>
                </div>
                
                <div className="text-lg text-neutral-300 font-medium mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    {job.company}
                </div>
                
                <p className="text-neutral-400 leading-relaxed text-lg">
                  {job.description}
                </p>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
