import React from 'react';
import { Card, Button } from '../UIComponents';
import { Share2, Crown, Users } from 'lucide-react';
import { THEME } from '../../utils/constants';

export default function Lobby({ 
    gameState, 
    players, 
    user, 
    copyRoomLink, 
    copySuccess, 
    startGame,
    setMode,
    switchTeam
}) {
    const myTeam = players.find(p => p.id === user?.uid)?.team;

    return (
        <div className="flex-1 flex flex-col gap-6">
            <div className="text-center py-8">
              <h2 className="text-4xl font-black mb-2 text-slate-900 tracking-tight">Sala de Frequência</h2>
              <p className="text-slate-500 font-medium">Aguardando sincronização cerebral...</p>
              
              <div className="mt-6 flex flex-col items-center gap-2">
                <Button 
                  onClick={copyRoomLink}
                  variant="secondary"
                  className="flex items-center justify-center gap-2 text-sm bg-white border-slate-200 shadow-sm hover:bg-slate-50"
                >
                  <Share2 size={18} />
                  Convidar Sintonizadores
                </Button>
                {copySuccess && (
                  <p className="text-sm text-fuchsia-500 font-bold animate-pulse">
                    ✓ Link copiado!
                  </p>
                )}
              </div>
            </div>

            {/* Game Mode Selector (Host Only) */}
            {gameState.hostId === user?.uid && (
                 <div className="p-6 bg-white border-2 border-slate-100 rounded-2xl shadow-xl shadow-slate-200/50 max-w-2xl mx-auto w-full">
                     <h3 className="font-bold mb-4 text-slate-400 text-center uppercase tracking-widest text-xs">Modo de Transmissão</h3>
                     <div className="flex gap-4 justify-center">
                         <button 
                            onClick={() => setMode('SINGLE')}
                            className={`flex-1 py-4 font-bold border-2 rounded-xl transition-all ${gameState.mode === 'SINGLE' ? 'bg-cyan-50 border-cyan-400 text-cyan-600 shadow-lg shadow-cyan-100' : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}`}
                         >
                             Individual
                         </button>
                         <button 
                            onClick={() => setMode('TEAM')}
                            className={`flex-1 py-4 font-bold border-2 rounded-xl transition-all ${gameState.mode === 'TEAM' ? 'bg-fuchsia-50 border-fuchsia-400 text-fuchsia-600 shadow-lg shadow-fuchsia-100' : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}`}
                         >
                             Equipes
                         </button>
                     </div>
                 </div>
            )}

            {/* Player List / Team List */}
            {gameState.mode === 'SINGLE' ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {players.length > 0 ? (
                    players.map((p) => {
                      if (!p || !p.id) return null;
                      return (
                        <div key={p.id} className="relative group">
                          <Card className={`flex flex-col items-center gap-3 p-6 transition-transform hover:-translate-y-1 border-2 ${p.isVip ? 'border-yellow-400 bg-yellow-50' : 'border-slate-100 bg-white'} shadow-lg shadow-slate-200/50`}>
                            <div className="w-20 h-20 rounded-full border-4 border-white overflow-hidden bg-slate-100 relative shadow-md">
                               <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${p.avatar || 0}`} alt={p.nickname || 'Jogador'} />
                               {p.isVip && <div className="absolute top-0 right-0 bg-yellow-400 text-white p-1.5 rounded-bl-xl shadow-sm"><Crown size={14}/></div>}
                            </div>
                            <span className="font-bold truncate w-full text-center flex items-center justify-center gap-1 text-slate-900">
                                {p.nickname || 'Sem nome'}
                            </span>
                            {p.isMaster && <span className="text-xs bg-fuchsia-100 text-fuchsia-600 px-3 py-1 rounded-full font-bold uppercase tracking-wider">Mestre</span>}
                            <span className="text-xs text-slate-400 font-mono font-bold">
                                {p.totalScore !== undefined ? `${p.totalScore} pts` : '0 pts'}
                            </span>
                          </Card>
                        </div>
                      );
                    })
                  ) : (
                    <div className="col-span-full text-center text-slate-400 py-8">
                      <p>Carregando sintonizadores...</p>
                    </div>
                  )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto w-full">
                     {[1, 2].map(teamId => (
                         <div key={teamId} className={`border-2 rounded-3xl p-6 transition-all ${teamId === 1 ? 'border-cyan-100 bg-cyan-50/50' : 'border-fuchsia-100 bg-fuchsia-50/50'}`}>
                             <div className="flex justify-between items-center mb-6 border-b border-slate-200/50 pb-4">
                                 <h3 className={`font-black text-xl flex items-center gap-2 ${teamId === 1 ? 'text-cyan-600' : 'text-fuchsia-600'}`}>
                                     <Users size={24} />
                                     Equipe {teamId}
                                 </h3>
                                 <button 
                                    onClick={() => switchTeam(teamId)}
                                    className={`text-xs font-bold px-4 py-2 rounded-lg transition-all shadow-sm ${myTeam === teamId 
                                        ? 'bg-emerald-500 text-white cursor-default shadow-emerald-200' 
                                        : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}
                                    disabled={myTeam === teamId}
                                 >
                                    {myTeam === teamId ? 'Sua Equipe' : 'Entrar'}
                                 </button>
                             </div>
                             <div className="space-y-3">
                                 {players.filter(p => p.team === teamId).map(p => (
                                     <div key={p.id} className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-xl shadow-sm">
                                         <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-50 border-2 border-slate-100">
                                            <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${p.avatar}`} alt="avatar" />
                                         </div>
                                         <span className="font-bold text-sm truncate text-slate-800 flex-1">{p.nickname}</span>
                                         {p.isVip && <Crown size={16} className="text-yellow-400 fill-yellow-400" />}
                                     </div>
                                 ))}
                                 {players.filter(p => p.team === teamId).length === 0 && (
                                     <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl">
                                         <p className="text-sm text-slate-400 italic">Nenhum sintonizador</p>
                                     </div>
                                 )}
                             </div>
                         </div>
                     ))}
                </div>
            )}

            <div className="mt-auto flex flex-col items-center justify-center py-8 gap-4">
              {gameState.hostId === user?.uid ? (
                <Button onClick={startGame} disabled={players.length < 2} className="w-full max-w-md text-xl py-5 shadow-xl shadow-cyan-200/50 hover:-translate-y-1 transition-all">
                   Iniciar Transmissão
                </Button>
              ) : (
                <p className="animate-pulse text-slate-400 font-mono bg-slate-100 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest">Aguardando sinal do host...</p>
              )}
              {players.length < 2 && (
                <div className="flex items-center gap-2 text-xs text-rose-500 font-bold bg-rose-50 px-4 py-2 rounded-full border border-rose-100">
                  <Users size={14} />
                  Mínimo 2 sintonizadores necessários ({players.length}/2)
                </div>
              )}
            </div>
        </div>
    );
}
