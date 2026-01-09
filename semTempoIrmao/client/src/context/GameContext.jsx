import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const GameContext = createContext();

export const useGame = () => useContext(GameContext);

export const GameProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [gameState, setGameState] = useState(null);
    const [playerId, setPlayerId] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Connect to the specific namespace
        const newSocket = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:3009/semTempoIrmao', {
            transports: ['websocket'],
            autoConnect: true
        });

        newSocket.on('connect', () => {
            console.log('Connected to Game Server');
            setIsConnected(true);
            setPlayerId(newSocket.id);
        });

        newSocket.on('disconnect', () => {
            console.log('Disconnected');
            setIsConnected(false);
        });

        newSocket.on('room_created', (room) => {
            setGameState(room);
        });

        newSocket.on('joined_room', (room) => {
            setGameState(room);
        });

        newSocket.on('player_joined', (room) => {
            setGameState(room);
        });

        newSocket.on('game_started', (room) => {
            setGameState(room);
        });

        newSocket.on('turn_changed', (room) => {
            setGameState(room);
        });

        newSocket.on('player_updated', ({ playerId, player }) => {
            setGameState(prev => {
                if (!prev) return prev;
                return {
                    ...prev,
                    players: {
                        ...prev.players,
                        [playerId]: player
                    }
                };
            });
        });
        
        newSocket.on('error', (msg) => {
            setError(msg);
            setTimeout(() => setError(null), 3000);
        });

        setSocket(newSocket);

        return () => newSocket.close();
    }, []);

    const createRoom = (playerName, avatar) => {
        socket?.emit('create_room', { playerName, avatar });
    };

    const joinRoom = (roomId, playerName, avatar) => {
        socket?.emit('join_room', { roomId, playerName, avatar });
    };

    const startGame = (roomId) => {
        socket?.emit('start_game', { roomId });
    };

    const performAction = (actionType, cost, gain) => {
        if (!gameState) return;
        socket?.emit('perform_action', { 
            roomId: gameState.id, 
            actionType, 
            cost, 
            gain 
        });
    };

    const endTurn = () => {
        if (!gameState) return;
        socket?.emit('end_turn', { roomId: gameState.id, updates: {} });
    };

    const changeAvatar = (avatar) => {
        if (!gameState) return;
        socket?.emit('change_avatar', { roomId: gameState.id, avatar });
    };

    return (
        <GameContext.Provider value={{
            socket,
            gameState,
            playerId,
            isConnected,
            error,
            createRoom,
            joinRoom,
            startGame,
            performAction,
            endTurn,
            changeAvatar
        }}>
            {children}
        </GameContext.Provider>
    );
};

