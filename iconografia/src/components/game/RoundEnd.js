import React from 'react';
import { Card, Button } from '../UIComponents';
import { Trophy } from 'lucide-react';

export default function RoundEnd({ gameState, user, players, nextRound }) {
  const winner = players.find(p => p.id === gameState.winner);
  const isHost = gameState.hostId === user?.uid;

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6">
      <Card className="max-w-2xl w-full p-8 text-center">
        <div className="mb-6">
          <Trophy size={64} className="mx-auto text-yellow-500 mb-4" />
          <h2 className="text-4xl font-bold mb-2">Rodada Finalizada!</h2>
          
          {gameState.winReason && (
            <p className="text-lg text-gray-600 mb-2 font-bold bg-gray-100 inline-block px-4 py-1 rounded-full">
              {gameState.winReason}
            </p>
          )}

          {winner && (
            <p className="text-2xl text-gray-700">
              <span className="font-bold text-blue-600">{winner.nickname}</span> acertou!
            </p>
          )}
        </div>

        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-lg font-bold text-gray-800 mb-2">A palavra era:</p>
          <p className="text-3xl font-bold text-blue-600">{gameState.currentWord?.text}</p>
          <p className="text-sm text-gray-600 mt-2">{gameState.currentWord?.category}</p>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-bold mb-4">Placar</h3>
          <div className="space-y-2">
            {players
              .sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0))
              .map((player, index) => (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-3 rounded ${
                    index === 0 ? 'bg-yellow-50 border-2 border-yellow-400' : 'bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-gray-500">#{index + 1}</span>
                    <span className="font-bold">{player.nickname}</span>
                    {player.isMaster && (
                      <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded">Mestre</span>
                    )}
                  </div>
                  <span className="font-bold text-lg">{player.totalScore || 0} pts</span>
                </div>
              ))}
          </div>
        </div>

        {isHost && (
          <Button onClick={nextRound} className="w-full text-xl py-4">
            Próxima Rodada
          </Button>
        )}
      </Card>
    </div>
  );
}

