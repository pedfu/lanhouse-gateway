import React from 'react';
import { Card, Input, Button } from '../UIComponents';
import { Lightbulb, AlertTriangle, Palette } from 'lucide-react';
import TutorialModal from '../common/TutorialModal';
import AvatarSelector from '../common/AvatarSelector';

export default function LobbyMenu({ 
    THEME, 
    nickname, 
    setNickname, 
    user, 
    avatarSeed, 
    setAvatarSeed, 
    isVip, 
    setIsVip, 
    showAvatarSelector, 
    setShowAvatarSelector, 
    saveUserProfile, 
    createRoom, 
    roomCode, 
    setRoomCode, 
    joinRoom, 
    error, 
    handleLogout, 
    showTutorial, 
    setShowTutorial, 
    saveAvatarSeed 
}) {
    return (
      <div className={`min-h-screen ${THEME.bg} flex items-center justify-center p-4 font-sans`}>
        <div className="max-w-md w-full space-y-8 text-center">
          <div>
            <h1 className="text-5xl font-bold mb-4">Bem-vindo!</h1>
            <p className="text-gray-600 mb-2"><span className="font-bold">{nickname}</span></p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
          
          <Card className="space-y-6">
            <div className="flex justify-center mb-4 relative">
              <div className={`w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center border-4 ${isVip ? 'border-[#d4af37]' : 'border-black'} overflow-hidden relative transition-all cursor-pointer`} onClick={() => setShowAvatarSelector(true)}>
                 <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${avatarSeed}`} alt="avatar" />
                 <button onClick={(e) => { e.stopPropagation(); setShowAvatarSelector(true); }} className="absolute bottom-0 right-0 bg-white p-1 border border-black rounded-full hover:bg-gray-100"><Palette size={14}/></button>
              </div>
            </div>

            <div className="space-y-2 bg-blue-50 p-4 rounded border border-blue-200">
              <p className="text-xs font-bold text-blue-700 mb-2">Editar Nome</p>
              <div className="flex gap-2">
                <Input 
                  value={nickname} 
                  onChange={(e) => setNickname(e.target.value)} 
                  placeholder="Seu Nome" 
                  maxLength={20}
                  className="flex-1"
                />
                <Button 
                  onClick={async () => {
                    if (user?.uid && nickname.trim()) {
                      await saveUserProfile(user.uid, nickname.trim());
                    }
                  }}
                  disabled={!nickname.trim()}
                  variant="secondary"
                  className="px-4"
                >
                  Salvar
                </Button>
              </div>
              <p className="text-xs text-gray-500">{nickname.length}/20 caracteres</p>
            </div>
              
            <div className="pt-4 border-t-2 border-gray-100 space-y-4">
              <Button 
                onClick={createRoom} 
                disabled={!nickname.trim()}
                className="w-full"
              >
                Criar Nova Sala
              </Button>
                
              <div className="flex gap-2">
                <Input 
                  value={roomCode} 
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())} 
                  placeholder="CÓDIGO" 
                  maxLength={6}
                />
                <Button 
                  variant="secondary" 
                  onClick={joinRoom}
                  disabled={!nickname.trim() || !roomCode.trim()}
                >
                  Entrar
                </Button>
              </div>
              
              {error && (
                <div className="bg-red-50 border-2 border-red-600 p-3 rounded">
                  <p className="text-red-600 text-sm font-bold">{error}</p>
                </div>
              )}
            </div>
            
            <div className="flex gap-2">
              <button onClick={() => setShowTutorial(true)} className="text-xs text-gray-500 underline hover:text-blue-600 transition-colors flex items-center justify-center gap-1 flex-1">
                <AlertTriangle size={12}/> Como Jogar
              </button>
            </div>

            <div className="pt-4 border-t-2 border-gray-100">
              <Button onClick={handleLogout} variant="danger" className="w-full">
                Sair
              </Button>
            </div>
          </Card>
        </div>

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

