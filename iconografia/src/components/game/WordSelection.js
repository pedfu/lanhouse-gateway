import React, { useState } from 'react';
import { Card, Button } from '../UIComponents';
import { WORD_DIFFICULTIES } from '../../utils/constants';

export default function WordSelection({ gameState, user, players, voteWord }) {
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);
  const hasVoted = gameState.wordVotes && gameState.wordVotes[user?.uid];

  const isMaster = gameState.currentTeam && gameState.currentTeam.includes(user?.uid);

  const handleVote = (difficulty) => {
    if (hasVoted) return;
    setSelectedDifficulty(difficulty);
    voteWord(difficulty);
  };

  if (!gameState.wordOptions || gameState.wordOptions.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-xl">Carregando opções de palavras...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">Escolha a Palavra</h2>
        <p className="text-gray-600 mb-4">
          {isMaster 
            ? "Você é um Mestre dos Ícones! Vote na dificuldade da palavra."
            : "Vote na dificuldade da palavra que os Mestres vão representar."}
        </p>
        <div className="text-sm text-gray-500">
          Mestres dos Ícones: {gameState.currentTeam?.map(id => {
            const player = players.find(p => p.id === id);
            return player?.nickname;
          }).filter(Boolean).join(', ')}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl">
        {gameState.wordOptions.map((option, index) => {
          const difficultyKey = option.difficulty;
          const difficultyName = WORD_DIFFICULTIES[difficultyKey] || difficultyKey;
          const voteCount = Object.values(gameState.wordVotes || {}).filter(v => v === difficultyKey).length;
          const isSelected = selectedDifficulty === difficultyKey || hasVoted;

          return (
            <Card key={index} className={`p-6 cursor-pointer transition-all ${
              isSelected ? 'border-4 border-blue-600 bg-blue-50' : 'hover:shadow-lg'
            }`}>
              <div className="text-center space-y-4">
                <div className="text-4xl font-bold">{difficultyName}</div>
                {isMaster ? (
                  <>
                    <div className="text-2xl font-bold text-gray-800">{option.text}</div>
                    <div className="text-sm text-gray-500">{option.category}</div>
                  </>
                ) : (
                  <div className="text-sm text-gray-500">Detalhes secretos para os Mestres</div>
                )}
                
                {isMaster ? (
                  !hasVoted ? (
                    <Button
                      onClick={() => handleVote(difficultyKey)}
                      className="w-full"
                      variant={difficultyKey === 'HARD' ? 'primary' : 'secondary'}
                    >
                      Votar
                    </Button>
                  ) : (
                    <div className="text-sm text-gray-600">
                      Você votou: {selectedDifficulty === difficultyKey ? '✓' : ''}
                    </div>
                  )
                ) : (
                  <div className="text-sm text-gray-500 italic">
                    Aguardando mestres...
                  </div>
                )}
                
                <div className="text-xs text-gray-500">
                  {voteCount} voto{voteCount !== 1 ? 's' : ''}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {hasVoted && (
        <div className="text-center text-gray-600">
          <p>Aguardando outros jogadores votarem...</p>
        </div>
      )}
    </div>
  );
}

