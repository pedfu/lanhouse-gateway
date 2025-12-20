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
  BrainCircuit, 
  Share2, 
  Users,
  User,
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
    <div className="h-screen flex items-center justify-center animate-pulse text-slate-900">
      <div className="text-center">
        <BrainCircuit size={48} className="mx-auto mb-4 animate-bounce text-fuchsia-500" />
        <p className="text-xl font-bold">Sintonizando...</p>
      </div>
    </div>
  );

  const isMaster = gameState.currentMasterId === user.uid;
  const myTeam = players.find(p => p.id === user.uid)?.team;
  const isMyTeamTurn = gameState.currentTeamTurn === myTeam;
  
  // Validar permissões em modo TEAM
  const canGuess = gameState.mode === 'SINGLE' 
        ? !isMaster 
        : (isMyTeamTurn && !isMaster);

  // Visual Background Logic for Teams
  let bgClass = "bg-white";
  if (gameState.mode === 'TEAM' && gameState.status !== 'LOBBY') {
      if (gameState.currentTeamTurn === 1) {
          bgClass = "bg-cyan-50"; 
      } else {
          bgClass = "bg-fuchsia-50";
      }
  }

  const TeamScoreBoard = ({ teamId, score, maxScore = 10, colorClass, barColor }) => {
      const teamPlayers = players.filter(p => p.team === teamId);
      const isMyTeam = myTeam === teamId;

      return (
        <div className={`hidden lg:flex flex-col items-center gap-2 p-4 rounded-[2rem] border-b-8 w-56 transition-all bg-white shadow-2xl ${teamId === 1 ? 'border-cyan-200 shadow-cyan-100' : 'border-fuchsia-200 shadow-fuchsia-100'} ${isMyTeam ? 'scale-105 -translate-y-2 ring-4 ring-white ring-offset-4 ring-offset-slate-50 z-10' : 'opacity-90 grayscale-[0.3] hover:grayscale-0 hover:scale-100 hover:opacity-100'}`}>
            <h3 className={`font-black text-xl ${colorClass} mb-2 flex items-center gap-2 uppercase tracking-tight`}>
                Equipe {teamId}
                {isMyTeam && <span className="text-[10px] bg-slate-900 text-white px-2 py-1 rounded-full font-black tracking-widest">VOCÊ</span>}
            </h3>
            
            {/* Score Visualization */}
            <div className="flex flex-col-reverse gap-1.5 mb-4 w-full px-6">
                {[...Array(maxScore)].map((_, i) => (
                    <div 
                        key={i} 
                        className={`h-2.5 w-full rounded-full transition-all shadow-sm
                            ${i < score 
                                ? barColor
                                : 'bg-slate-100'}`}
                    />
                ))}
            </div>
            <span className={`font-mono text-5xl font-black mb-4 ${colorClass} drop-shadow-sm tracking-tighter`}>{score}</span>

            {/* Players List */}
            <div className="w-full space-y-2">
                {teamPlayers.map(p => (
                    <div key={p.id} className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border-2 border-slate-100/50 hover:bg-white hover:shadow-md transition-all">
                         <div className="w-10 h-10 rounded-full overflow-hidden bg-white border-2 border-slate-200 shrink-0 shadow-sm">
                             <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${p.avatar}`} alt="avatar" />
                         </div>
                         <span className={`text-xs font-bold truncate flex-1 ${p.id === user.uid ? 'text-slate-900' : 'text-slate-500'}`}>
                             {p.nickname}
                         </span>
                         {gameState.currentMasterId === p.id && <Crown size={16} className="text-yellow-400 fill-yellow-400 drop-shadow-sm" />}
                    </div>
                ))}
            </div>
        </div>
      );
  };

  return (
    <div className={`min-h-screen ${bgClass} ${THEME.text} ${THEME.fontParams} flex flex-col transition-colors duration-1000 relative overflow-hidden`}>
      
      {/* Custom Keyframes */}
      <style>
        {`
          @keyframes soft-ripple {
            0% {
              transform: scale(0.8);
              opacity: 0;
            }
            50% {
              opacity: 0.3;
            }
            100% {
              transform: scale(2.5);
              opacity: 0;
            }
          }
        `}
      </style>

      {/* BACKGROUND WAVES EFFECT */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-40">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96">
             <div className="absolute inset-0 border-[60px] border-cyan-300/30 rounded-full animate-[soft-ripple_4s_linear_infinite]"></div>
             <div className="absolute inset-0 border-[60px] border-fuchsia-300/30 rounded-full animate-[soft-ripple_4s_linear_infinite_1.33s]"></div>
             <div className="absolute inset-0 border-[60px] border-lime-300/30 rounded-full animate-[soft-ripple_4s_linear_infinite_2.66s]"></div>
          </div>
          <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 text-slate-300/20 animate-pulse" />
      </div>

      {/* HEADER */}
      <header className="mx-4 mt-4 mb-2 bg-white/95 backdrop-blur-xl border-b-4 border-slate-200 rounded-[2rem] px-6 py-3 flex justify-between items-center shadow-lg shadow-slate-200/50 sticky top-4 z-50 transition-all">
        <div className="flex items-center gap-3">
           <div className="bg-slate-900 text-white p-2 rounded-xl shadow-lg shadow-slate-900/20 transform -rotate-3">
             <BrainCircuit className="w-6 h-6" />
           </div>
           <span className="font-black text-2xl hidden sm:inline tracking-tighter text-slate-900">Sync<span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-500 to-cyan-500">Mind</span></span>
        </div>
        
        {/* Score Display for Mobile / Single Mode */}
        {gameState.mode === 'TEAM' && gameState.status !== 'LOBBY' && (
            <div className="flex items-center gap-4 font-bold font-mono text-lg lg:hidden bg-slate-100 px-6 py-2 rounded-full border-2 border-slate-200">
                <span className="text-cyan-600 drop-shadow-sm">EQ1: {gameState.teams[1].score}</span>
                <span className="text-slate-300">|</span>
                <span className="text-fuchsia-600 drop-shadow-sm">EQ2: {gameState.teams[2].score}</span>
            </div>
        )}

        <div className="flex items-center gap-4">
           <div className="bg-slate-100 text-slate-600 border-2 border-slate-200 px-6 py-2 font-bold text-sm rounded-2xl shadow-inner">
             SALA: <span className="text-slate-900 font-mono text-lg">{roomCode}</span>
           </div>
           <div className="relative">
             <button
               onClick={copyRoomLink}
               className="flex items-center gap-1 px-4 py-2.5 bg-white border-b-4 border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 active:border-b-0 active:translate-y-1 transition-all font-bold text-xs"
               title="Copiar link para convidar jogadores"
             >
               <Share2 size={16} />
               <span className="hidden sm:inline uppercase tracking-wider">{copySuccess ? 'Copiado!' : 'Convidar'}</span>
             </button>
           </div>
           <div className="flex gap-2">
             <button 
               onClick={leaveGame}
               className="text-xs px-4 py-2.5 bg-white border-b-4 border-red-200 text-red-500 rounded-xl hover:bg-red-50 active:border-b-0 active:translate-y-1 transition-all font-bold uppercase tracking-wider"
             >
               Sair
             </button>
           </div>
        </div>
      </header>

      <main className="flex-1 p-4 w-full flex justify-center gap-8 relative z-10">
        
        {/* Left Team ScoreBoard */}
        {gameState.mode === 'TEAM' && gameState.status !== 'LOBBY' && (
            <div className="hidden lg:block">
                <TeamScoreBoard 
                    teamId={1} 
                    score={gameState.teams[1].score} 
                    colorClass="text-cyan-600" 
                    barColor="bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.6)]"
                />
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
                            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Você é o Mestre!</h2>
                            <p className="text-lg text-slate-500 font-bold">Gire a roleta (automático) e escolha uma carta:</p>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                {gameState.cardOptions.map((card, idx) => (
                                    <button 
                                        key={idx}
                                        onClick={() => selectCard(idx)}
                                        className="p-8 border-2 border-slate-100 rounded-[2.5rem] bg-white hover:border-fuchsia-400 transition-all shadow-xl hover:shadow-2xl hover:shadow-fuchsia-200/50 hover:-translate-y-2 flex flex-col items-center gap-3 group relative overflow-hidden"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-b from-white to-slate-50 opacity-50 group-hover:opacity-0 transition-opacity"></div>
                                        <span className="text-2xl font-black text-cyan-500 group-hover:text-cyan-600 relative z-10 drop-shadow-sm">{card.left}</span>
                                        <span className="text-white font-black text-xs bg-slate-900 px-3 py-1.5 rounded-full shadow-lg relative z-10 transform group-hover:scale-110 transition-transform">VS</span>
                                        <span className="text-2xl font-black text-rose-500 group-hover:text-rose-600 relative z-10 drop-shadow-sm">{card.right}</span>
                                    </button>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-72 bg-white/60 backdrop-blur-sm rounded-[3rem] border-4 border-white p-8 shadow-xl shadow-slate-200/40">
                            <div className="bg-white p-6 rounded-full shadow-lg mb-6 animate-bounce">
                                <User size={48} className="text-fuchsia-500" />
                            </div>
                            <p className="text-2xl font-black text-slate-400 tracking-tight">
                                {gameState.mode === 'TEAM' 
                                    ? `Equipe ${gameState.currentTeamTurn} está escolhendo...` 
                                    : 'O Mestre está escolhendo...'}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* --- FASE: WRITING CLUE --- */}
            {gameState.status === "CLUE_WRITING" && (
                <div className="text-center space-y-8 mt-8">
                    {isMaster ? (
                        <div className="max-w-lg mx-auto w-full bg-white p-10 rounded-[3rem] border-b-8 border-slate-100 shadow-2xl shadow-slate-200/50">
                            <h2 className="text-3xl font-black mb-6 text-slate-900 tracking-tight">Dê uma dica!</h2>
                            
                            {/* Dial Preview for Master */}
                            <div className="mb-8 bg-slate-50 p-6 rounded-[2rem] border-2 border-slate-100 shadow-inner">
                                <p className="text-xs font-black uppercase text-slate-400 mb-3 tracking-widest">O alvo secreto</p>
                                <Dial targetPosition={gameState.targetPosition} showTarget={true} isInteractive={false} />
                            </div>

                            <div className="flex items-center justify-between mb-8 font-black text-2xl bg-slate-900 p-6 rounded-3xl shadow-lg text-white transform -rotate-1 hover:rotate-0 transition-transform">
                                <span className="text-cyan-400 drop-shadow-md">{gameState.selectedCard.left}</span>
                                <span className="text-slate-500 text-base">⚡</span>
                                <span className="text-rose-400 drop-shadow-md">{gameState.selectedCard.right}</span>
                            </div>

                            <input 
                                type="text"
                                value={clueInput}
                                onChange={(e) => setClueInput(e.target.value)}
                                placeholder="Escreva sua dica aqui..."
                                className={`w-full p-5 border-2 border-slate-200 bg-slate-50 text-slate-900 rounded-2xl mb-6 font-black text-xl focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-100 outline-none transition-all placeholder-slate-400 shadow-inner`}
                                autoFocus
                            />
                            <Button onClick={submitClue} className="w-full py-5 text-xl shadow-xl shadow-fuchsia-200/50">
                                Transmitir Dica
                            </Button>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-72 bg-white/60 backdrop-blur-sm rounded-[3rem] border-4 border-white p-8 shadow-xl shadow-slate-200/40">
                            <p className="text-3xl font-black mb-8 text-slate-300 animate-pulse tracking-tight">
                                {gameState.mode === 'TEAM' 
                                    ? `O Mestre da Equipe ${gameState.currentTeamTurn} está sintonizando...`
                                    : 'O Mestre está formulando uma dica...'}
                            </p>
                            {/* Show Card Concepts */}
                            {gameState.selectedCard && (
                                <div className="flex items-center gap-6 opacity-80 bg-white px-10 py-5 rounded-full shadow-lg border-b-4 border-slate-100 transform rotate-1">
                                    <span className="text-2xl font-black text-cyan-500">{gameState.selectedCard.left}</span>
                                    <span className="text-sm text-slate-300 font-bold bg-slate-100 px-2 py-1 rounded-full">VS</span>
                                    <span className="text-2xl font-black text-rose-500">{gameState.selectedCard.right}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* --- FASE: GUESSING --- */}
            {gameState.status === "GUESSING" && (
                <div className="space-y-8 mt-8">
                    <div className="text-center relative z-10">
                        {gameState.mode === 'TEAM' && (
                            <div className={`mb-4 inline-block px-6 py-3 rounded-2xl border-b-4 text-sm font-black tracking-widest uppercase shadow-lg transform -rotate-2 ${gameState.currentTeamTurn === 1 ? 'bg-cyan-100 text-cyan-700 border-cyan-300' : 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-300'}`}>
                                Turno da Equipe {gameState.currentTeamTurn}
                            </div>
                        )}
                        <h2 className="text-6xl font-black mb-6 text-slate-900 tracking-tighter drop-shadow-sm">"{gameState.clue}"</h2>
                        <div className="justify-center items-center gap-8 text-3xl font-black mb-8 bg-white inline-flex px-12 py-6 rounded-[2rem] shadow-xl border-b-8 border-slate-100 transform rotate-1">
                            <span className="text-cyan-500 drop-shadow-sm">{gameState.selectedCard.left}</span>
                            <span className="text-slate-300 text-lg font-bold">◄ ---------------- ►</span>
                            <span className="text-rose-500 drop-shadow-sm">{gameState.selectedCard.right}</span>
                        </div>
                    </div>

                    <div className="bg-white/80 backdrop-blur-md p-10 rounded-[4rem] shadow-2xl shadow-slate-200/50 border-4 border-white relative z-0">
                        <div className="absolute -top-6 -left-6 w-24 h-24 bg-yellow-300 rounded-full blur-xl opacity-50 animate-pulse"></div>
                        <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-cyan-300 rounded-full blur-xl opacity-50 animate-pulse delay-700"></div>
                        
                        <Dial 
                            targetPosition={isMaster ? gameState.targetPosition : null} 
                            showTarget={isMaster}
                            userGuess={userGuess}
                            onGuessChange={submitGuess}
                            isInteractive={canGuess}
                            guesses={gameState.mode === 'TEAM' && !canGuess ? gameState.guesses : {}}
                        />
                    </div>

                    {canGuess && (
                        <div className="text-center mt-8 relative z-10">
                            <Button onClick={confirmGuess} className="px-16 py-6 text-2xl shadow-2xl shadow-fuchsia-300/50 hover:scale-105 hover:-translate-y-2">
                                Confirmar Sintonização
                            </Button>
                        </div>
                    )}
                    
                    {!canGuess && !isMaster && (
                        <div className="text-center mt-8 relative z-10">
                            <p className="font-black text-slate-400 bg-slate-100/80 backdrop-blur-sm border-2 border-slate-200 inline-block px-8 py-4 rounded-2xl animate-bounce">
                                {gameState.mode === 'TEAM' && !isMyTeamTurn 
                                    ? "Aguardando a outra equipe jogar..." 
                                    : "Aguardando seu companheiro sintonizar..."}
                            </p>
                        </div>
                    )}
                    
                    {isMaster && (
                        <div className="text-center mt-4 text-slate-400 font-black animate-pulse tracking-widest uppercase text-sm">
                            Aguardando sintonização da equipe...
                        </div>
                    )}
                </div>
            )}

            {/* --- FASE: REVEAL / ROUND END --- */}
            {(gameState.status === "REVEAL" || gameState.status === "ROUND_END") && (
                <div className="space-y-8 mt-8">
                    <div className="text-center relative z-10">
                        <h2 className="text-6xl font-black mb-6 text-slate-900 tracking-tighter">"{gameState.clue}"</h2>
                        <div className="justify-center items-center gap-8 text-3xl font-black mb-8 bg-white inline-flex px-12 py-6 rounded-[2rem] shadow-xl border-b-8 border-slate-100">
                            <span className="text-cyan-500">{gameState.selectedCard.left}</span>
                            <span className="text-slate-300 text-lg">◄ ---------------- ►</span>
                            <span className="text-rose-500">{gameState.selectedCard.right}</span>
                        </div>
                    </div>

                    <div className="bg-white/90 backdrop-blur-xl p-10 rounded-[4rem] shadow-2xl shadow-slate-200/50 border-4 border-white relative">
                        <Dial 
                            targetPosition={gameState.targetPosition} 
                            showTarget={true}
                            userGuess={gameState.guesses[user.uid] || gameState.guesses['TEAM_' + gameState.currentTeamTurn]} 
                            guesses={gameState.guesses}
                            isInteractive={false}
                        />
                    </div>
                    
                    <div className="text-center relative z-10">
                        <h3 className="text-3xl font-black mb-8 text-slate-800 tracking-tight uppercase">Pontuação da Rodada</h3>
                        {gameState.mode === 'SINGLE' ? (
                            <div className="flex flex-wrap justify-center gap-4">
                                {players.sort((a,b) => b.score - a.score).map(p => (
                                    <div key={p.id} className={`p-6 border-b-4 rounded-2xl bg-white shadow-lg transform transition-transform hover:scale-105 ${p.score > 0 ? 'border-green-400 shadow-green-100' : 'border-slate-200'}`}>
                                        <div className="font-black text-slate-900 text-lg mb-2">{p.nickname}</div>
                                        <div className={`text-5xl font-black ${p.score > 0 ? 'text-green-500' : 'text-slate-300'}`}>{p.score > 0 ? `+${p.score}` : '0'}</div>
                                        <div className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2">Total: {p.totalScore}</div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-2">
                                <div className="bg-white p-10 rounded-[3rem] shadow-2xl border-b-8 border-slate-100 transform hover:scale-105 transition-transform duration-500">
                                    <p className="text-xl text-slate-500 mb-4 font-bold">
                                        Equipe {gameState.currentTeamTurn} marcou
                                    </p>
                                    <div className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-fuchsia-500 drop-shadow-sm">
                                        {gameState.lastRoundPoints || 0}
                                    </div>
                                    <p className="text-sm font-black text-slate-300 uppercase tracking-[0.2em] mt-4">Pontos</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {gameState.hostId === user.uid && (
                        <div className="text-center mt-8">
                            <Button onClick={nextRound} className="px-10 py-5 text-2xl shadow-2xl shadow-cyan-200/50 hover:-translate-y-2">
                                Próxima Rodada
                            </Button>
                        </div>
                    )}
                </div>
            )}

            {/* --- FASE: GAME OVER --- */}
            {gameState.status === "GAME_OVER" && (
                <div className="text-center space-y-8 mt-8 animate-in fade-in duration-1000 bg-white/80 backdrop-blur-2xl p-12 rounded-[4rem] shadow-2xl border-4 border-white mx-auto max-w-3xl relative overflow-hidden">
                     <div className="absolute inset-0 bg-gradient-to-b from-yellow-50/50 to-transparent pointer-events-none"></div>
                     <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-cyan-400 via-yellow-400 to-fuchsia-400"></div>
                     
                     <div className="flex flex-col items-center justify-center gap-8 relative z-10">
                         <div className="relative group">
                             <div className="absolute inset-0 bg-yellow-400 blur-[80px] opacity-40 animate-pulse group-hover:opacity-60 transition-opacity"></div>
                             <Trophy size={120} className="text-yellow-400 drop-shadow-lg relative z-10 animate-bounce transform group-hover:rotate-12 transition-transform duration-500" />
                         </div>
                         <h2 className="text-7xl font-black text-slate-900 tracking-tighter uppercase drop-shadow-sm leading-none">
                             Vitória da <br/>
                             <span className={`text-transparent bg-clip-text bg-gradient-to-r ${gameState.winnerTeam === 1 ? 'from-cyan-400 to-blue-600' : 'from-fuchsia-400 to-purple-600'} drop-shadow-sm`}>
                                 Equipe {gameState.winnerTeam}
                             </span>
                         </h2>
                     </div>
                     
                     <div className="bg-white p-10 rounded-[2.5rem] border-b-8 border-slate-100 shadow-xl max-w-lg mx-auto relative z-10 transform hover:scale-105 transition-transform">
                         <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-sm mb-8">Placar Final</p>
                         <div className="flex justify-between items-center px-8">
                             <div className="flex flex-col items-center">
                                 <span className="text-6xl font-black text-cyan-500 drop-shadow-sm">{gameState.teams[1].score}</span>
                                 <span className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">Equipe 1</span>
                             </div>
                             <span className="text-slate-200 text-5xl font-black opacity-50">/</span>
                             <div className="flex flex-col items-center">
                                 <span className="text-6xl font-black text-fuchsia-500 drop-shadow-sm">{gameState.teams[2].score}</span>
                                 <span className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">Equipe 2</span>
                             </div>
                         </div>
                     </div>

                     {gameState.hostId === user.uid && (
                        <div className="pt-8 relative z-10">
                            <Button onClick={() => window.location.reload()} className="px-16 py-6 text-2xl font-black shadow-2xl hover:scale-105 transition-transform bg-gradient-to-r from-slate-900 to-slate-800 border-b-4 border-black text-white">
                                Jogar Novamente
                            </Button>
                        </div>
                     )}
                </div>
            )}
        </div>

        {/* Right Team ScoreBoard */}
        {gameState.mode === 'TEAM' && gameState.status !== 'LOBBY' && (
            <div className="hidden lg:block">
                <TeamScoreBoard 
                    teamId={2} 
                    score={gameState.teams[2].score} 
                    colorClass="text-fuchsia-600" 
                    barColor="bg-fuchsia-500 shadow-[0_0_10px_rgba(219,39,119,0.6)]"
                />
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
