import React, { useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import Lobby from './components/Lobby';
import GameBoard from './components/GameBoard';
import ActionModal from './components/ActionModal';
import { AnimatePresence, motion } from 'framer-motion';

function GameContainer() {
    const { gameState, playerId, performAction, endTurn } = useGame();
    const [selectedLocation, setSelectedLocation] = useState(null);

    // 1. Loading / No State
    if (!gameState) {
        return <Lobby />;
    }

    // 2. Lobby (Waiting Room)
    if (gameState.state === 'LOBBY') {
        return <Lobby />;
    }

    // 3. Game Over
    if (gameState.state === 'ENDED') {
        return (
            <div className="h-screen flex items-center justify-center bg-black text-white">
                <div className="text-center">
                    <h1 className="text-6xl font-black mb-4">GAME OVER</h1>
                    <p className="text-2xl">Obrigado por jogar!</p>
                    <button onClick={() => window.location.reload()} className="mt-8 bg-white text-black px-6 py-3 rounded-full font-bold">Menu Principal</button>
                </div>
            </div>
        );
    }

    // 4. Playing
    const handleActionClick = (location) => {
        setSelectedLocation(location);
    };

    const handleActionConfirm = (actionId, cost, gain) => {
        performAction(actionId, cost, gain);
        setSelectedLocation(null);
    };

    return (
        <>
            <GameBoard 
                gameState={gameState} 
                playerId={playerId}
                onAction={handleActionClick}
                onEndTurn={endTurn}
            />
            
            <AnimatePresence>
                {selectedLocation && (
                    <ActionModal 
                        location={selectedLocation}
                        isOpen={!!selectedLocation}
                        onClose={() => setSelectedLocation(null)}
                        onConfirm={handleActionConfirm}
                    />
                )}
            </AnimatePresence>

            {/* Event Notification Overlay (Simple Toast) */}
             <AnimatePresence>
                {/* Could add a toast system here for turn events */}
            </AnimatePresence>
        </>
    );
}

function App() {
  return (
    <GameProvider>
        <GameContainer />
    </GameProvider>
  );
}

export default App;
