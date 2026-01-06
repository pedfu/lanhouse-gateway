import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ActionModal({ location, isOpen, onClose, onConfirm }) {
    if (!isOpen || !location) return null;

    // --- Content Components per Location Type ---

    const JobContent = () => {
        // Mock job ladder
        const jobs = [
            { level: 0, title: "Estagiário de Café", req: 0, pay: 50, cost: { time: 30, sanity: 10, health: 5 } },
            { level: 1, title: "Assistente de Papel", req: 2, pay: 100, cost: { time: 35, sanity: 15, health: 8 } },
            { level: 2, title: "Gerente Júnior", req: 5, pay: 200, cost: { time: 40, sanity: 20, health: 10 } },
            { level: 10, title: "CEO", req: 10, pay: 1000, cost: { time: 50, sanity: 30, health: 20 } }
        ];

        // Determine current accessible job (simplified logic: always show first few)
        return (
            <div className="space-y-4">
                <div className="bg-gray-100 p-4 rounded-xl border-2 border-gray-300 mb-4">
                     <p className="text-sm font-bold text-gray-500 uppercase">Seu Cargo Atual</p>
                     <h3 className="text-xl font-black">Desempregado</h3>
                </div>

                <div className="grid gap-3">
                    {jobs.slice(0, 3).map((job) => (
                        <button
                            key={job.level}
                            onClick={() => onConfirm('work', job.cost, { money: job.pay })}
                            className="flex items-center justify-between p-3 bg-white border-2 border-black rounded-xl hover:bg-blue-50 transition-colors group"
                        >
                            <div className="text-left">
                                <div className="font-bold text-lg group-hover:text-blue-600">{job.title}</div>
                                <div className="text-xs text-gray-500 font-bold">Req: Cérebro Lv {job.req}</div>
                            </div>
                            <div className="text-right">
                                <div className="text-green-600 font-black text-xl">+${job.pay}</div>
                                <div className="text-xs font-bold text-red-500">-{job.cost.time}% Tempo</div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        );
    };

    const FoodContent = () => (
        <div className="grid grid-cols-2 gap-4">
             {/* NPC */}
             <div className="col-span-2 flex items-center gap-4 bg-yellow-50 p-4 rounded-xl border-2 border-yellow-200 mb-2">
                 <div className="text-4xl">🐔</div>
                 <div className="chat-bubble bg-white p-2 rounded-lg border border-gray-200 text-sm italic">
                    "Vai querer batata com isso ou só a tristeza?"
                 </div>
             </div>

             {[
                 { id: 'fries', name: 'Batata Frita', price: 10, gain: { health: 2 }, cost: { time: 5 }, desc: "Rápido e oleoso." },
                 { id: 'burger', name: 'Mega Burgão', price: 25, gain: { health: 5 }, cost: { time: 10 }, desc: "Entope artérias." },
                 { id: 'salad', name: 'Salada Triste', price: 40, gain: { health: 15 }, cost: { time: 15 }, desc: "Gosto de nada." },
             ].map(item => (
                 <button
                    key={item.id}
                    onClick={() => onConfirm('eat', { money: item.price, time: item.cost.time }, item.gain)}
                    className="flex flex-col items-center p-4 border-2 border-dashed border-gray-400 rounded-xl hover:border-red-500 hover:bg-red-50 transition-all"
                 >
                     <div className="font-bold text-lg">{item.name}</div>
                     <div className="text-sm text-gray-500 mb-2">{item.desc}</div>
                     <div className="font-black text-green-600">${item.price}</div>
                 </button>
             ))}
        </div>
    );

    const EducationContent = () => (
         <div className="text-center">
             <div className="text-6xl mb-4">📚</div>
             <p className="mb-6 text-gray-600">Invista no seu cabeção para conseguir empregos melhores.</p>
             
             <button
                onClick={() => onConfirm('study', { money: 100, time: 40, sanity: 15 }, { brain: 1 })}
                className="w-full bg-orange-500 text-white font-black text-2xl py-4 rounded-xl border-4 border-orange-700 hover:scale-105 transition-transform"
             >
                 Estudar (+1 Cérebro)
                 <div className="text-sm font-normal opacity-80 mt-1">Custa $100 e 40% Tempo</div>
             </button>
         </div>
    );

    // --- Main Modal Structure ---

    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div 
                initial={{ scale: 0.8, y: 50, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="bg-white rounded-[40px] max-w-2xl w-full overflow-hidden border-8 border-black shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)]"
            >
                {/* Header */}
                <div className={`${location.color} p-6 border-b-4 border-black flex justify-between items-center relative overflow-hidden`}>
                    {/* Pattern Overlay */}
                    <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjZmZmIi8+CjxwYXRoIGQ9Ik0wIDBMOCA4Wk04IDBMMCA4WiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIxIi8+Cjwvc3ZnPg==')]"></div>
                    
                    <div className="relative z-10 flex items-center gap-4">
                        <span className="text-5xl drop-shadow-md">{location.icon}</span>
                        <h2 className="text-4xl font-black text-white uppercase stroke-text tracking-wider">{location.name}</h2>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="relative z-10 bg-black text-white w-12 h-12 rounded-full font-bold hover:rotate-90 transition-transform text-xl border-2 border-white"
                    >
                        ✕
                    </button>
                </div>

                {/* Body */}
                <div className="p-8 min-h-[300px] flex flex-col justify-center">
                    {location.type === 'job' && <JobContent />}
                    {location.type === 'food' && <FoodContent />}
                    {location.type === 'education' && <EducationContent />}
                    
                    {/* Generic Fallback for other locations */}
                    {!['job', 'food', 'education'].includes(location.type) && (
                         <div className="text-center text-gray-500 italic">
                             Conteúdo em construção para {location.name}...
                             <div className="mt-4">
                                <button
                                    onClick={() => onConfirm('relax', { time: 20 }, { sanity: 10 })}
                                    className="px-6 py-2 bg-gray-200 rounded-full font-bold hover:bg-gray-300"
                                >
                                    Relaxar (Genérico)
                                </button>
                             </div>
                         </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
