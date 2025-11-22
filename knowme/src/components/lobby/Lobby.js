import React from 'react';
import { Card, Button } from '../UIComponents';
import { Share2, Crown } from 'lucide-react';
import { THEME } from '../../utils/constants';

export default function Lobby({ 
    gameState, 
    players, 
    user, 
    copyRoomLink, 
    copySuccess, 
    startGame 
}) {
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

            <div className="mt-auto flex flex-col items-center justify-center py-8 gap-2">
              {gameState.hostId === user?.uid ? (
                <Button onClick={startGame} disabled={players.length < 2} className="w-full max-w-md text-xl py-4">
                   Iniciar Jogo
                </Button>
              ) : (
                <p className="animate-pulse text-slate-500">Aguardando o host iniciar...</p>
              )}
              {players.length < 2 && (
                <p className="text-xs text-red-400 font-bold">
                  Mínimo 2 sintonizadores necessários. ({players.length}/2)
                </p>
              )}
            </div>
        </div>
    );
}
