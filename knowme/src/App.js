import React, { useState, useEffect, useRef } from 'react';
import { auth, db } from './components/FirebaseConfig';
import { Card, Button } from './components/UIComponents';
import { 
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  serverTimestamp
} from 'firebase/firestore';
import { 
  Lightbulb, 
  Share2, 
  AlertTriangle,
  Users,
  User,
  Target,
  Trophy,
  Crown
} from 'lucide-react';
import { socket } from './socket';

import { THEME } from './utils/constants';
import { saveEmailToLocalStorage, getSavedEmail, clearSavedEmail } from './utils/storage';

import AuthScreen from './components/auth/AuthScreen';
import LobbyMenu from './components/lobby/LobbyMenu';
import Lobby from './components/lobby/Lobby';
import TutorialModal from './components/common/TutorialModal';
import AvatarSelector from './components/common/AvatarSelector';
import Dial from './components/game/Dial';

// --- COMPONENTE PRINCIPAL ---
export default function KnowMe() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authMode, setAuthMode] = useState("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerPassword2, setRegisterPassword2] = useState("");
  const [registerUsername, setRegisterUsername] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  
  const [roomCode, setRoomCode] = useState("");
  const [nickname, setNickname] = useState("");
  const [avatarSeed, setAvatarSeed] = useState(Math.floor(Math.random() * 1000));
  const [isVip, setIsVip] = useState(false);
  
  const [gameState, setGameState] = useState(null);
  const [players, setPlayers] = useState([]);
  const [error, setError] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);
  
  const [view, setView] = useState("LOADING");
  const [showTutorial, setShowTutorial] = useState(false);
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);
  
  const hasAutoJoinedRef = useRef(false);
  const [userGuess, setUserGuess] = useState(50);
  const [clueInput, setClueInput] = useState("");

  // Carregar email salvo
  useEffect(() => {
    const savedEmail = getSavedEmail();
    if (savedEmail) {
      setLoginEmail(savedEmail);
    }
  }, []);

  // Ler roomCode da URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlRoomCode = params.get('roomCode');
    if (urlRoomCode) {
      setRoomCode(urlRoomCode.toUpperCase());
    }
  }, []);

  // Auth Init
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (u) {
        setUser(u);
        loadUserProfile(u.uid);
        setView("LOBBY_MENU");
      } else {
        setView("LOGIN");
      }
      setLoading(false);
    }, (error) => {
      console.error('Erro no estado de autenticação:', error);
      setError('Erro na configuração do Firebase.');
      setView("LOGIN");
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Configuração do Socket.IO
  useEffect(() => {
    socket.connect();

    socket.on('room_created', ({ roomCode }) => {
      setRoomCode(roomCode);
      updateURLWithRoomCode(roomCode);
      setView("LOBBY");
      setError("");
    });

    socket.on('joined_room', ({ roomCode }) => {
      setView("LOBBY");
      setError("");
    });

    socket.on('game_state_update', ({ gameState, players }) => {
      setGameState(gameState);
      if (players) setPlayers(players);
    });

    socket.on('error', (data) => {
      setError(data.message);
    });

    return () => {
      socket.disconnect();
      socket.off('room_created');
      socket.off('joined_room');
      socket.off('game_state_update');
      socket.off('error');
    };
  }, []);

  const updateURLWithRoomCode = (code) => {
    const url = new URL(window.location.href);
    if (code) {
      url.searchParams.set('roomCode', code);
    } else {
      url.searchParams.delete('roomCode');
    }
    window.history.pushState({}, '', url.toString());
  };

  const loadUserProfile = async (userId) => {
    try {
      const userDocRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        const data = userDoc.data();
        setNickname(data.username);
        if (data.avatarSeed !== undefined && data.avatarSeed !== null) {
          setAvatarSeed(data.avatarSeed);
        }
      }
    } catch (error) {
      console.error('[PERFIL] Erro ao carregar perfil:', error);
    }
  };

  const saveUserProfile = async (userId, username) => {
    try {
      const userDocRef = doc(db, 'users', userId);
      await setDoc(userDocRef, { 
        username, 
        avatarSeed: avatarSeed,
        createdAt: serverTimestamp() 
      }, { merge: true });
    } catch (error) {
      console.error('[PERFIL] Erro ao salvar perfil:', error);
      throw error;
    }
  };

  const saveAvatarSeed = async (userId, seed) => {
    try {
      const userDocRef = doc(db, 'users', userId);
      await setDoc(userDocRef, { 
        avatarSeed: seed,
        updatedAt: serverTimestamp() 
      }, { merge: true });
      setAvatarSeed(seed);
    } catch (error) {
      console.error('[PERFIL] Erro ao salvar avatarSeed:', error);
      throw error;
    }
  };

  const handleRegister = async () => {
    if (!registerEmail || !registerPassword || !registerPassword2 || !registerUsername) {
      setError("Preencha todos os campos.");
      return;
    }
    if (registerPassword !== registerPassword2) {
      setError("As senhas não conferem.");
      return;
    }
    if (registerPassword.length < 6) {
      setError("A senha deve ter no mínimo 6 caracteres.");
      return;
    }
    if (registerUsername.length < 3) {
      setError("O nome deve ter no mínimo 3 caracteres.");
      return;
    }

    setAuthLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, registerEmail, registerPassword);
      const newUser = userCredential.user;
      
      await saveUserProfile(newUser.uid, registerUsername.trim());
      
      setUser(newUser);
      setNickname(registerUsername.trim());
      saveEmailToLocalStorage(registerEmail);
      
      setView("LOBBY_MENU");
      setError("");
    } catch (error) {
      console.error('[REGISTRO] Erro:', error);
      if (error.code === 'auth/email-already-in-use') {
        setError("Este email já está registrado.");
      } else {
        setError("Erro ao registrar: " + error.message);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!loginEmail || !loginPassword) {
      setError("Preencha email e senha.");
      return;
    }

    setAuthLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
      setUser(userCredential.user);
      
      await loadUserProfile(userCredential.user.uid);
      saveEmailToLocalStorage(loginEmail);
      
      setView("LOBBY_MENU");
      setError("");
    } catch (error) {
      console.error('[LOGIN] Erro:', error);
      if (error.code === 'auth/user-not-found') {
        setError("Email não registrado.");
      } else if (error.code === 'auth/wrong-password') {
        setError("Senha incorreta.");
      } else {
        setError("Erro ao fazer login: " + error.message);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      setUser(userCredential.user);
      
      saveEmailToLocalStorage(userCredential.user.email);
      await loadUserProfile(userCredential.user.uid);
      
      setView("LOBBY_MENU");
      setError("");
    } catch (error) {
      console.error('[GOOGLE LOGIN] Erro:', error);
      if (error.code !== 'auth/popup-closed-by-user') {
        setError("Erro ao fazer login com Google: " + error.message);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      clearSavedEmail();
      
      setUser(null);
      setView("LOGIN");
      setNickname("");
      setRoomCode("");
      setGameState(null);
      setPlayers([]);
      setError("");
    } catch (error) {
      console.error('[LOGOUT] Erro:', error);
      setError("Erro ao desconectar: " + error.message);
    }
  };

  const createRoom = async () => {
    if (!nickname || !nickname.trim()) return setError("Escolha um apelido.");
    if (!user || !user.uid) return setError("Erro de autenticação.");
    
    socket.emit('create_room', {
        hostId: user.uid,
        nickname: nickname.trim(),
        avatar: avatarSeed,
        isVip
    });
  };

  const joinRoom = async () => {
    if (!nickname || !nickname.trim()) return setError("Escolha um apelido.");
    if (!roomCode) return setError("Insira o código da sala.");
    if (!user || !user.uid) return setError("Erro de autenticação.");
    
    socket.emit('join_room', {
        roomCode: roomCode.toUpperCase(),
        userId: user.uid,
        nickname: nickname.trim(),
        avatar: avatarSeed,
        isVip
    });
  };

  const leaveGame = async () => {
    if (!user?.uid || !roomCode) return;
    
    socket.emit('leave_room', { roomCode, userId: user.uid });

    updateURLWithRoomCode(null);
    hasAutoJoinedRef.current = false;
    setView("LOBBY_MENU");
    setRoomCode("");
    setGameState(null);
    setPlayers([]);
    setError("");
  };

  const copyRoomLink = async () => {
    const link = `${window.location.origin}${window.location.pathname}?roomCode=${roomCode}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopySuccess(true);
      setTimeout(() => {
        setCopySuccess(false);
      }, 2000);
    } catch (err) {
      setError("Erro ao copiar link.");
    }
  };

  const startGame = async () => {
    if (players.length < 2) return setError("Mínimo de 2 jogadores."); 
    socket.emit('start_game', { roomCode });
  };

  // KnowMe Specific Actions
  const setMode = (mode) => {
      socket.emit('set_mode', { roomCode, mode });
  };

  const switchTeam = (teamId) => {
      socket.emit('switch_team', { roomCode, userId: user.uid, teamId });
  };

  const selectCard = (cardIndex) => {
      socket.emit('select_card', { roomCode, userId: user.uid, cardIndex });
  };

  const submitClue = () => {
      if (!clueInput.trim()) return;
      socket.emit('submit_clue', { roomCode, userId: user.uid, clue: clueInput });
      setClueInput("");
  };

  const submitGuess = (val) => {
      setUserGuess(val);
      // Debounce or just send? For real-time feel, we can send but confirm later.
      // For now, let's just set local state and have a confirm button.
  };

  const confirmGuess = () => {
      socket.emit('submit_guess', { roomCode, userId: user.uid, position: userGuess });
      socket.emit('confirm_guess', { roomCode, userId: user.uid }); // Trigger check
  };

  const nextRound = () => {
      socket.emit('next_round', { roomCode });
      setUserGuess(50);
      setClueInput("");
  };


  // --- VIEW RENDERERS ---

  if (loading || view === "LOADING") {
    return <div className="h-screen flex items-center justify-center animate-pulse text-xl font-bold">Carregando...</div>;
  }

  if (view === "LOGIN") {
    return (
        <AuthScreen 
            authMode={authMode}
            setAuthMode={setAuthMode}
            loginEmail={loginEmail}
            setLoginEmail={setLoginEmail}
            loginPassword={loginPassword}
            setLoginPassword={setLoginPassword}
            registerEmail={registerEmail}
            setRegisterEmail={setRegisterEmail}
            registerPassword={registerPassword}
            setRegisterPassword={setRegisterPassword}
            registerPassword2={registerPassword2}
            setRegisterPassword2={setRegisterPassword2}
            registerUsername={registerUsername}
            setRegisterUsername={setRegisterUsername}
            authLoading={authLoading}
            handleLogin={handleLogin}
            handleRegister={handleRegister}
            handleGoogleLogin={handleGoogleLogin}
            error={error}
            showTutorial={showTutorial}
            setShowTutorial={setShowTutorial}
        />
    );
  }

  if (view === "LOBBY_MENU") {
    return (
        <LobbyMenu 
            THEME={THEME}
            nickname={nickname}
            setNickname={setNickname}
            user={user}
            avatarSeed={avatarSeed}
            setAvatarSeed={setAvatarSeed}
            isVip={isVip}
            setIsVip={setIsVip}
            showAvatarSelector={showAvatarSelector}
            setShowAvatarSelector={setShowAvatarSelector}
            saveUserProfile={saveUserProfile}
            createRoom={createRoom}
            roomCode={roomCode}
            setRoomCode={setRoomCode}
            joinRoom={joinRoom}
            error={error}
            handleLogout={handleLogout}
            showTutorial={showTutorial}
            setShowTutorial={setShowTutorial}
            saveAvatarSeed={saveAvatarSeed}
        />
    );
  }

  if (!gameState) return (
    <div className="h-screen flex items-center justify-center animate-pulse text-white">
      <div className="text-center">
        <Lightbulb size={48} className="mx-auto mb-4 animate-bounce" />
        <p className="text-xl font-bold">Sintonizando...</p>
      </div>
    </div>
  );

  const isMaster = gameState.currentMasterId === user.uid;
  const myTeam = players.find(p => p.id === user.uid)?.team;
  const isMyTeamTurn = gameState.currentTeamTurn === myTeam;
  
  // Validar permissões em modo TEAM
  // Se for modo TEAM, só permite interagir se for do time ativo E não for o mestre (se for adivinho)
  // O Mestre sempre pode ver o que acontece, mas só interage na fase de SETUP/CLUE
  
  const canGuess = gameState.mode === 'SINGLE' 
        ? !isMaster 
        : (isMyTeamTurn && !isMaster);

  // Visual Background Logic for Teams
  let bgClass = THEME.bg;
  if (gameState.mode === 'TEAM' && gameState.status !== 'LOBBY') {
      if (gameState.currentTeamTurn === 1) {
          bgClass = "bg-slate-900 via-cyan-950 to-slate-900 bg-gradient-to-br"; // Cyan Tint
      } else {
          bgClass = "bg-slate-900 via-purple-950 to-slate-900 bg-gradient-to-bl"; // Purple Tint
      }
  }

  const TeamScoreBoard = ({ teamId, score, maxScore = 10, colorClass }) => {
      const teamPlayers = players.filter(p => p.team === teamId);
      const isMyTeam = myTeam === teamId;

      return (
        <div className={`hidden lg:flex flex-col items-center gap-2 p-4 rounded-xl border-2 w-48 transition-all ${teamId === 1 ? 'border-cyan-600 bg-cyan-950/20' : 'border-purple-600 bg-purple-950/20'} ${isMyTeam ? 'ring-2 ring-white/20' : 'opacity-80'}`}>
            <h3 className={`font-black text-lg ${colorClass} mb-2 flex items-center gap-2`}>
                Equipe {teamId}
                {isMyTeam && <span className="text-xs bg-white text-black px-1.5 rounded font-bold">VOCÊ</span>}
            </h3>
            
            {/* Score Visualization */}
            <div className="flex flex-col-reverse gap-1 mb-4 w-full px-8">
                {[...Array(maxScore)].map((_, i) => (
                    <div 
                        key={i} 
                        className={`h-2 w-full rounded transition-all
                            ${i < score 
                                ? (teamId === 1 ? 'bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.6)]' : 'bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.6)]') 
                                : 'bg-slate-800 border border-slate-700'}`}
                    />
                ))}
            </div>
            <span className="font-mono text-3xl font-black mb-4 text-white drop-shadow-md">{score}</span>

            {/* Players List */}
            <div className="w-full space-y-2">
                {teamPlayers.map(p => (
                    <div key={p.id} className="flex items-center gap-2 bg-slate-900/50 p-1.5 rounded border border-slate-700/50">
                         <div className="w-6 h-6 rounded-full overflow-hidden bg-slate-800 border border-slate-600 shrink-0">
                             <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${p.avatar}`} alt="avatar" />
                         </div>
                         <span className={`text-xs font-bold truncate flex-1 ${p.id === user.uid ? 'text-white' : 'text-slate-400'}`}>
                             {p.nickname}
                         </span>
                         {gameState.currentMasterId === p.id && <Crown size={12} className="text-yellow-500" />}
                    </div>
                ))}
            </div>
        </div>
      );
  };

  return (
    <div className={`min-h-screen ${bgClass} ${THEME.text} ${THEME.fontParams} flex flex-col transition-colors duration-1000`}>
      {/* HEADER */}
      <header className="bg-slate-800 border-b-2 border-slate-700 p-4 flex justify-between items-center shadow-sm sticky top-0 z-50">
        <div className="flex items-center gap-2">
           <Lightbulb className="w-6 h-6 text-cyan-400" />
           <span className="font-black text-xl hidden sm:inline tracking-tighter">Know<span className="text-cyan-400">Me</span></span>
        </div>
        
        {/* Score Display for Mobile / Single Mode */}
        {gameState.mode === 'TEAM' && gameState.status !== 'LOBBY' && (
            <div className="flex items-center gap-4 font-bold font-mono text-lg lg:hidden">
                <span className="text-cyan-400">EQ1: {gameState.teams[1].score}</span>
                <span className="text-slate-600">|</span>
                <span className="text-purple-400">EQ2: {gameState.teams[2].score}</span>
            </div>
        )}

        <div className="flex items-center gap-4">
           <div className="bg-slate-900 text-cyan-400 border border-cyan-500 px-3 py-1 font-bold text-sm rounded-sm shadow-[0_0_10px_rgba(34,211,238,0.2)]">
             SALA: {roomCode}
           </div>
           <div className="relative">
             <button
               onClick={copyRoomLink}
               className="flex items-center gap-1 px-3 py-1 border border-slate-600 bg-slate-700 text-slate-300 rounded hover:bg-slate-600 transition-colors font-bold text-xs"
               title="Copiar link para convidar jogadores"
             >
               <Share2 size={14} />
               <span className="hidden sm:inline">{copySuccess ? 'Copiado!' : 'Convidar'}</span>
             </button>
           </div>
           <div className="flex gap-2">
             <button 
               onClick={leaveGame}
               className="text-xs px-2 py-1 border border-red-900 bg-red-900/20 text-red-400 rounded hover:bg-red-900/40 transition-colors font-bold"
             >
               Sair
             </button>
           </div>
        </div>
      </header>

      <main className="flex-1 p-4 w-full flex justify-center gap-8">
        
        {/* Left Team ScoreBoard */}
        {gameState.mode === 'TEAM' && gameState.status !== 'LOBBY' && (
            <div className="hidden lg:block">
                <TeamScoreBoard teamId={1} score={gameState.teams[1].score} colorClass="text-cyan-400" />
            </div>
        )}

        <div className="max-w-4xl w-full flex flex-col">
            {/* --- FASE: LOBBY --- */}
            {gameState.status === "LOBBY" && (
                <Lobby 
                    gameState={gameState}
                    players={players}
                    user={user}
                    copyRoomLink={copyRoomLink}
                    copySuccess={copySuccess}
                    startGame={startGame}
                    setMode={setMode}
                    switchTeam={switchTeam}
                />
            )}

            {/* --- FASE: SETUP (MASTER PICKS CARD) --- */}
            {gameState.status === "SETUP_TURN" && (
                <div className="text-center space-y-8 mt-8">
                    {isMaster ? (
                        <>
                            <h2 className="text-2xl font-black text-white">Você é o Mestre!</h2>
                            <p className="text-lg text-slate-400">Gire a roleta (automático) e escolha uma carta:</p>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {gameState.cardOptions.map((card, idx) => (
                                    <button 
                                        key={idx}
                                        onClick={() => selectCard(idx)}
                                        className="p-6 border-2 border-slate-600 rounded bg-slate-800 hover:border-cyan-500 transition-colors shadow-lg flex flex-col items-center gap-2 group"
                                    >
                                        <span className="text-xl font-bold text-cyan-400 group-hover:text-cyan-300">{card.left}</span>
                                        <span className="text-slate-500 font-bold text-xs">VS</span>
                                        <span className="text-xl font-bold text-red-400 group-hover:text-red-300">{card.right}</span>
                                    </button>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-64">
                            <User size={64} className="mb-4 text-slate-600 animate-pulse" />
                            <p className="text-xl font-bold text-slate-400">
                                {gameState.mode === 'TEAM' 
                                    ? `Equipe ${gameState.currentTeamTurn} está escolhendo uma frequência...` 
                                    : 'O Mestre está escolhendo uma frequência...'}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* --- FASE: WRITING CLUE --- */}
            {gameState.status === "CLUE_WRITING" && (
                <div className="text-center space-y-8 mt-8">
                    {isMaster ? (
                        <div className="max-w-md mx-auto w-full bg-slate-800 p-6 rounded border-2 border-slate-600 shadow-xl">
                            <h2 className="text-2xl font-black mb-4 text-white">Dê uma dica!</h2>
                            
                            {/* Dial Preview for Master */}
                            <div className="mb-6">
                                <p className="text-sm text-slate-400 mb-2">O alvo está aqui:</p>
                                <Dial targetPosition={gameState.targetPosition} showTarget={true} isInteractive={false} />
                            </div>

                            <div className="flex items-center justify-between mb-4 font-bold text-lg">
                                <span className="text-cyan-400">{gameState.selectedCard.left}</span>
                                <span className="text-red-400">{gameState.selectedCard.right}</span>
                            </div>

                            <input 
                                type="text"
                                value={clueInput}
                                onChange={(e) => setClueInput(e.target.value)}
                                placeholder="Escreva sua dica aqui..."
                                className={`w-full p-3 border-2 border-slate-600 bg-slate-900 text-white rounded mb-4 font-bold text-lg focus:border-cyan-500 outline-none`}
                                autoFocus
                            />
                            <Button onClick={submitClue} className="w-full">
                                Transmitir Dica
                            </Button>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-64">
                            <p className="text-xl font-bold mb-4 text-slate-400">
                                {gameState.mode === 'TEAM' 
                                    ? `O Mestre da Equipe ${gameState.currentTeamTurn} está sintonizando...`
                                    : 'O Mestre está formulando uma dica...'}
                            </p>
                            {/* Show Card Concepts */}
                            {gameState.selectedCard && (
                                <div className="flex items-center gap-4 opacity-50">
                                    <span className="text-xl font-bold text-cyan-400">{gameState.selectedCard.left}</span>
                                    <span className="text-sm text-slate-500">vs</span>
                                    <span className="text-xl font-bold text-red-400">{gameState.selectedCard.right}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* --- FASE: GUESSING --- */}
            {gameState.status === "GUESSING" && (
                <div className="space-y-8 mt-8">
                    <div className="text-center">
                        {gameState.mode === 'TEAM' && (
                            <div className="mb-4 inline-block px-4 py-1 rounded-full bg-slate-800 border border-slate-600 text-sm font-bold text-slate-400">
                                Turno da Equipe {gameState.currentTeamTurn}
                            </div>
                        )}
                        <h2 className="text-4xl font-black mb-2 text-white tracking-tight">"{gameState.clue}"</h2>
                        <div className="flex justify-center items-center gap-8 text-xl font-bold mb-8">
                            <span className="text-cyan-400">{gameState.selectedCard.left}</span>
                            <span className="text-slate-600 text-sm">◄ ---------------- ►</span>
                            <span className="text-red-400">{gameState.selectedCard.right}</span>
                        </div>
                    </div>

                    <Dial 
                        targetPosition={isMaster ? gameState.targetPosition : null} 
                        showTarget={isMaster}
                        userGuess={userGuess}
                        onGuessChange={submitGuess}
                        isInteractive={canGuess}
                        guesses={gameState.mode === 'TEAM' && !canGuess ? gameState.guesses : {}}
                    />

                    {canGuess && (
                        <div className="text-center mt-8">
                            <Button onClick={confirmGuess} className="px-8 py-3 text-lg shadow-[0_0_20px_rgba(34,211,238,0.3)]">
                                Confirmar Sintonização
                            </Button>
                        </div>
                    )}
                    
                    {!canGuess && !isMaster && (
                        <div className="text-center mt-8">
                            <p className="font-bold text-slate-500">
                                {gameState.mode === 'TEAM' && !isMyTeamTurn 
                                    ? "Aguardando a outra equipe jogar..." 
                                    : "Aguardando seu companheiro sintonizar..."}
                            </p>
                        </div>
                    )}
                    
                    {isMaster && (
                        <div className="text-center mt-4 text-slate-500 font-bold animate-pulse">
                            Aguardando sintonização da equipe...
                        </div>
                    )}
                </div>
            )}

            {/* --- FASE: GAME OVER --- */}
            {gameState.status === "GAME_OVER" && (
                <div className="text-center space-y-8 mt-8 animate-in fade-in duration-1000">
                     <div className="flex flex-col items-center justify-center gap-6">
                         <Trophy size={80} className="text-yellow-400 drop-shadow-[0_0_30px_rgba(250,204,21,0.5)] animate-bounce" />
                         <h2 className="text-5xl font-black text-white tracking-tighter uppercase">
                             Vitória da <br/>
                             <span className={gameState.winnerTeam === 1 ? 'text-cyan-400' : 'text-purple-400'}>
                                 Equipe {gameState.winnerTeam}
                             </span>
                         </h2>
                     </div>
                     
                     <div className="bg-slate-800/80 p-8 rounded-2xl border-2 border-yellow-500/50 shadow-2xl max-w-md mx-auto">
                         <p className="text-slate-300 text-lg mb-4">Placar Final</p>
                         <div className="flex justify-between items-center text-3xl font-black px-8">
                             <div className="text-cyan-400 flex flex-col items-center">
                                 <span>{gameState.teams[1].score}</span>
                                 <span className="text-xs text-slate-500">EQ1</span>
                             </div>
                             <span className="text-slate-600">-</span>
                             <div className="text-purple-400 flex flex-col items-center">
                                 <span>{gameState.teams[2].score}</span>
                                 <span className="text-xs text-slate-500">EQ2</span>
                             </div>
                         </div>
                     </div>

                     {gameState.hostId === user.uid && (
                        <div className="pt-8">
                            <Button onClick={() => window.location.reload()} className="px-8 py-4 text-xl font-bold shadow-lg hover:scale-105 transition-transform">
                                Jogar Novamente
                            </Button>
                        </div>
                     )}
                </div>
            )}

            {/* --- FASE: REVEAL / ROUND END --- */}
            {(gameState.status === "REVEAL" || gameState.status === "ROUND_END") && (
                <div className="space-y-8 mt-8">
                    <div className="text-center">
                        <h2 className="text-4xl font-black mb-2 text-white">"{gameState.clue}"</h2>
                        <div className="flex justify-center items-center gap-8 text-xl font-bold mb-8">
                            <span className="text-cyan-400">{gameState.selectedCard.left}</span>
                            <span className="text-slate-600 text-sm">◄ ---------------- ►</span>
                            <span className="text-red-400">{gameState.selectedCard.right}</span>
                        </div>
                    </div>

                    <Dial 
                        targetPosition={gameState.targetPosition} 
                        showTarget={true}
                        userGuess={gameState.guesses[user.uid] || gameState.guesses['TEAM_' + gameState.currentTeamTurn]} 
                        guesses={gameState.guesses}
                        isInteractive={false}
                    />
                    
                    <div className="text-center">
                        <h3 className="text-2xl font-bold mb-4 text-white">Pontuação da Rodada</h3>
                        {gameState.mode === 'SINGLE' ? (
                            <div className="flex flex-wrap justify-center gap-4">
                                {players.sort((a,b) => b.score - a.score).map(p => (
                                    <div key={p.id} className={`p-4 border-2 border-slate-700 rounded bg-slate-800 ${p.score > 0 ? 'border-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]' : ''}`}>
                                        <div className="font-bold text-white">{p.nickname}</div>
                                        <div className={`text-2xl ${p.score > 0 ? 'text-green-400' : 'text-slate-500'}`}>{p.score > 0 ? `+${p.score}` : '0'}</div>
                                        <div className="text-xs text-slate-500 font-mono">Total: {p.totalScore}</div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-2">
                                <p className="text-xl text-slate-300">
                                    Equipe {gameState.currentTeamTurn} marcou <span className="text-white font-bold text-2xl">{gameState.lastRoundPoints || 0}</span> pontos!
                                </p>
                            </div>
                        )}
                    </div>

                    {gameState.hostId === user.uid && (
                        <div className="text-center mt-8">
                            <Button onClick={nextRound} className="px-8 py-3 text-lg">
                                Próxima Rodada
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </div>

        {/* Right Team ScoreBoard */}
        {gameState.mode === 'TEAM' && gameState.status !== 'LOBBY' && (
            <div className="hidden lg:block">
                <TeamScoreBoard teamId={2} score={gameState.teams[2].score} colorClass="text-purple-400" />
            </div>
        )}

      </main>

      {/* Modais */}
      <TutorialModal showTutorial={showTutorial} setShowTutorial={setShowTutorial} />
      <AvatarSelector 
        showAvatarSelector={showAvatarSelector} 
        setShowAvatarSelector={setShowAvatarSelector}
        avatarSeed={avatarSeed}
        setAvatarSeed={setAvatarSeed}
        user={user}
        saveAvatarSeed={saveAvatarSeed}
      />
    </div>
  );
}
