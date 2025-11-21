import React, { useState, useRef, useEffect } from 'react';
import { Card, Button, Input } from '../UIComponents';
import { ICONS, CATEGORIES, TOKEN_COLORS, TOKEN_TYPES } from '../../utils/constants';
import { Bell, Send, RotateCcw, Trash2, Play, HelpCircle, Clock } from 'lucide-react';

export default function GameBoard({ 
  gameState, 
  user, 
  players, 
  chatMessages, 
  placeToken, 
  sendChatMessage, 
  activateDing,
  clearBoard,
  setShowTutorial,
  dingInfo
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTool, setSelectedTool] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [showReplay, setShowReplay] = useState(false);
  const [replayIndex, setReplayIndex] = useState(0);
  const [masterCursors, setMasterCursors] = useState({});
  const [dingMessage, setDingMessage] = useState(null);
  const chatEndRef = useRef(null);
  const boardRef = useRef(null);

  const isMaster = gameState.currentTeam && gameState.currentTeam.includes(user?.uid);
  const filteredIcons = selectedCategory === 'all' 
    ? ICONS 
    : ICONS.filter(icon => icon.category === selectedCategory);

  // Scroll do chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Inicializar ferramenta padrão (Verde - Conceito Principal)
  useEffect(() => {
    if (isMaster && !selectedTool) {
      setSelectedTool({
        type: TOKEN_TYPES.MAIN_CONCEPT,
        color: TOKEN_COLORS.MAIN_CONCEPT
      });
    }
  }, [isMaster]);

  // Feedback visual para o Ding!
  useEffect(() => {
    if (!dingInfo) return;
    const activator = players.find(p => p.id === dingInfo.activatedBy);
    setDingMessage(`${activator?.nickname || 'Um mestre'} ativou o Ding!`);
    const timeout = setTimeout(() => setDingMessage(null), 3000);
    return () => clearTimeout(timeout);
  }, [dingInfo, players]);

  // Replay da linha de raciocínio
  const startReplay = () => {
    if (!gameState.placedOrder || gameState.placedOrder.length === 0) return;
    setShowReplay(true);
    setReplayIndex(0);
    
    const replayInterval = setInterval(() => {
      setReplayIndex(prev => {
        if (prev >= gameState.placedOrder.length - 1) {
          clearInterval(replayInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 500);
  };

  const handleIconClick = (iconId) => {
    if (!isMaster || !selectedTool) return;
    
    // Validar: primeiro deve ser o Conceito Principal
    if (gameState.boardState.length === 0 && selectedTool.type !== TOKEN_TYPES.MAIN_CONCEPT) {
      alert("Coloque o peão de Conceito Principal (Verde) primeiro!");
      return;
    }

    placeToken(iconId, selectedTool);
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    if (isMaster) {
      alert("Mestres não podem dar dicas pelo chat!");
      setChatInput('');
      return;
    }
    sendChatMessage(chatInput.trim());
    setChatInput('');
  };

  const getTokenOnIcon = (iconId) => {
    return gameState.boardState?.find(token => token.iconId === iconId);
  };

  const getReplayTokens = () => {
    if (!showReplay || !gameState.placedOrder) return [];
    return gameState.placedOrder.slice(0, replayIndex + 1);
  };

  const displayTokens = showReplay ? getReplayTokens() : (gameState.boardState || []);

  return (
    <div className="flex-1 flex flex-col gap-4 relative">
      {dingMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-yellow-300 text-yellow-900 font-bold px-4 py-2 rounded shadow-lg z-40 animate-pulse">
          🔔 {dingMessage}
        </div>
      )}
      {/* Status Bar */}
      <div className="bg-white border-2 border-black p-4 rounded-lg flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-xs text-gray-500">Mestres dos Ícones:</p>
            <div className="flex gap-2">
              {gameState.currentTeam?.map(id => {
                const player = players.find(p => p.id === id);
                return player ? (
                  <div key={id} className="flex items-center gap-1">
                    <div className="w-6 h-6 rounded-full overflow-hidden border border-black">
                      <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${player.avatar}`} alt={player.nickname} />
                    </div>
                    <span className="text-sm font-bold">{player.nickname}</span>
                  </div>
                ) : null;
              })}
            </div>
          </div>
          
          {/* Palavra Secreta (Só para Mestres) */}
          {isMaster && gameState.currentWord && (
            <div className="bg-yellow-100 border-2 border-yellow-400 px-4 py-2 rounded flex flex-col items-center">
              <span className="text-xs text-yellow-800 font-bold uppercase">Palavra Secreta</span>
              <span className="font-bold text-lg">{gameState.currentWord.text}</span>
            </div>
          )}
        </div>

        <div className="text-right flex items-center gap-3">
          {/* Timer */}
          <div className="flex items-center gap-1 bg-gray-100 px-3 py-1 rounded border border-gray-300">
            <Clock size={16} className={gameState.timer < 30 ? "text-red-500 animate-pulse" : "text-gray-600"} />
            <span className={`font-mono font-bold ${gameState.timer < 30 ? "text-red-600" : "text-gray-800"}`}>
              {Math.floor((gameState.timer || 0) / 60)}:{((gameState.timer || 0) % 60).toString().padStart(2, '0')}
            </span>
          </div>

          <button
            onClick={() => setShowTutorial(true)}
            className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors bg-blue-50 px-2 py-1 rounded border border-blue-200"
            title="Ver regras do jogo"
          >
            <HelpCircle size={14} />
            Ajuda
          </button>
          <p className="text-xs text-gray-500">Rodada {gameState.round || 1}</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Tabuleiro de Ícones */}
        <div className="lg:col-span-2">
          <Card className="h-full p-4">
            {/* Filtros de Categoria */}
            <div className="mb-4 flex flex-wrap gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1 text-xs font-bold rounded transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Grid de Ícones */}
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 overflow-y-auto h-[calc(100% - 130px)]">
              {filteredIcons.map(icon => {
                const token = getTokenOnIcon(icon.id);
                const isPulsing = token && token.placedBy === user?.uid;
                
                return (
                  <div
                    key={icon.id}
                    onClick={() => handleIconClick(icon.id)}
                    style={{
                      backgroundColor: token ? `${token.color}20` : 'white',
                      borderColor: token ? token.color : '#d1d5db',
                    }}
                    className={`
                      relative p-2 rounded-lg border-2 transition-all cursor-pointer
                      ${isMaster ? 'hover:scale-110' : ''}
                      ${isPulsing ? 'animate-pulse' : ''}
                      ${!token ? 'hover:border-blue-500 hover:shadow-md' : ''}
                    `}
                    title={icon.name}
                  >
                    <div className="text-2xl text-center">{icon.emoji}</div>
                    {token && (
                      <div className="absolute top-0 right-0 w-3 h-3 rounded-full bg-black border border-white" 
                           style={{ backgroundColor: token.color }} />
                    )}
                    {isMaster && (
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <div className="text-xs bg-black text-white px-1 rounded">{icon.name}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Botão Replay */}
            {gameState.placedOrder && gameState.placedOrder.length > 0 && (
              <div className="mt-4 flex gap-2">
                <Button
                  onClick={startReplay}
                  variant="secondary"
                  className="flex items-center gap-2"
                  disabled={showReplay}
                >
                  <Play size={16} />
                  Replay
                </Button>
                {showReplay && (
                  <Button
                    onClick={() => setShowReplay(false)}
                    variant="secondary"
                  >
                    Parar Replay
                  </Button>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Painel Lateral */}
        <div className="space-y-4">
          {/* Paleta de Ferramentas (apenas para Mestres) */}
          {isMaster && (
            <Card className="p-4">
              <h3 className="font-bold mb-3">Ferramentas</h3>
              
              {/* Conceito Principal (Verde) */}
              <div className="mb-4">
                <label className="text-xs font-bold text-gray-700 mb-2 block">Conceito Principal</label>
                <button
                  onClick={() => setSelectedTool({
                    type: TOKEN_TYPES.MAIN_CONCEPT,
                    color: TOKEN_COLORS.MAIN_CONCEPT
                  })}
                  className={`w-full p-3 rounded-lg border-2 transition-all ${
                    selectedTool?.type === TOKEN_TYPES.MAIN_CONCEPT
                      ? 'border-green-600 bg-green-100'
                      : 'border-gray-300 hover:border-green-400'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-green-600"></div>
                    <span className="font-bold text-sm">Verde (Principal)</span>
                  </div>
                </button>
              </div>

              {/* Sub-conceitos */}
              <div className="mb-4">
                <label className="text-xs font-bold text-gray-700 mb-2 block">Sub-conceitos</label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(TOKEN_COLORS)
                    .filter(([key]) => key !== 'MAIN_CONCEPT')
                    .map(([key, color]) => (
                      <button
                        key={key}
                        onClick={() => setSelectedTool({
                          type: TOKEN_TYPES.SUB_CONCEPT_CUBE,
                          color: color
                        })}
                        className={`p-2 rounded border-2 transition-all ${
                          selectedTool?.color === color && selectedTool?.type === TOKEN_TYPES.SUB_CONCEPT_CUBE
                            ? 'border-blue-600 bg-blue-100'
                            : 'border-gray-300 hover:border-blue-400'
                        }`}
                        style={{ backgroundColor: selectedTool?.color === color ? `${color}20` : 'white' }}
                      >
                        <div className="w-4 h-4 rounded-full mx-auto" style={{ backgroundColor: color }}></div>
                      </button>
                    ))}
                </div>
              </div>

              {/* Botão Ding! */}
              <Button
                onClick={activateDing}
                variant="success"
                className="w-full flex items-center justify-center gap-2"
              >
                <Bell size={18} />
                Quase lá! (Ding!)
              </Button>

              {/* Botão Limpar */}
              {clearBoard && (
                <Button
                  onClick={() => {
                    if (window.confirm('Limpar todo o tabuleiro?')) {
                      clearBoard();
                    }
                  }}
                  variant="danger"
                  className="w-full mt-2 flex items-center justify-center gap-2"
                >
                  <Trash2 size={16} />
                  Limpar Tabuleiro
                </Button>
              )}
            </Card>
          )}

          {/* Chat */}
          <Card className="p-4 flex flex-col h-[400px]">
            <h3 className="font-bold mb-3">Chat</h3>
            
            <div className="flex-1 overflow-y-auto mb-3 space-y-2">
              {chatMessages.map(msg => (
                <div key={msg.id} className="text-sm">
                  <span className="font-bold">{msg.playerName}:</span>{' '}
                  <span>{msg.text}</span>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleChatSubmit} className="flex gap-2">
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Digite seu chute..."
                className="flex-1"
              />
              <Button type="submit" variant="primary" className="px-4">
                <Send size={16} />
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

