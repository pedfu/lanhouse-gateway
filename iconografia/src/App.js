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
  AlertTriangle
} from 'lucide-react';
import { socket } from './socket';

import { THEME } from './utils/constants';
import { saveEmailToLocalStorage, getSavedEmail, clearSavedEmail } from './utils/storage';

import AuthScreen from './components/auth/AuthScreen';
import LobbyMenu from './components/lobby/LobbyMenu';
import Lobby from './components/lobby/Lobby';
import GameBoard from './components/game/GameBoard';
import WordSelection from './components/game/WordSelection';
import RoundEnd from './components/game/RoundEnd';
import TutorialModal from './components/common/TutorialModal';
import AvatarSelector from './components/common/AvatarSelector';

// --- COMPONENTE PRINCIPAL ---
export default function Iconografia() {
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
  const [chatMessages, setChatMessages] = useState([]);
  const [error, setError] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);
  
  const [view, setView] = useState("LOADING");
  const [showTutorial, setShowTutorial] = useState(false);
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);
  const [dingInfo, setDingInfo] = useState(null);
  
  const hasAutoJoinedRef = useRef(false);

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

    socket.on('chat_message', (message) => {
      setChatMessages(prev => [...prev, message]);
    });

    socket.on('token_placed', (token) => {
      // Atualizar boardState localmente se necessário
    });

    socket.on('close_guess', ({ playerName, guess }) => {
      // Notificar que alguém está perto
      console.log(`${playerName} está perto: ${guess}`);
    });

    socket.on('round_ended', ({ winner, word }) => {
      // Rodada terminou
    });

    socket.on('ding_activated', ({ activatedBy }) => {
      setDingInfo({ activatedBy, at: Date.now() });
    });

    socket.on('timer_update', ({ timer }) => {
      setGameState(prev => prev ? { ...prev, timer } : prev);
    });

    socket.on('error', (data) => {
      setError(data.message);
    });

    return () => {
      socket.disconnect();
      socket.off('room_created');
      socket.off('joined_room');
      socket.off('game_state_update');
      socket.off('chat_message');
      socket.off('token_placed');
      socket.off('close_guess');
      socket.off('round_ended');
      socket.off('ding_activated');
      socket.off('timer_update');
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
      setChatMessages([]);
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
    setChatMessages([]);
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

  const voteWord = async (difficulty) => {
    socket.emit('vote_word', { roomCode, userId: user.uid, difficulty });
  };

  const voteSabotage = async (categoryId) => {
    socket.emit('vote_sabotage', { roomCode, userId: user.uid, categoryId });
  };

  const placeToken = async (iconId, tool) => {
    socket.emit('place_token', { roomCode, userId: user.uid, iconId, tool });
  };

  const sendChatMessage = async (text) => {
    socket.emit('chat_message', { roomCode, userId: user.uid, text });
  };

  const activateDing = async () => {
    socket.emit('ding', { roomCode, userId: user.uid });
  };

  const clearBoard = async () => {
    socket.emit('clear_board', { roomCode, userId: user.uid });
  };

  const nextRound = async () => {
    socket.emit('next_round', { roomCode });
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

  return (
    <div className={`min-h-screen ${THEME.bg} ${THEME.text} ${THEME.fontParams} flex flex-col`}>
      {/* HEADER */}
      <header className="bg-white border-b-2 border-black p-4 flex justify-between items-center shadow-sm sticky top-0 z-50">
        <div className="flex items-center gap-2">
           <Lightbulb className="w-6 h-6" />
           <span className="font-bold text-xl hidden sm:inline">Iconografia</span>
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
           <div className="flex items-center gap-2">
             <span className={`font-bold ${isVip ? 'text-[#d4af37]' : ''}`}>{nickname}</span>
             <div className={`w-8 h-8 bg-gray-200 rounded-full overflow-hidden border-2 ${isVip ? 'border-[#d4af37]' : 'border-black'}`}>
                <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${avatarSeed}`} alt="me" />
             </div>
           </div>
           <div className="flex gap-2">
             <button
               onClick={() => setShowTutorial(true)}
               className="text-xs px-2 py-1 border border-blue-600 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition-colors font-bold flex items-center gap-1"
             >
               <AlertTriangle size={14} />
               <span className="hidden sm:inline">Tutorial</span>
             </button>
             <button 
               onClick={leaveGame}
               className="text-xs px-2 py-1 border border-orange-600 bg-orange-50 text-orange-700 rounded hover:bg-orange-100 transition-colors font-bold"
             >
               Sair
             </button>
           </div>
        </div>
      </header>

      <main className="flex-1 p-4 max-w-6xl mx-auto w-full flex flex-col">
        
        {/* --- FASE: LOBBY --- */}
        {gameState.status === "LOBBY" && (
            <Lobby 
                gameState={gameState}
                players={players}
                user={user}
                copyRoomLink={copyRoomLink}
                copySuccess={copySuccess}
                startGame={startGame}
            />
        )}

        {/* --- FASE: ESCOLHER PALAVRA --- */}
        {gameState.status === "CHOOSING_WORD" && (
            <WordSelection 
                gameState={gameState}
                user={user}
                players={players}
                voteWord={voteWord}
            />
        )}

        {/* --- FASE: JOGANDO OU SABOTAGEM --- */}
        {(gameState.status === "PLAYING" || gameState.status === "SABOTAGE") && (
            <GameBoard 
                gameState={gameState}
                user={user}
                players={players}
                chatMessages={chatMessages}
                placeToken={placeToken}
                sendChatMessage={sendChatMessage}
                activateDing={activateDing}
                clearBoard={clearBoard}
                setShowTutorial={setShowTutorial}
                dingInfo={dingInfo}
                voteSabotage={voteSabotage}
            />
        )}

        {/* --- FASE: FIM DA RODADA --- */}
        {gameState.status === "ROUND_END" && (
            <RoundEnd 
                gameState={gameState}
                user={user}
                players={players}
                nextRound={nextRound}
            />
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

