const { Server } = require('socket.io');

// Initial Game State
const INITIAL_PLAYER_STATE = {
    money: 1000,
    health: 100, // 0-100
    sanity: 100, // 0-100
    brain: 0,    // Education Level
    time: 100,   // Energy for the turn (percentage)
    jobLevel: 0, // 0=None, 1=Intern, etc.
    housingLevel: 0, // 0=Box, 1=Small Apt, etc.
    items: [],
    position: 'home', // Current location
    ready: false,
    avatar: 'slime', // Default
    color: '#3B82F6' // Default Blue
};

const ROOM_CONFIG_DEFAULTS = {
    maxWeeks: 10,
    mode: 'peaceful' // or 'chaos'
};

// Rooms storage
const rooms = {};

/**
 * @param {Server} io 
 */
module.exports = (io) => {
    const gameNamespace = io.of('/semTempoIrmao');

    gameNamespace.on('connection', (socket) => {
        console.log('[SemTempo] User connected:', socket.id);

        // --- LOBBY EVENTS ---

        socket.on('create_room', ({ playerName, avatar }) => {
            const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
            
            rooms[roomId] = {
                id: roomId,
                hostId: socket.id,
                players: {
                    [socket.id]: {
                        id: socket.id,
                        name: playerName,
                        avatar,
                        ...INITIAL_PLAYER_STATE,
                        isHost: true
                    }
                },
                config: { ...ROOM_CONFIG_DEFAULTS },
                state: 'LOBBY', // LOBBY, PLAYING, ENDED
                currentWeek: 1,
                currentPlayerId: socket.id, // Host starts
                turnOrder: [socket.id],
                events: []
            };

            socket.join(roomId);
            socket.emit('room_created', rooms[roomId]);
            console.log(`[SemTempo] Room ${roomId} created by ${playerName}`);
        });

        socket.on('join_room', ({ roomId, playerName, avatar }) => {
            const room = rooms[roomId];

            if (!room) {
                return socket.emit('error', 'Sala não encontrada.');
            }

            if (room.state !== 'LOBBY') {
                return socket.emit('error', 'Jogo já começou.');
            }

            if (Object.keys(room.players).length >= 4) {
                return socket.emit('error', 'Sala cheia.');
            }

            // Add player
            room.players[socket.id] = {
                id: socket.id,
                name: playerName,
                avatar,
                ...INITIAL_PLAYER_STATE,
                isHost: false
            };

            room.turnOrder.push(socket.id);

            socket.join(roomId);
            
            // Notify everyone in the room
            gameNamespace.to(roomId).emit('player_joined', room);
            socket.emit('joined_room', room);
            console.log(`[SemTempo] ${playerName} joined ${roomId}`);
        });

        socket.on('change_avatar', ({ roomId, avatar }) => {
            const room = rooms[roomId];
            if (!room) return;
            if (room.state !== 'LOBBY') return; // only allow changes in lobby

            const player = room.players[socket.id];
            if (!player) return;

            player.avatar = avatar;
            gameNamespace.to(roomId).emit('player_updated', { playerId: socket.id, player });
        });

        socket.on('update_config', ({ roomId, config }) => {
            const room = rooms[roomId];
            if (room && room.hostId === socket.id) {
                room.config = { ...room.config, ...config };
                gameNamespace.to(roomId).emit('config_updated', room.config);
            }
        });

        socket.on('start_game', ({ roomId }) => {
            const room = rooms[roomId];
            if (room && room.hostId === socket.id) {
                room.state = 'PLAYING';
                room.currentWeek = 1;
                // Shuffle turn order? Optional.
                gameNamespace.to(roomId).emit('game_started', room);
            }
        });

        // --- GAMEPLAY EVENTS ---

        socket.on('end_turn', ({ roomId, updates }) => {
            const room = rooms[roomId];
            if (!room || room.state !== 'PLAYING') return;

            // Apply updates from the turn (if validated)
            if (room.players[socket.id]) {
                room.players[socket.id] = { ...room.players[socket.id], ...updates };
            }

            // Next player logic
            const currentIndex = room.turnOrder.indexOf(socket.id);
            const nextIndex = (currentIndex + 1) % room.turnOrder.length;
            const nextPlayerId = room.turnOrder[nextIndex];

            room.currentPlayerId = nextPlayerId;

            // Check if full round completed -> Next Week
            if (nextIndex === 0) {
                room.currentWeek += 1;
                
                // End game check
                if (room.currentWeek > room.config.maxWeeks) {
                    room.state = 'ENDED';
                    gameNamespace.to(roomId).emit('game_over', room);
                    return;
                }

                // Weekend Events Logic here (simplified)
                const event = generateWeekendEvent(room.config.mode);
                gameNamespace.to(roomId).emit('weekend_event', { week: room.currentWeek, event });
                
                // Reset Time for all players
                Object.keys(room.players).forEach(pid => {
                    room.players[pid].time = 100;
                    // Rent/Food deduction logic could go here
                });
            }

            gameNamespace.to(roomId).emit('turn_changed', room);
        });

        // Action: Perform Task
        socket.on('perform_action', ({ roomId, actionType, cost, gain }) => {
             const room = rooms[roomId];
             if(!room) return;
             
             const player = room.players[socket.id];
             if(!player) return;

             // Basic Server-side validation
             if(player.time < cost.time) {
                 return socket.emit('error', 'Sem tempo irmão!');
             }

             // Apply Costs
             player.time = Math.max(0, player.time - (cost.time || 0));
             player.money = Math.max(-500, player.money - (cost.money || 0)); // Allow debt up to -500
             player.health = Math.max(0, player.health - (cost.health || 0));
             player.sanity = Math.max(0, player.sanity - (cost.sanity || 0));

             // Apply Gains
             if(gain.money) player.money += gain.money;
             if(gain.health) player.health = Math.min(100, player.health + gain.health);
             if(gain.sanity) player.sanity = Math.min(100, player.sanity + gain.sanity);
             if(gain.brain) player.brain += gain.brain;
             
             // Move player to location if it's a movement action or just interacting
             // For now, we update position on any action at a location to be safe, 
             // but realistically move logic should be separate if we want travel cost.
             // We'll trust the client state for position for now or add a 'move' event.
             gameNamespace.to(roomId).emit('player_updated', { playerId: socket.id, player });
        });


        socket.on('disconnect', () => {
             // Handle disconnect (remove from rooms, pause game, etc.)
             console.log('[SemTempo] Disconnected:', socket.id);
             // Simplification: Not removing player immediately to allow reconnect
        });
    });
};

function generateWeekendEvent(mode) {
    const events = [
        { type: 'good', text: 'Achou $50 no chão!', impact: { money: 50 } },
        { type: 'bad', text: 'Inflação! Aluguel subiu.', impact: { money: -50 } },
        { type: 'neutral', text: 'Nada aconteceu. Tédio.', impact: {} }
    ];
    // Add chaos events if mode is chaos
    return events[Math.floor(Math.random() * events.length)];
}

