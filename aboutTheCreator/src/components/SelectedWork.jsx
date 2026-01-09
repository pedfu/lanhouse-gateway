import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

export default function SelectedWork() {
  const { getData, t } = useLanguage();
  const work = getData('work');

  return (
    <section id="work" className="py-20 px-8 sm:px-20 max-w-7xl mx-auto border-t border-white/10 bg-black relative z-20">
      <div className="flex flex-col md:flex-row items-start gap-12 md:gap-24">
        {/* Sticky Header */}
        <div className="md:w-1/3 md:sticky md:top-32 self-start">
          <h2 className="text-4xl font-bold mb-6 tracking-tight text-white">{work.title}</h2>
          <p className="text-gray-400 text-lg leading-relaxed">
            A curated selection of projects that showcase my passion for building high-quality software.
          </p>
        </div>

        {/* Stacking Cards */}
        <div className="md:w-2/3 w-full flex flex-col gap-8 pb-32">
          {work.projects.map((project, index) => (
            <div 
                key={project.id} 
                className="sticky transition-all duration-500"
                style={{
                    top: `${120 + (index * 20)}px`,
                    marginBottom: index === work.projects.length - 1 ? 0 : '100px', // Extra space for scroll feel
                    zIndex: index + 1
                }}
            >
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5 }}
                className={`relative h-[450px] rounded-2xl overflow-hidden border border-white/10 shadow-2xl ${project.color || 'bg-neutral-900'} group`}
              >
                 {/* Background Glow */}
                 <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-50"></div>
                 
                 <div className="absolute inset-0 flex flex-col justify-between p-8">
                    <div className="flex justify-between items-start">
                        <span className="text-xs font-mono border border-white/20 px-3 py-1 rounded-full uppercase tracking-wider text-white/80 bg-black/20 backdrop-blur-sm">
                            Project {project.id < 10 ? `0${project.id}` : project.id}
                        </span>
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="text-4xl md:text-6xl font-black text-white/10 uppercase tracking-tighter text-center px-4 group-hover:text-white/20 transition-colors duration-500">
                            {t('work.preview')}
                        </span>
                    </div>

                    <div className="relative z-10 bg-black/40 backdrop-blur-md p-6 rounded-xl border border-white/5 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                        <h3 className="text-3xl font-bold text-white mb-2">{project.title}</h3>
                        <p className="text-gray-300 font-medium">{project.desc}</p>
                    </div>
                 </div>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
