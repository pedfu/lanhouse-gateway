// Handler para o jogo Concept/Iconografia

const generateRoomCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const getPlayerColor = (playerIndex) => {
  const PLAYER_COLORS = [
    "#000000", "#8b0000", "#1a472a", "#0f4c81", 
    "#5d2e8e", "#d35400", "#c41e3a", "#2e8b57", 
    "#ff6b35", "#004e89", "#7209b7", "#f72585"
  ];
  return PLAYER_COLORS[playerIndex % PLAYER_COLORS.length];
};

// Normalizar string para comparação
const normalizeString = (str) => {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .trim();
};

// Verificar se duas strings são similares (fuzzy matching)
const isCloseMatch = (guess, target) => {
  const normalizedGuess = normalizeString(guess);
  const normalizedTarget = normalizeString(target);
  
  if (normalizedGuess === normalizedTarget) return true;
  if (normalizedTarget.includes(normalizedGuess) || normalizedGuess.includes(normalizedTarget)) {
    return true;
  }
  
  // Levenshtein distance simples
  const distance = levenshteinDistance(normalizedGuess, normalizedTarget);
  const maxLength = Math.max(normalizedGuess.length, normalizedTarget.length);
  const similarity = 1 - (distance / maxLength);
  
  return similarity > 0.7;
};

const levenshteinDistance = (str1, str2) => {
  const matrix = [];
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[str2.length][str1.length];
};

function getPublicGameState(room) {
  const safeRoom = { ...room };
  delete safeRoom.players;
  return safeRoom;
}

function ensureValidScores(room) {
  Object.values(room.players).forEach(p => {
    if (typeof p.totalScore !== 'number' || isNaN(p.totalScore)) {
      p.totalScore = 0;
    }
    if (typeof p.score !== 'number' || isNaN(p.score)) {
      p.score = 0;
    }
  });
}

module.exports = (io, conceptRooms) => {
  const conceptNamespace = io.of('/concept');
  
  conceptNamespace.on('connection', (socket) => {
    console.log('[CONCEPT] Novo cliente conectado:', socket.id);

    // Criar Sala
    socket.on('create_room', ({ hostId, nickname, avatar, isVip }) => {
      const roomCode = generateRoomCode();
      
      conceptRooms[roomCode] = {
        code: roomCode,
        hostId,
        gameType: 'concept',
        status: "LOBBY",
        currentTeam: [], // [PlayerA_ID, PlayerB_ID] - Mestres dos Ícones
        currentWord: {
          text: "",
          difficulty: "",
          category: ""
        },
        wordOptions: [], // 3 opções para votação
        wordVotes: {}, // userId -> difficulty
        boardState: [], // [{ iconId, type, color, placedBy, timestamp }]
        placedOrder: [], // Ordem de colocação para replay
        players: {},
        chatMessages: [],
        round: 1,
        createdAt: Date.now()
      };

      conceptRooms[roomCode].players[hostId] = {
        id: hostId,
        nickname,
        avatar,
        score: 0,
        totalScore: 0,
        joinedAt: Date.now(),
        isVip,
        selectedColor: getPlayerColor(0),
        socketId: socket.id,
        isMaster: false
      };

      socket.join(roomCode);
      socket.emit('room_created', { roomCode });
      
      conceptNamespace.to(roomCode).emit('game_state_update', {
        gameState: getPublicGameState(conceptRooms[roomCode]),
        players: Object.values(conceptRooms[roomCode].players).sort((a, b) => a.joinedAt - b.joinedAt)
      });
    });

    // Entrar na Sala
    socket.on('join_room', ({ roomCode, userId, nickname, avatar, isVip }) => {
      const room = conceptRooms[roomCode];
      
      if (!room) {
        socket.emit('error', { message: "Sala não encontrada." });
        return;
      }

      if (room.status !== "LOBBY" && !room.players[userId]) {
        socket.emit('error', { message: "Jogo já começou." });
        return;
      }

      const existingPlayer = room.players[userId];
      let playerColor;
      
      if (existingPlayer) {
        existingPlayer.socketId = socket.id;
        existingPlayer.nickname = nickname;
        existingPlayer.avatar = avatar;
        playerColor = existingPlayer.selectedColor;
        if (existingPlayer.totalScore === undefined) {
          existingPlayer.totalScore = 0;
        }
      } else {
        const playerIndex = Object.keys(room.players).length;
        playerColor = getPlayerColor(playerIndex);
        
        conceptRooms[roomCode].players[userId] = {
          id: userId,
          nickname,
          avatar,
          score: 0,
          totalScore: 0,
          joinedAt: Date.now(),
          isVip,
          selectedColor: playerColor,
          socketId: socket.id,
          isMaster: false
        };
      }

      socket.join(roomCode);
      socket.emit('joined_room', { roomCode });

      conceptNamespace.to(roomCode).emit('game_state_update', {
        gameState: getPublicGameState(room),
        players: Object.values(room.players).sort((a, b) => a.joinedAt - b.joinedAt)
      });
    });

    // Iniciar Jogo - Selecionar Mestres dos Ícones
    socket.on('start_game', ({ roomCode }) => {
      const room = conceptRooms[roomCode];
      if (!room) return;

      const playerIds = Object.keys(room.players);
      if (playerIds.length < 2) {
        socket.emit('error', { message: "Mínimo 2 jogadores." });
        return;
      }

      // Selecionar 2 jogadores como "Mestres dos Ícones" (vizinhos virtuais)
      const shuffled = [...playerIds].sort(() => Math.random() - 0.5);
      room.currentTeam = shuffled.slice(0, 2);
      
      // Marcar como mestres
      room.currentTeam.forEach(id => {
        if (room.players[id]) {
          room.players[id].isMaster = true;
        }
      });

      room.status = "CHOOSING_WORD";
      
      // Gerar 3 opções de palavras (Fácil, Médio, Difícil)
      // Por enquanto, vamos usar palavras fixas para teste
      room.wordOptions = [
        { text: "Leite", difficulty: "EASY", category: "Comida" },
        { text: "Torre Eiffel", difficulty: "MEDIUM", category: "Lugares" },
        { text: "Titanic", difficulty: "HARD", category: "Filmes/Cultura" }
      ];
      room.wordVotes = {};

      conceptNamespace.to(roomCode).emit('game_state_update', {
        gameState: getPublicGameState(room),
        players: Object.values(room.players).sort((a, b) => a.joinedAt - b.joinedAt)
      });
    });

    // Votar na palavra
    socket.on('vote_word', ({ roomCode, userId, difficulty }) => {
      const room = conceptRooms[roomCode];
      if (!room || room.status !== "CHOOSING_WORD") return;

      room.wordVotes[userId] = difficulty;

      // Verificar se todos votaram (ou se os mestres votaram)
      const mastersVoted = room.currentTeam.every(id => room.wordVotes[id]);
      const allVoted = Object.keys(room.players).every(id => room.wordVotes[id]);

      if (mastersVoted || allVoted) {
        // Escolher palavra baseada nos votos (prioridade para dificuldade maior)
        const voteCounts = { EASY: 0, MEDIUM: 0, HARD: 0 };
        Object.values(room.wordVotes).forEach(v => voteCounts[v]++);
        
        let selectedDifficulty = 'HARD';
        if (voteCounts.HARD === 0 && voteCounts.MEDIUM > 0) selectedDifficulty = 'MEDIUM';
        else if (voteCounts.HARD === 0 && voteCounts.MEDIUM === 0) selectedDifficulty = 'EASY';
        
        const selectedWord = room.wordOptions.find(w => w.difficulty === selectedDifficulty);
        room.currentWord = selectedWord;
        room.status = "PLAYING";
        room.boardState = [];
        room.placedOrder = [];
      }

      conceptNamespace.to(roomCode).emit('game_state_update', {
        gameState: getPublicGameState(room)
      });
    });

    // Colocar peça no tabuleiro
    socket.on('place_token', ({ roomCode, userId, iconId, tool }) => {
      const room = conceptRooms[roomCode];
      if (!room || room.status !== "PLAYING") return;

      // Verificar se é um dos mestres
      if (!room.currentTeam.includes(userId)) {
        socket.emit('error', { message: "Apenas os Mestres dos Ícones podem colocar peças." });
        return;
      }

      // Validar: primeiro deve ser o Conceito Principal (Verde)
      if (room.boardState.length === 0 && tool.type !== 'MAIN_CONCEPT') {
        socket.emit('error', { message: "Coloque o peão de Conceito Principal (Verde) primeiro!" });
        return;
      }

      // Adicionar ao tabuleiro
      const token = {
        iconId,
        type: tool.type,
        color: tool.color,
        placedBy: userId,
        timestamp: Date.now()
      };

      room.boardState.push(token);
      room.placedOrder.push({ ...token, order: room.placedOrder.length + 1 });

      conceptNamespace.to(roomCode).emit('token_placed', token);
      conceptNamespace.to(roomCode).emit('game_state_update', {
        gameState: getPublicGameState(room)
      });
    });

    // Remover peça do tabuleiro
    socket.on('remove_token', ({ roomCode, userId, iconId }) => {
      const room = conceptRooms[roomCode];
      if (!room || room.status !== "PLAYING") return;

      if (!room.currentTeam.includes(userId)) {
        socket.emit('error', { message: "Apenas os Mestres dos Ícones podem remover peças." });
        return;
      }

      room.boardState = room.boardState.filter(t => !(t.iconId === iconId && t.placedBy === userId));
      room.placedOrder = room.placedOrder.filter(t => !(t.iconId === iconId && t.placedBy === userId));

      conceptNamespace.to(roomCode).emit('token_removed', { iconId, userId });
      conceptNamespace.to(roomCode).emit('game_state_update', {
        gameState: getPublicGameState(room)
      });
    });

    // Limpar tabuleiro
    socket.on('clear_board', ({ roomCode, userId }) => {
      const room = conceptRooms[roomCode];
      if (!room || room.status !== "PLAYING") return;

      if (!room.currentTeam.includes(userId)) {
        socket.emit('error', { message: "Apenas os Mestres dos Ícones podem limpar o tabuleiro." });
        return;
      }

      room.boardState = [];
      room.placedOrder = [];

      conceptNamespace.to(roomCode).emit('board_cleared');
      conceptNamespace.to(roomCode).emit('game_state_update', {
        gameState: getPublicGameState(room)
      });
    });

    // Mensagem de chat
    socket.on('chat_message', ({ roomCode, userId, text }) => {
      const room = conceptRooms[roomCode];
      if (!room) return;

      const player = room.players[userId];
      if (!player) return;

      const message = {
        id: Date.now().toString(),
        userId,
        playerName: player.nickname,
        text,
        timestamp: Date.now()
      };

      room.chatMessages.push(message);

      // Verificar se acertou a palavra
      const isCorrect = isCloseMatch(text, room.currentWord.text);
      if (isCorrect && normalizeString(text) === normalizeString(room.currentWord.text)) {
        // Acerto exato - fim da rodada
        room.status = "ROUND_END";
        player.totalScore += 2;
        room.currentTeam.forEach(id => {
          if (room.players[id]) {
            room.players[id].totalScore += 1;
          }
        });
        room.winner = userId;
        room.winReason = `${player.nickname} acertou a palavra!`;

        ensureValidScores(room);
        conceptNamespace.to(roomCode).emit('round_ended', {
          winner: player.nickname,
          word: room.currentWord.text
        });
      } else if (isCloseMatch(text, room.currentWord.text)) {
        // Quase lá - notificar mestres
        conceptNamespace.to(roomCode).emit('close_guess', {
          playerName: player.nickname,
          guess: text
        });
      }

      conceptNamespace.to(roomCode).emit('chat_message', message);
      conceptNamespace.to(roomCode).emit('game_state_update', {
        gameState: getPublicGameState(room),
        players: Object.values(room.players).sort((a, b) => a.joinedAt - b.joinedAt)
      });
    });

    // Botão "Ding!" (Quase lá)
    socket.on('ding', ({ roomCode, userId }) => {
      const room = conceptRooms[roomCode];
      if (!room) return;

      if (!room.currentTeam.includes(userId)) {
        socket.emit('error', { message: "Apenas os Mestres dos Ícones podem usar o Ding!" });
        return;
      }

      conceptNamespace.to(roomCode).emit('ding_activated', {
        activatedBy: userId
      });
    });

    // Próxima rodada
    socket.on('next_round', ({ roomCode }) => {
      const room = conceptRooms[roomCode];
      if (!room) return;

      // Rotacionar mestres (selecionar próximos 2 jogadores)
      const playerIds = Object.keys(room.players).sort((a, b) => 
        room.players[a].joinedAt - room.players[b].joinedAt
      );
      
      const currentIndex = playerIds.indexOf(room.currentTeam[0]);
      const nextIndex = (currentIndex + 2) % playerIds.length;
      
      // Resetar mestres anteriores
      room.currentTeam.forEach(id => {
        if (room.players[id]) {
          room.players[id].isMaster = false;
        }
      });

      // Selecionar novos mestres
      room.currentTeam = [
        playerIds[nextIndex],
        playerIds[(nextIndex + 1) % playerIds.length]
      ];

      room.currentTeam.forEach(id => {
        if (room.players[id]) {
          room.players[id].isMaster = true;
        }
      });

      room.status = "CHOOSING_WORD";
      room.currentWord = { text: "", difficulty: "", category: "" };
      room.boardState = [];
      room.placedOrder = [];
      room.wordVotes = {};
      room.chatMessages = [];
      room.round += 1;

      // Gerar novas opções de palavras
      room.wordOptions = [
        { text: "Leite", difficulty: "EASY", category: "Comida" },
        { text: "Torre Eiffel", difficulty: "MEDIUM", category: "Lugares" },
        { text: "Titanic", difficulty: "HARD", category: "Filmes/Cultura" }
      ];

      conceptNamespace.to(roomCode).emit('game_state_update', {
        gameState: getPublicGameState(room),
        players: Object.values(room.players).sort((a, b) => a.joinedAt - b.joinedAt)
      });
    });

    // Sair da Sala
    socket.on('leave_room', ({ roomCode, userId }) => {
      const room = conceptRooms[roomCode];
      if (room && room.players[userId]) {
        delete room.players[userId];
        socket.leave(roomCode);
        conceptNamespace.to(roomCode).emit('game_state_update', {
          gameState: getPublicGameState(room),
          players: Object.values(room.players).sort((a, b) => a.joinedAt - b.joinedAt)
        });
      }
    });

    socket.on('disconnect', () => {
      console.log('[CONCEPT] Cliente desconectado:', socket.id);
    });
  });
};

