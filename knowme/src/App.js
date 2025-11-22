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
  User
} from 'lucide-react';
import { socket } from './socket';

import { THEME } from './utils/constants';
import { saveEmailToLocalStorage, getSavedEmail, clearSavedEmail } from './utils/storage';

import AuthScreen from './components/auth/AuthScreen';
import LobbyMenu from './components/lobby/LobbyMenu';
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
    <div className="h-screen flex items-center justify-center animate-pulse">
      <div className="text-center">
        <Lightbulb size={48} className="mx-auto mb-4 animate-bounce" />
        <p className="text-xl font-bold">Carregando...</p>
      </div>
    </div>
  );

  const isMaster = gameState.currentMasterId === user.uid;
  const myTeam = players.find(p => p.id === user.uid)?.team;
  const isMyTeamTurn = gameState.currentTeamTurn === myTeam;

  return (
    <div className={`min-h-screen ${THEME.bg} ${THEME.text} ${THEME.fontParams} flex flex-col`}>
      {/* HEADER */}
      <header className="bg-white border-b-2 border-black p-4 flex justify-between items-center shadow-sm sticky top-0 z-50">
        <div className="flex items-center gap-2">
           <Lightbulb className="w-6 h-6" />
           <span className="font-bold text-xl hidden sm:inline">KnowMe</span>
        </div>
        <div className="flex items-center gap-4">
           <div className="bg-black text-white px-3 py-1 font-bold text-sm rounded-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)]">
             SALA: {roomCode}
           </div>
           <div className="relative">
             <button
               onClick={copyRoomLink}
               className="flex items-center gap-1 px-3 py-1 border border-blue-600 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition-colors font-bold text-xs"
               title="Copiar link para convidar jogadores"
             >
               <Share2 size={14} />
               <span className="hidden sm:inline">{copySuccess ? 'Copiado!' : 'Convidar'}</span>
             </button>
           </div>
           <div className="flex gap-2">
             <button 
               onClick={leaveGame}
               className="text-xs px-2 py-1 border border-orange-600 bg-orange-50 text-orange-700 rounded hover:bg-orange-100 transition-colors font-bold"
             >
               Sair
             </button>
           </div>
        </div>
      </header>

      <main className="flex-1 p-4 max-w-4xl mx-auto w-full flex flex-col">
        
        {/* --- FASE: LOBBY --- */}
        {gameState.status === "LOBBY" && (
            <div className="space-y-6">
                <div className="bg-white border-2 border-black p-6 rounded shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                     <h2 className="text-2xl font-black mb-4 flex items-center gap-2">
                        <Users />
                        Lobby
                     </h2>
                     
                     {/* Mode Selector (Host Only) */}
                     {gameState.hostId === user.uid && (
                         <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded">
                             <h3 className="font-bold mb-2">Modo de Jogo:</h3>
                             <div className="flex gap-4">
                                 <button 
                                    onClick={() => setMode('SINGLE')}
                                    className={`flex-1 py-2 font-bold border-2 rounded ${gameState.mode === 'SINGLE' ? 'bg-blue-100 border-blue-600 text-blue-800' : 'bg-white border-gray-300 text-gray-500'}`}
                                 >
                                     Individual
                                 </button>
                                 <button 
                                    onClick={() => setMode('TEAM')}
                                    className={`flex-1 py-2 font-bold border-2 rounded ${gameState.mode === 'TEAM' ? 'bg-green-100 border-green-600 text-green-800' : 'bg-white border-gray-300 text-gray-500'}`}
                                 >
                                     Equipes
                                 </button>
                             </div>
                         </div>
                     )}
                     
                     {/* Player List / Team List */}
                     {gameState.mode === 'SINGLE' ? (
                         <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                             {players.map(p => (
                                 <div key={p.id} className="flex items-center gap-2 p-2 border border-gray-200 rounded bg-white">
                                     <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${p.avatar}`} className="w-8 h-8 rounded-full bg-gray-100" alt="avatar" />
                                     <span className="font-bold truncate">{p.nickname}</span>
                                 </div>
                             ))}
                         </div>
                     ) : (
                         <div className="grid grid-cols-2 gap-6 mb-6">
                             {[1, 2].map(teamId => (
                                 <div key={teamId} className="border-2 border-black rounded p-4 bg-gray-50">
                                     <div className="flex justify-between items-center mb-4">
                                         <h3 className="font-black text-lg">Equipe {teamId}</h3>
                                         <button 
                                            onClick={() => switchTeam(teamId)}
                                            className="text-xs bg-white border border-black px-2 py-1 rounded hover:bg-gray-100"
                                            disabled={myTeam === teamId}
                                         >
                                            Entrar
                                         </button>
                                     </div>
                                     <div className="space-y-2">
                                         {players.filter(p => p.team === teamId).map(p => (
                                             <div key={p.id} className="flex items-center gap-2 p-2 bg-white border border-gray-200 rounded shadow-sm">
                                                 <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${p.avatar}`} className="w-6 h-6 rounded-full bg-gray-100" alt="avatar" />
                                                 <span className="font-bold text-sm truncate">{p.nickname}</span>
                                             </div>
                                         ))}
                                     </div>
                                 </div>
                             ))}
                         </div>
                     )}
                     
                     {/* Start Button */}
                     {gameState.hostId === user.uid ? (
                        <Button onClick={startGame} className="w-full py-4 text-xl bg-green-500 hover:bg-green-600 text-white border-black">
                            Iniciar Jogo
                        </Button>
                     ) : (
                        <div className="text-center text-gray-500 font-bold animate-pulse">
                            Aguardando o host iniciar...
                        </div>
                     )}
                </div>
            </div>
        )}

        {/* --- FASE: SETUP (MASTER PICKS CARD) --- */}
        {gameState.status === "SETUP_TURN" && (
            <div className="text-center space-y-8">
                {isMaster ? (
                    <>
                        <h2 className="text-2xl font-black">Você é o Mestre!</h2>
                        <p className="text-lg">Gire a roleta (automático) e escolha uma carta:</p>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {gameState.cardOptions.map((card, idx) => (
                                <button 
                                    key={idx}
                                    onClick={() => selectCard(idx)}
                                    className="p-6 border-2 border-black rounded bg-white hover:bg-blue-50 transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center gap-2"
                                >
                                    <span className="text-xl font-bold text-blue-600">{card.left}</span>
                                    <span className="text-gray-400 font-bold">vs</span>
                                    <span className="text-xl font-bold text-red-600">{card.right}</span>
                                </button>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center h-64">
                        <User size={64} className="mb-4 text-gray-300" />
                        <p className="text-xl font-bold">O Mestre está escolhendo uma carta...</p>
                    </div>
                )}
            </div>
        )}

        {/* --- FASE: WRITING CLUE --- */}
        {gameState.status === "CLUE_WRITING" && (
            <div className="text-center space-y-8">
                {isMaster ? (
                    <div className="max-w-md mx-auto w-full bg-white p-6 rounded border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                        <h2 className="text-2xl font-black mb-4">Dê uma dica!</h2>
                        
                        {/* Dial Preview for Master */}
                        <div className="mb-6">
                             <p className="text-sm text-gray-500 mb-2">O alvo está aqui:</p>
                             <Dial targetPosition={gameState.targetPosition} showTarget={true} isInteractive={false} />
                        </div>

                        <div className="flex items-center justify-between mb-4 font-bold text-lg">
                             <span className="text-blue-600">{gameState.selectedCard.left}</span>
                             <span className="text-red-600">{gameState.selectedCard.right}</span>
                        </div>

                        <input 
                            type="text"
                            value={clueInput}
                            onChange={(e) => setClueInput(e.target.value)}
                            placeholder="Escreva sua dica aqui..."
                            className="w-full p-3 border-2 border-black rounded mb-4 font-bold text-lg"
                            autoFocus
                        />
                        <Button onClick={submitClue} className="w-full bg-black text-white">
                            Confirmar Dica
                        </Button>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-64">
                        <p className="text-xl font-bold mb-4">O Mestre está pensando em uma dica...</p>
                        {/* Show Card Concepts */}
                        {gameState.selectedCard && (
                            <div className="flex items-center gap-4 opacity-50">
                                <span className="text-xl font-bold">{gameState.selectedCard.left}</span>
                                <span className="text-sm">vs</span>
                                <span className="text-xl font-bold">{gameState.selectedCard.right}</span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        )}

        {/* --- FASE: GUESSING --- */}
        {gameState.status === "GUESSING" && (
            <div className="space-y-8">
                <div className="text-center">
                    <h2 className="text-3xl font-black mb-2">"{gameState.clue}"</h2>
                    <div className="flex justify-center items-center gap-8 text-xl font-bold mb-8">
                        <span className="text-blue-600">{gameState.selectedCard.left}</span>
                        <span className="text-gray-300">◄ ---------------- ►</span>
                        <span className="text-red-600">{gameState.selectedCard.right}</span>
                    </div>
                </div>

                <Dial 
                    targetPosition={isMaster ? gameState.targetPosition : null} 
                    showTarget={isMaster}
                    userGuess={userGuess}
                    onGuessChange={submitGuess}
                    isInteractive={!isMaster && (gameState.mode === 'SINGLE' || isMyTeamTurn)}
                />

                {!isMaster && (
                    <div className="text-center mt-8">
                        {(gameState.mode === 'SINGLE' || isMyTeamTurn) ? (
                            <Button onClick={confirmGuess} className="bg-black text-white px-8 py-3 text-lg shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)]">
                                Confirmar Palpite
                            </Button>
                        ) : (
                            <p className="font-bold text-gray-500">Aguarde a outra equipe jogar.</p>
                        )}
                    </div>
                )}
                
                {isMaster && (
                    <div className="text-center mt-4 text-gray-500 font-bold">
                        Aguardando palpites...
                    </div>
                )}
            </div>
        )}

        {/* --- FASE: REVEAL / ROUND END --- */}
        {(gameState.status === "REVEAL" || gameState.status === "ROUND_END") && (
            <div className="space-y-8">
                <div className="text-center">
                    <h2 className="text-3xl font-black mb-2">"{gameState.clue}"</h2>
                    <div className="flex justify-center items-center gap-8 text-xl font-bold mb-8">
                        <span className="text-blue-600">{gameState.selectedCard.left}</span>
                        <span className="text-gray-300">◄ ---------------- ►</span>
                        <span className="text-red-600">{gameState.selectedCard.right}</span>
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
                     <h3 className="text-2xl font-bold mb-4">Pontuação</h3>
                     {gameState.mode === 'SINGLE' ? (
                         <div className="flex flex-wrap justify-center gap-4">
                             {players.sort((a,b) => b.score - a.score).map(p => (
                                 <div key={p.id} className={`p-4 border-2 border-black rounded bg-white ${p.score > 0 ? 'shadow-[4px_4px_0px_0px_#22c55e]' : ''}`}>
                                     <div className="font-bold">{p.nickname}</div>
                                     <div className="text-2xl">{p.score > 0 ? `+${p.score}` : '0'}</div>
                                     <div className="text-xs text-gray-500">Total: {p.totalScore}</div>
                                 </div>
                             ))}
                         </div>
                     ) : (
                         <div className="flex justify-center gap-8">
                             {[1, 2].map(id => (
                                 <div key={id} className="p-6 border-2 border-black rounded bg-white">
                                     <div className="text-xl font-bold">Equipe {id}</div>
                                     <div className="text-4xl font-black text-blue-600">{gameState.teams[id].score}</div>
                                 </div>
                             ))}
                         </div>
                     )}
                </div>

                {gameState.hostId === user.uid && (
                    <div className="text-center mt-8">
                        <Button onClick={nextRound} className="bg-black text-white px-8 py-3 text-lg">
                            Próxima Rodada
                        </Button>
                    </div>
                )}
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
