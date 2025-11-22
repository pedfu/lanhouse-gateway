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
              <h2 className="text-3xl font-black mb-2 text-white">Sala de Frequência</h2>
              <p className="text-slate-400">Aguardando sincronização...</p>
              
              <div className="mt-4 flex flex-col items-center gap-2">
                <Button 
                  onClick={copyRoomLink}
                  variant="secondary"
                  className="flex items-center justify-center gap-2 text-sm"
                >
                  <Share2 size={18} />
                  Convidar Sintonizadores
                </Button>
                {copySuccess && (
                  <p className="text-sm text-cyan-400 font-bold animate-pulse">
                    ✓ Link copiado!
                  </p>
                )}
              </div>
            </div>

            {/* Game Mode Selector (Host Only) */}
            {gameState.hostId === user?.uid && (
                 <div className="p-4 bg-slate-800 border border-slate-700 rounded shadow-lg">
                     <h3 className="font-bold mb-3 text-white text-center uppercase tracking-wider text-xs">Modo de Transmissão</h3>
                     <div className="flex gap-4 justify-center">
                         <button 
                            onClick={() => setMode('SINGLE')}
                            className={`flex-1 py-3 font-bold border-2 rounded transition-all ${gameState.mode === 'SINGLE' ? 'bg-cyan-900/50 border-cyan-500 text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)]' : 'bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600'}`}
                         >
                             Individual
                         </button>
                         <button 
                            onClick={() => setMode('TEAM')}
                            className={`flex-1 py-3 font-bold border-2 rounded transition-all ${gameState.mode === 'TEAM' ? 'bg-purple-900/50 border-purple-500 text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.2)]' : 'bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600'}`}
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
                          <Card className={`flex flex-col items-center gap-2 p-4 transition-transform hover:-translate-y-1 ${p.isVip ? 'border-yellow-500 border-4' : 'border-cyan-500/30'}`}>
                            <div className="w-20 h-20 rounded-full border-2 border-slate-600 overflow-hidden bg-slate-800 relative">
                               <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${p.avatar || 0}`} alt={p.nickname || 'Jogador'} />
                               {p.isVip && <div className="absolute top-0 right-0 bg-yellow-500 text-black p-1 rounded-bl shadow"><Crown size={14}/></div>}
                            </div>
                            <span className="font-bold truncate w-full text-center flex items-center justify-center gap-1 text-white">
                                {p.nickname || 'Sem nome'}
                            </span>
                            {p.isMaster && <span className="text-xs bg-cyan-600 text-white px-2 py-0.5 rounded">Mestre</span>}
                            <span className="text-xs text-slate-400 font-mono">
                                {p.totalScore !== undefined ? `${p.totalScore} pts` : '0 pts'}
                            </span>
                          </Card>
                        </div>
                      );
                    })
                  ) : (
                    <div className="col-span-full text-center text-slate-500">
                      <p>Carregando sintonizadores...</p>
                    </div>
                  )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     {[1, 2].map(teamId => (
                         <div key={teamId} className={`border-2 rounded-xl p-4 transition-all ${teamId === 1 ? 'border-cyan-600 bg-cyan-950/20' : 'border-purple-600 bg-purple-950/20'}`}>
                             <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-2">
                                 <h3 className={`font-black text-lg flex items-center gap-2 ${teamId === 1 ? 'text-cyan-400' : 'text-purple-400'}`}>
                                     <Users size={20} />
                                     Equipe {teamId}
                                 </h3>
                                 <button 
                                    onClick={() => switchTeam(teamId)}
                                    className={`text-xs font-bold px-3 py-1.5 rounded transition-colors ${myTeam === teamId 
                                        ? 'bg-green-600 text-white cursor-default' 
                                        : 'bg-slate-700 text-white hover:bg-slate-600 border border-slate-500'}`}
                                    disabled={myTeam === teamId}
                                 >
                                    {myTeam === teamId ? 'Sua Equipe' : 'Entrar'}
                                 </button>
                             </div>
                             <div className="space-y-2">
                                 {players.filter(p => p.team === teamId).map(p => (
                                     <div key={p.id} className="flex items-center gap-3 p-2 bg-slate-800/50 border border-slate-700 rounded shadow-sm">
                                         <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-700 border border-slate-600">
                                            <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${p.avatar}`} alt="avatar" />
                                         </div>
                                         <span className="font-bold text-sm truncate text-white flex-1">{p.nickname}</span>
                                         {p.isVip && <Crown size={12} className="text-yellow-500" />}
                                     </div>
                                 ))}
                                 {players.filter(p => p.team === teamId).length === 0 && (
                                     <p className="text-xs text-slate-500 italic text-center py-2">Nenhum sintonizador</p>
                                 )}
                             </div>
                         </div>
                     ))}
                </div>
            )}

            <div className="mt-auto flex flex-col items-center justify-center py-8 gap-2">
              {gameState.hostId === user?.uid ? (
                <Button onClick={startGame} disabled={players.length < 2} className="w-full max-w-md text-xl py-4 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
                   Iniciar Transmissão
                </Button>
              ) : (
                <p className="animate-pulse text-slate-500 font-mono">Aguardando sinal do host...</p>
              )}
              {players.length < 2 && (
                <p className="text-xs text-red-400 font-bold bg-red-900/20 px-3 py-1 rounded border border-red-900/50">
                  ⚠️ Mínimo 2 sintonizadores necessários. ({players.length}/2)
                </p>
              )}
            </div>
        </div>
    );
}
