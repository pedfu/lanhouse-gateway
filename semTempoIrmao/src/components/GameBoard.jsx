import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Refined Layout matching the "City Block" style
// Coordinates based on a 1200x900 map centered on a park
const LOCATIONS = [
    // Top Left Area
    { id: 'food', name: "Rick's Burgers", color: 'bg-red-500', icon: '🐔', x: 250, y: 200, type: 'food' },
    
    // Top Middle/Right
    { id: 'home', name: 'Apartamento', color: 'bg-yellow-400', icon: '🏢', x: 600, y: 150, type: 'home' },
    { id: 'shop', name: 'Shopping', color: 'bg-pink-500', icon: '🛍️', x: 950, y: 200, type: 'shop' },

    // Middle Ring
    { id: 'gym', name: 'Pump It Gym', color: 'bg-orange-600', icon: '💪', x: 200, y: 500, type: 'health' },
    { id: 'bank', name: 'Banco Central', color: 'bg-green-600', icon: '🏦', x: 1000, y: 500, type: 'bank' }, // New Node

    // Bottom Area
    { id: 'school', name: 'Brainiac Uni', color: 'bg-blue-500', icon: '🎓', x: 300, y: 750, type: 'education' },
    { id: 'work', name: 'MegaCorp', color: 'bg-gray-700', icon: '💼', x: 900, y: 750, type: 'job' },
    { id: 'park', name: 'Central Park', color: 'bg-green-400', icon: '🌳', x: 600, y: 500, type: 'relax' }, // Center Hub
];

// Visual Paths connecting nodes
const PATHS = [
    // Outer Ring
    ['food', 'home'], ['home', 'shop'],
    ['shop', 'bank'], ['bank', 'work'],
    ['work', 'school'], ['school', 'gym'],
    ['gym', 'food'],
    
    // Inner Connections to Park
    ['food', 'park'], ['home', 'park'], ['shop', 'park'],
    ['bank', 'park'], ['work', 'park'], ['school', 'park'], ['gym', 'park']
];

// Helper for circular progress
const StatCircle = ({ value, max, color, icon, label, radius = 30 }) => {
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / max) * circumference;
    
    return (
        <div className="relative flex flex-col items-center group">
            <svg className="transform -rotate-90 w-16 h-16 drop-shadow-sm">
                <circle className="text-gray-300" strokeWidth="6" stroke="currentColor" fill="white" r={radius} cx="32" cy="32"/>
                <motion.circle
                    className={color}
                    strokeWidth="6"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r={radius}
                    cx="32"
                    cy="32"
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-xl">
                {icon}
            </div>
             {/* Tooltip */}
            <div className="absolute -bottom-6 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                {label}: {value}%
            </div>
        </div>
    );
};

const PlayerCorner = ({ player, position, isCurrent }) => {
    if (!player) return null;

    // Corner positions classes
    const posClasses = {
        'top-left': 'top-4 left-4',
        'top-right': 'top-4 right-4',
        'bottom-left': 'bottom-4 left-4',
        'bottom-right': 'bottom-4 right-4'
    };

    return (
        <div className={`absolute ${posClasses[position]} z-40 flex flex-col items-center pointer-events-none`}>
            {/* Avatar Circle */}
            <motion.div 
                animate={{ scale: isCurrent ? 1.1 : 1 }}
                className={`relative w-28 h-28 rounded-full border-8 border-black bg-white flex items-center justify-center shadow-xl overflow-hidden ${isCurrent ? 'ring-8 ring-yellow-400' : ''}`}
            >
                <div className="text-6xl">{player.avatar === 'slime' ? '🦠' : player.avatar === 'robot' ? '🤖' : player.avatar === 'cat' ? '😼' : '🐶'}</div>
            </motion.div>
            
            {/* Name Badge */}
            <div className={`mt-[-15px] bg-black text-white px-4 py-1 rounded-full border-2 border-white font-black text-lg shadow-md z-10 uppercase ${isCurrent ? 'bg-yellow-400 text-black' : ''}`}>
                {player.name}
            </div>

            {/* Stats Satellites */}
            <div className="flex gap-2 mt-2 bg-white/80 p-2 rounded-xl backdrop-blur-sm border-2 border-black/10">
                <StatCircle value={player.time} max={100} color="text-yellow-400" icon="⚡" label="Tempo" radius={18} />
                <StatCircle value={player.money} max={2000} color="text-green-500" icon="$" label="Grana" radius={18} />
                <StatCircle value={player.health} max={100} color="text-red-500" icon="❤️" label="Saúde" radius={18} />
                <StatCircle value={player.sanity} max={100} color="text-purple-500" icon="🧠" label="Sanidade" radius={18} />
            </div>
        </div>
    );
};

export default function GameBoard({ gameState, playerId, onAction, onEndTurn }) {
    const myPlayer = gameState.players[playerId];
    const isMyTurn = gameState.currentPlayerId === playerId;
    
    // Get list of players for corners
    const playerIds = Object.keys(gameState.players);
    const getPlayerAt = (idx) => gameState.players[playerIds[idx]];

    return (
        <div className="h-screen w-full bg-[#87CEEB] flex flex-col overflow-hidden relative font-sans text-black selection:bg-none">
            
            {/* --- PLAYER HUD CORNERS --- */}
            <PlayerCorner player={getPlayerAt(0)} position="top-left" isCurrent={gameState.currentPlayerId === playerIds[0]} />
            <PlayerCorner player={getPlayerAt(1)} position="bottom-left" isCurrent={gameState.currentPlayerId === playerIds[1]} />
            <PlayerCorner player={getPlayerAt(2)} position="bottom-right" isCurrent={gameState.currentPlayerId === playerIds[2]} />
            <PlayerCorner player={getPlayerAt(3)} position="top-right" isCurrent={gameState.currentPlayerId === playerIds[3]} />

            {/* --- TURN INDICATOR (Top Center) --- */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50">
                 <div className="bg-white border-4 border-black px-8 py-3 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center">
                    <h1 className="font-black text-2xl uppercase tracking-widest text-black">
                        Semana <span className="text-red-500 text-3xl">{gameState.currentWeek}</span>
                    </h1>
                    <div className="text-xs font-bold text-gray-400 tracking-wider">
                         {isMyTurn ? "SEU TURNO!" : `VEZ DE ${gameState.players[gameState.currentPlayerId].name}`}
                    </div>
                 </div>
            </div>

            {/* --- MAP CONTAINER --- */}
            <div className="flex-1 relative flex items-center justify-center bg-[#7cfc00] overflow-hidden">
                {/* Background Texture/Gradient */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#a0e856,#6ccf26)]"></div>
                
                {/* Rolling Hills Background (Decorative) */}
                <svg className="absolute w-full h-full pointer-events-none opacity-20" preserveAspectRatio="none">
                     <path d="M0,800 Q300,700 600,800 T1200,800 V1000 H0 Z" fill="#4a9c18" />
                     <path d="M0,200 Q400,100 800,200 T1600,100 V0 H0 Z" fill="#87CEEB" />
                </svg>

                {/* THE MAP BOARD */}
                <div className="relative w-[1200px] h-[900px] scale-[0.8] md:scale-[0.6] lg:scale-[0.8] xl:scale-90 transition-transform origin-center">
                    
                    {/* Roads Layer */}
                    <svg className="absolute inset-0 w-full h-full z-0 pointer-events-none drop-shadow-xl">
                        {PATHS.map(([startId, endId], i) => {
                            const start = LOCATIONS.find(l => l.id === startId);
                            const end = LOCATIONS.find(l => l.id === endId);
                            if(!start || !end) return null;
                            return (
                                <g key={i}>
                                    {/* Road Border */}
                                    <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="black" strokeWidth="40" strokeLinecap="round" />
                                    {/* Road Asphalt */}
                                    <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#555" strokeWidth="32" strokeLinecap="round" />
                                    {/* Road Dashes */}
                                    <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#eee" strokeWidth="4" strokeDasharray="20,30" strokeLinecap="round" />
                                </g>
                            );
                        })}
                    </svg>

                    {/* Nodes / Buildings */}
                    {LOCATIONS.map((loc) => (
                        <motion.button
                            key={loc.id}
                            style={{ left: loc.x, top: loc.y }}
                            className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10 group"
                            whileHover={{ scale: 1.15, rotate: -2, zIndex: 60 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => onAction(loc)}
                            disabled={!isMyTurn}
                        >
                            <div className="relative flex flex-col items-center">
                                {/* Building Shadow */}
                                <div className="absolute top-4 left-4 w-32 h-32 bg-black/40 rounded-3xl blur-sm transform skew-x-12"></div>
                                
                                {/* Building Block */}
                                <div className={`relative w-32 h-32 ${loc.color} rounded-3xl border-[6px] border-black flex items-center justify-center transition-all`}>
                                    {/* Roof/3D Effect */}
                                    <div className="absolute inset-x-0 -bottom-4 h-8 bg-black/20 rounded-b-xl"></div>
                                    <span className="text-6xl filter drop-shadow-md z-10">{loc.icon}</span>
                                </div>

                                {/* Label Board */}
                                <div className="mt-[-10px] bg-white border-4 border-black px-4 py-1 rotate-2 group-hover:rotate-0 transition-transform shadow-lg z-20">
                                    <span className="font-black text-lg uppercase whitespace-nowrap">{loc.name}</span>
                                </div>
                            </div>
                        </motion.button>
                    ))}

                    {/* Players Avatars on Map */}
                    <AnimatePresence>
                        {Object.values(gameState.players).map((p) => {
                             const loc = LOCATIONS.find(l => l.id === p.position) || LOCATIONS.find(l => l.id === 'home');
                             
                             return (
                                <motion.div
                                    key={p.id}
                                    initial={{ x: loc.x, y: loc.y }}
                                    animate={{ 
                                        x: loc.x, 
                                        y: loc.y,
                                        y: [loc.y, loc.y - 15, loc.y], 
                                    }}
                                    transition={{ 
                                        x: { duration: 0.8, ease: "backOut" },
                                        y: { duration: 0.8, ease: "backOut" },
                                        default: { repeat: Infinity, repeatType: "reverse", duration: 1.5 }
                                    }}
                                    className="absolute z-30 pointer-events-none"
                                >
                                    <div className="relative -mt-24 -ml-8 hover:z-50">
                                        {/* Player Pin Body */}
                                        <div className="w-16 h-16 bg-white border-4 border-black rounded-full flex items-center justify-center shadow-2xl relative z-10">
                                            <span className="text-4xl">{p.avatar === 'slime' ? '🦠' : p.avatar === 'robot' ? '🤖' : p.avatar === 'cat' ? '😼' : '🐶'}</span>
                                        </div>
                                        {/* Pin Point */}
                                        <div className="w-4 h-4 bg-black rotate-45 absolute bottom-0 left-1/2 -translate-x-1/2 -mb-2"></div>
                                    </div>
                                </motion.div>
                             );
                        })}
                    </AnimatePresence>

                </div>
            </div>

            {/* End Turn Button (Bottom Center) */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50">
                 <button
                    onClick={onEndTurn}
                    disabled={!isMyTurn}
                    className={`
                        group relative px-10 py-4 font-black text-2xl uppercase tracking-widest transition-all hover:-translate-y-2
                        ${isMyTurn ? '' : 'opacity-50 grayscale cursor-not-allowed'}
                    `}
                >
                    <div className="absolute inset-0 bg-black rounded-2xl transform translate-y-2 translate-x-2 group-hover:translate-y-3 group-hover:translate-x-3 transition-transform"></div>
                    <div className={`relative bg-red-500 text-white border-4 border-black rounded-2xl px-10 py-4 flex items-center gap-4 ${isMyTurn ? 'hover:bg-red-400' : ''}`}>
                        <span>{isMyTurn ? "Encerrar Dia" : "Aguardando..."}</span>
                        {isMyTurn && <span className="text-3xl animate-bounce">🌙</span>}
                    </div>
                </button>
            </div>
        </div>
    );
}
