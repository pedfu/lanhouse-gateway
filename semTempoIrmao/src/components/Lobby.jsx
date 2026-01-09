import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { motion } from 'framer-motion';

const AVATARS = [
    { id: 'slime', name: 'Slime CEO', icon: '🦠', color: 'bg-green-100' },
    { id: 'robot', name: 'Robô Exausto', icon: '🤖', color: 'bg-gray-100' },
    { id: 'cat', name: 'Gato Executivo', icon: '😼', color: 'bg-orange-100' },
    { id: 'dog', name: 'Cão Investidor', icon: '🐶', color: 'bg-yellow-100' },
];

export default function Lobby() {
    const { createRoom, joinRoom, gameState, startGame, playerId, error, changeAvatar } = useGame();
    const [name, setName] = useState('');
    const [roomId, setRoomId] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0].id);
    const [view, setView] = useState('menu'); // menu | login | exit
    const [showSettings, setShowSettings] = useState(false);
    const [musicOn, setMusicOn] = useState(true);
    const [sfxOn, setSfxOn] = useState(true);
    const [onlineShortcut, setOnlineShortcut] = useState(false);
    const joinInputRef = useRef(null);

    useEffect(() => {
        if (view === 'login' && onlineShortcut) {
            joinInputRef.current?.focus();
        }
    }, [view, onlineShortcut]);

    const handlePlay = () => {
        setOnlineShortcut(false);
        setView('login');
    };

    const handleOnline = () => {
        setOnlineShortcut(true);
        setView('login');
    };

    const handleExit = () => {
        setView('exit');
        setOnlineShortcut(false);
    };

    const handleAvatarChange = (avatar) => {
        setSelectedAvatar(avatar);
        changeAvatar(avatar);
    };

    // Waiting Room View
    if (gameState) {
        const isHost = gameState.hostId === playerId;
        return (
            <div className="min-h-screen bg-gradient-to-b from-[#74d7ff] via-[#9ae5ff] to-[#c2f1ff] flex items-center justify-center p-6 relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-6 left-6 text-white font-black text-lg drop-shadow-[2px_2px_0px_rgba(0,0,0,0.25)] uppercase tracking-tight">
                        Sala de Espera
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-32 bg-white rounded-[50%] blur-2xl opacity-80" />
                    {[...Array(6)].map((_, idx) => (
                        <div
                            key={idx}
                            className="absolute bg-white/95 rounded-full blur-md shadow-md"
                            style={{
                                width: `${220 + idx * 15}px`,
                                height: `${110 + idx * 10}px`,
                                top: `${8 + idx * 11}%`,
                                left: `${idx * 14}%`,
                                opacity: 0.75
                            }}
                        />
                    ))}
                </div>

                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-[36px] p-8 max-w-5xl w-full shadow-[18px_18px_0px_0px_rgba(0,0,0,0.12)] border-b-[12px] border-[#1f4d91]/30 z-10"
                >
                    <div className="text-center mb-10">
                        <h2 className="text-5xl font-black text-[#1f4d91] uppercase tracking-tighter mb-2 drop-shadow-[3px_3px_0px_rgba(0,0,0,0.1)]">
                            Sala <span className="text-[#ff6ba4] underline decoration-wavy decoration-4">{gameState.id}</span>
                        </h2>
                        <p className="font-bold text-[#1f4d91]/70 text-xl">Aguardando jogadores...</p>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                        {/* Slots for players */}
                        {[0, 1, 2, 3].map((index) => {
                            const playerIds = Object.keys(gameState.players);
                            const player = gameState.players[playerIds[index]];
                            
                            if (player) {
                                return (
                                    <motion.div 
                                        key={player.id}
                                        layout
                                        className="aspect-[3/4] rounded-3xl border-4 border-[#1f4d91] bg-white flex flex-col items-center justify-center p-4 relative overflow-hidden shadow-[0_12px_0px_0px_rgba(0,0,0,0.08)]"
                                    >
                                        <div className={`absolute inset-0 opacity-20 ${AVATARS.find(a => a.id === player.avatar)?.color || 'bg-gray-100'}`}></div>
                                        <div className="text-8xl mb-4 relative z-10 filter drop-shadow-md">
                                            {AVATARS.find(a => a.id === player.avatar)?.icon}
                                        </div>
                                        <p className="font-black text-xl text-center relative z-10 truncate w-full">{player.name}</p>
                                        {player.isHost && <span className="bg-yellow-400 border-2 border-black px-2 py-1 rounded-full text-xs font-bold mt-2 relative z-10">HOST</span>}
                                        {player.id === playerId && (
                                            <div className="relative z-10 mt-4 w-full">
                                                <p className="text-xs font-black text-[#1f4d91] mb-2 text-center uppercase">Trocar avatar</p>
                                                <div className="grid grid-cols-4 gap-1">
                                                    {AVATARS.map((av) => (
                                                        <button
                                                            key={av.id}
                                                            onClick={() => handleAvatarChange(av.id)}
                                                            className={`aspect-square rounded-xl border-3 text-2xl flex items-center justify-center transition-all
                                                                ${player.avatar === av.id
                                                                    ? 'border-[#1f4d91] bg-blue-100 shadow'
                                                                    : 'border-transparent bg-white/70 hover:border-gray-200'}`}
                                                        >
                                                            {av.icon}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                );
                            } else {
                                return (
                                    <div key={`empty-${index}`} className="aspect-[3/4] rounded-3xl border-4 border-dashed border-gray-300 flex items-center justify-center">
                                        <span className="text-gray-300 font-black text-2xl uppercase">Vazio</span>
                                    </div>
                                );
                            }
                        })}
                    </div>

                    <div className="flex justify-center gap-6">
                        {isHost ? (
                            <button 
                                onClick={() => startGame(gameState.id)}
                                className="bg-[#1f4d91] text-white px-12 py-5 rounded-full font-black text-3xl hover:scale-105 transition-transform border-b-8 border-[#163a6e] active:border-b-0 active:translate-y-2 shadow-xl"
                            >
                                COMEÇAR AGORA!
                            </button>
                        ) : (
                            <div className="flex items-center gap-3 text-2xl font-bold text-[#1f4d91]/60 animate-pulse">
                                <span>☕</span> Esperando o Host terminar o café...
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        );
    }

    // Intro Menu View
    if (view === 'menu') {
        return (
            <div className="relative min-h-screen bg-gradient-to-b from-[#74d7ff] via-[#9ae5ff] to-[#c2f1ff] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-6 left-6 text-white font-black text-lg drop-shadow-[2px_2px_0px_rgba(0,0,0,0.25)] uppercase tracking-tight">
                        Subir na Vida! - No Time to Relax com os Amigos
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-32 bg-white rounded-[50%] blur-2xl opacity-80" />
                    {[...Array(6)].map((_, idx) => (
                        <div
                            key={idx}
                            className="absolute bg-white/95 rounded-full blur-md shadow-md"
                            style={{
                                width: `${220 + idx * 15}px`,
                                height: `${110 + idx * 10}px`,
                                top: `${10 + idx * 12}%`,
                                left: `${idx * 14}%`,
                                opacity: 0.8
                            }}
                        />
                    ))}
                </div>

                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="relative z-10 text-center px-6"
                >
                    <div className="inline-block mb-10">
                        <div className="flex flex-col items-center gap-2">
                            <span className="bg-white/0 px-4 py-2 text-3xl font-black text-white drop-shadow-[3px_3px_0px_rgba(0,0,0,0.25)] uppercase tracking-tight">
                                No time
                            </span>
                            <div className="flex items-center gap-2 bg-white px-6 py-4 rounded-[20px] shadow-[0_20px_0px_0px_rgba(0,120,200,0.2)] rotate-[-4deg] border-b-[10px] border-[#2d5fa3]">
                                <span className="text-[64px] font-black text-[#1f4d91] leading-none tracking-tight">to</span>
                                <div className="flex items-center gap-3">
                                    <span className="text-[64px] font-black text-[#1f4d91] leading-none tracking-tight uppercase">Relax</span>
                                    <span className="text-[56px] font-black text-[#ff6ba4] leading-none">😵</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 items-center">
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={handlePlay}
                            className="w-72 bg-white text-[#1f4d91] font-black text-3xl uppercase tracking-tight py-4 rounded-[18px] border-b-[10px] border-[#1f4d91]/60 shadow-[0_12px_0px_0px_rgba(0,0,0,0.15)]"
                        >
                            Jogar
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={handleOnline}
                            className="w-72 bg-white text-[#1f4d91] font-black text-3xl uppercase tracking-tight py-4 rounded-[18px] border-b-[10px] border-[#1f4d91]/60 shadow-[0_12px_0px_0px_rgba(0,0,0,0.15)]"
                        >
                            Online
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setShowSettings(true)}
                            className="w-72 bg-white text-[#1f4d91] font-black text-3xl uppercase tracking-tight py-4 rounded-[18px] border-b-[10px] border-[#1f4d91]/60 shadow-[0_12px_0px_0px_rgba(0,0,0,0.15)]"
                        >
                            Configurações
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={handleExit}
                            className="w-72 bg-white text-[#1f4d91] font-black text-3xl uppercase tracking-tight py-4 rounded-[18px] border-b-[10px] border-[#1f4d91]/60 shadow-[0_12px_0px_0px_rgba(0,0,0,0.15)]"
                        >
                            Sair
                        </motion.button>
                    </div>
                </motion.div>

                {showSettings && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-20">
                        <div className="bg-white rounded-3xl p-8 w-[420px] shadow-2xl border-4 border-[#1f4d91]">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-2xl font-black text-[#1f4d91] uppercase tracking-tight">Configurações</h3>
                                <button onClick={() => setShowSettings(false)} className="text-[#1f4d91] font-black">✖</button>
                            </div>
                            <div className="space-y-4 text-left">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-black text-lg text-[#1f4d91]">Música</p>
                                        <p className="text-sm text-gray-500">Lig/Deslig efeitos de fundo</p>
                                    </div>
                                    <button
                                        onClick={() => setMusicOn(!musicOn)}
                                        className={`px-4 py-2 rounded-full font-black border-2 ${musicOn ? 'bg-green-100 border-green-500 text-green-700' : 'bg-gray-100 border-gray-300 text-gray-500'}`}
                                    >
                                        {musicOn ? 'Ligado' : 'Desligado'}
                                    </button>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-black text-lg text-[#1f4d91]">Sons</p>
                                        <p className="text-sm text-gray-500">Cliques e notificações</p>
                                    </div>
                                    <button
                                        onClick={() => setSfxOn(!sfxOn)}
                                        className={`px-4 py-2 rounded-full font-black border-2 ${sfxOn ? 'bg-green-100 border-green-500 text-green-700' : 'bg-gray-100 border-gray-300 text-gray-500'}`}
                                    >
                                        {sfxOn ? 'Ligado' : 'Desligado'}
                                    </button>
                                </div>
                                <button
                                    onClick={() => setShowSettings(false)}
                                    className="w-full mt-4 bg-[#1f4d91] text-white font-black py-3 rounded-2xl border-b-4 border-[#163a6e] active:border-b-0 active:translate-y-1"
                                >
                                    Voltar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // Exit / goodbye screen
    if (view === 'exit') {
        return (
            <div className="min-h-screen bg-gradient-to-b from-[#74d7ff] to-[#c2f1ff] flex flex-col items-center justify-center text-center gap-6">
                <div className="bg-white px-10 py-8 rounded-[28px] shadow-[0_14px_0px_0px_rgba(0,0,0,0.12)] border-b-[10px] border-[#1f4d91]/60">
                    <p className="text-4xl font-black text-[#1f4d91] uppercase">Até logo!</p>
                    <p className="text-lg text-[#1f4d91]">Volte quando quiser jogar.</p>
                </div>
                <button
                    onClick={() => setView('menu')}
                    className="bg-white text-[#1f4d91] font-black px-8 py-3 rounded-2xl border-b-[8px] border-[#1f4d91]/60 shadow-[0_10px_0px_0px_rgba(0,0,0,0.12)]"
                >
                    Voltar ao menu
                </button>
            </div>
        );
    }

    // Login / Join View
    return (
        <div className="min-h-screen bg-gradient-to-b from-[#74d7ff] via-[#9ae5ff] to-[#c2f1ff] flex flex-col items-center justify-center p-6 overflow-hidden relative">
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-4 left-4 pointer-events-auto">
                    <button
                        onClick={() => setView('menu')}
                        className="bg-white/90 text-[#1f4d91] font-black px-4 py-2 rounded-xl border-b-4 border-[#1f4d91]/40 shadow-[0_8px_0px_0px_rgba(0,0,0,0.08)]"
                    >
                        ← Menu
                    </button>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-white rounded-[50%] blur-2xl opacity-70" />
            </div>

            <motion.div 
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="relative z-10 max-w-md w-full"
            >
                <h1 className="text-6xl font-black text-center mb-10 uppercase tracking-tighter leading-[0.9] drop-shadow-[5px_5px_0px_rgba(0,0,0,0.3)] text-white">
                    {onlineShortcut ? 'Modo Online' : 'Prepare-se'}
                </h1>

                <div className="bg-white rounded-[32px] p-8 shadow-[15px_15px_0px_0px_rgba(0,0,0,0.15)] border-b-[12px] border-[#1f4d91]/30">
                    {error && (
                        <div className="bg-red-100 border-l-8 border-red-500 text-red-700 p-4 mb-6 font-bold" role="alert">
                            😡 {error}
                        </div>
                    )}

                    <div className="space-y-6">
                        <div>
                            <label className="block font-black text-lg mb-2 uppercase text-[#1f4d91]">Quem é você?</label>
                            <input 
                                type="text" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full p-4 border-4 border-[#1f4d91]/30 rounded-2xl font-bold text-2xl focus:outline-none focus:ring-4 ring-[#1f4d91]/40 transition-all bg-gray-50"
                                placeholder="Seu Apelido"
                            />
                        </div>

                        <div>
                            <label className="block font-black text-lg mb-2 uppercase text-[#1f4d91]">Seu Avatar</label>
                            <div className="grid grid-cols-4 gap-2">
                                {AVATARS.map((av) => (
                                    <button
                                        key={av.id}
                                        onClick={() => setSelectedAvatar(av.id)}
                                        className={`aspect-square rounded-2xl border-4 transition-all flex items-center justify-center text-3xl
                                            ${selectedAvatar === av.id 
                                                ? 'border-[#1f4d91] bg-blue-100 scale-110 shadow-lg' 
                                                : 'border-transparent hover:border-gray-200 opacity-60 hover:opacity-100 grayscale hover:grayscale-0'}`}
                                    >
                                        {av.icon}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="h-1 bg-gray-200 rounded-full my-4"></div>

                        <div className="space-y-3">
                            <button 
                                onClick={() => name && createRoom(name, selectedAvatar)}
                                disabled={!name}
                                className="w-full bg-[#1f4d91] text-white p-5 rounded-2xl font-black text-xl uppercase tracking-wider hover:bg-[#183a6c] transition-transform active:scale-95 disabled:opacity-50"
                            >
                                Criar Nova Sala
                            </button>
                            
                            <div className="flex flex-col gap-2">
                                <label className="font-black text-sm uppercase text-gray-500">Já tem um código?</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text"
                                        ref={joinInputRef}
                                        value={roomId}
                                        onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                                        placeholder="CÓDIGO"
                                        className="flex-1 p-4 border-4 border-gray-300 rounded-2xl text-center font-mono font-bold uppercase text-xl placeholder-gray-300 focus:border-[#1f4d91] focus:outline-none"
                                        maxLength={6}
                                    />
                                    <button 
                                        onClick={() => name && roomId && joinRoom(roomId, name, selectedAvatar)}
                                        disabled={!name || roomId.length !== 6}
                                        className="flex-1 bg-white text-[#1f4d91] p-4 rounded-2xl font-black text-xl uppercase border-b-8 border-[#1f4d91]/40 active:border-b-0 active:translate-y-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_10px_0px_0px_rgba(0,0,0,0.08)]"
                                    >
                                        Entrar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
