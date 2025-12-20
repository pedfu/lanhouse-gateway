import React from 'react';
import { Card, Input, Button } from '../UIComponents';
import { Activity, AlertTriangle, Palette, Radio } from 'lucide-react';
import TutorialModal from '../common/TutorialModal';
import AvatarSelector from '../common/AvatarSelector';

export default function LobbyMenu({ 
    THEME, 
    nickname, 
    setNickname, 
    user, 
    avatarSeed, 
    setAvatarSeed, 
    isVip, 
    setIsVip, 
    showAvatarSelector, 
    setShowAvatarSelector, 
    saveUserProfile, 
    createRoom, 
    roomCode, 
    setRoomCode, 
    joinRoom, 
    error, 
    handleLogout, 
    showTutorial, 
    setShowTutorial, 
    saveAvatarSeed 
}) {
    return (
      <div className={`min-h-screen ${THEME.bg} flex items-center justify-center p-4 font-sans overflow-hidden`}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
             <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-cyan-400 rounded-full blur-[120px] opacity-20 animate-pulse"></div>
             <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-fuchsia-400 rounded-full blur-[120px] opacity-20 animate-pulse"></div>
        </div>

        <div className="max-w-md w-full space-y-8 text-center relative z-10">
          <div>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white border-2 border-slate-100 shadow-xl text-fuchsia-500 mb-4 transform hover:scale-110 transition-transform duration-300">
                <Radio size={32} className="drop-shadow-sm" />
            </div>
            <h1 className="text-5xl font-black mb-2 text-slate-900 tracking-tight">Olá, <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-500 to-cyan-500">{nickname}</span></h1>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">{user?.email}</p>
          </div>
          
          <Card className={`space-y-6 ${THEME.paper} border-2 border-slate-100 text-slate-900 shadow-2xl rounded-[2.5rem]`}>
            <div className="flex justify-center mb-4 relative">
              <div className={`w-32 h-32 bg-white rounded-[2rem] flex items-center justify-center border-4 ${isVip ? 'border-yellow-400' : 'border-fuchsia-400'} overflow-hidden relative transition-all cursor-pointer shadow-xl hover:shadow-2xl hover:scale-105 group`} onClick={() => setShowAvatarSelector(true)}>
                 <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${avatarSeed}`} alt="avatar" className="w-full h-full object-cover" />
                 <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <button onClick={(e) => { e.stopPropagation(); setShowAvatarSelector(true); }} className="bg-white p-2 border-2 border-fuchsia-400 rounded-xl shadow-lg text-fuchsia-600 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all"><Palette size={20}/></button>
                 </div>
              </div>
            </div>

            <div className="space-y-2 bg-slate-50 p-6 rounded-3xl border-2 border-slate-100">
              <p className="text-xs font-black text-slate-400 mb-2 uppercase tracking-widest text-left pl-2">Sua Identidade</p>
              <div className="flex gap-2">
                <input 
                  value={nickname} 
                  onChange={(e) => setNickname(e.target.value)} 
                  placeholder="Seu Nome" 
                  maxLength={20}
                  className={`flex-1 ${THEME.input}`}
                />
                <button 
                  onClick={async () => {
                    if (user?.uid && nickname.trim()) {
                      await saveUserProfile(user.uid, nickname.trim());
                    }
                  }}
                  disabled={!nickname.trim()}
                  className={`px-6 font-black rounded-2xl uppercase text-sm transition-all ${THEME.buttonSecondary}`}
                >
                  Salvar
                </button>
              </div>
              <p className="text-xs text-slate-400 font-bold text-right pr-2">{nickname.length}/20</p>
            </div>
              
            <div className="pt-6 border-t-2 border-slate-100 space-y-4">
              <button 
                onClick={createRoom} 
                disabled={!nickname.trim()}
                className={`w-full py-4 font-black rounded-2xl uppercase tracking-widest text-lg transition-all ${THEME.button}`}
              >
                Criar Nova Sala
              </button>
                
              <div className="flex gap-2">
                <input 
                  value={roomCode} 
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())} 
                  placeholder="CÓDIGO" 
                  maxLength={6}
                  className={`flex-1 text-center font-mono tracking-widest text-2xl uppercase ${THEME.input} focus:border-cyan-500`}
                />
                <button 
                  onClick={joinRoom}
                  disabled={!nickname.trim() || !roomCode.trim()}
                  className={`px-8 font-black rounded-2xl uppercase tracking-wider transition-all ${THEME.buttonSecondary}`}
                >
                  Entrar
                </button>
              </div>
              
              {error && (
                <div className="bg-red-50 border-2 border-red-200 p-4 rounded-2xl animate-bounce">
                  <p className="text-red-500 text-sm font-black">{error}</p>
                </div>
              )}
            </div>
            
            <div className="flex gap-2 pt-2">
              <button onClick={() => setShowTutorial(true)} className="text-xs text-slate-400 hover:text-cyan-500 font-bold transition-colors flex items-center justify-center gap-1 flex-1">
                <Activity size={14}/> Como Jogar
              </button>
            </div>

            <div className="pt-4 border-t-2 border-slate-100">
              <button onClick={handleLogout} className="w-full py-3 text-xs font-black text-red-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                Sair da Frequência
              </button>
            </div>
          </Card>
        </div>

        <TutorialModal showTutorial={showTutorial} setShowTutorial={setShowTutorial} />
        <AvatarSelector 
          showAvatarSelector={showAvatarSelector} 
          setShowAvatarSelector={setShowAvatarSelector}
          avatarSeed={avatarSeed}
          setAvatarSeed={setAvatarSeed}
          user={user}
          saveAvatarSeed={saveAvatarSeed}
        />
      </div>
    );
}
