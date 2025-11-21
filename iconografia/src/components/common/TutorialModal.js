import React from 'react';
import { Card, Button } from '../UIComponents';
import { X, Lightbulb, Bell, Play } from 'lucide-react';

export default function TutorialModal({ showTutorial, setShowTutorial }) {
  if (!showTutorial) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-3xl w-full p-6 relative max-h-[90vh] overflow-y-auto bg-white shadow-2xl border-4 border-blue-600">
        <button
          onClick={() => setShowTutorial(false)}
          className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
        >
          <X size={32} />
        </button>

        <div className="flex items-center gap-3 mb-8 border-b-2 border-gray-100 pb-4">
          <div className="bg-blue-100 p-3 rounded-full">
            <Lightbulb size={32} className="text-blue-600" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Como Jogar Iconografia</h2>
            <p className="text-gray-500">O guia rápido para mestres e adivinhos</p>
          </div>
        </div>

        <div className="space-y-8 text-gray-700">
          {/* Seção 1: O Básico */}
          <section className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h3 className="text-xl font-bold mb-3 flex items-center gap-2 text-blue-800">
              <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">1</span>
              Objetivo do Jogo
            </h3>
            <p className="mb-2">
              Adivinhe a palavra secreta observando os ícones marcados no tabuleiro.
            </p>
            <p>
              Dois jogadores são os <strong>Mestres dos Ícones</strong> (que desenham). O resto tenta adivinhar no chat.
            </p>
          </section>

          {/* Seção 2: Ferramentas Visuais */}
          <section>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-blue-800">
              <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">2</span>
              As Ferramentas dos Mestres
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border-2 border-green-100 bg-green-50 p-4 rounded-lg flex gap-4 items-start">
                <div className="w-12 h-12 bg-green-500 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold shadow-lg border-4 border-white">?</div>
                <div>
                  <h4 className="font-bold text-green-800">Conceito Principal (Verde)</h4>
                  <p className="text-sm text-gray-600">Use para definir a categoria principal. Ex: Para "Titanic", marque "Filme" ou "Barco".</p>
                </div>
              </div>

              <div className="border-2 border-blue-100 bg-blue-50 p-4 rounded-lg flex gap-4 items-start">
                <div className="w-12 h-12 bg-blue-500 rounded flex-shrink-0 shadow-lg border-4 border-white"></div>
                <div>
                  <h4 className="font-bold text-blue-800">Sub-Conceitos (Outras Cores)</h4>
                  <p className="text-sm text-gray-600">Use para adicionar detalhes. Ex: Para "Titanic", use azul para marcar "Água" e "Gelo".</p>
                </div>
              </div>
            </div>
          </section>

          {/* Seção 3: Fluxo */}
          <section>
            <h3 className="text-xl font-bold mb-3 flex items-center gap-2 text-blue-800">
              <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">3</span>
              Dinâmica da Rodada
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="bg-white border-2 border-gray-200 px-3 py-1 rounded font-mono font-bold">1º</div>
                <p>Mestres escolhem a dificuldade da palavra.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white border-2 border-gray-200 px-3 py-1 rounded font-mono font-bold">2º</div>
                <p>Mestres colocam peças no tabuleiro.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white border-2 border-gray-200 px-3 py-1 rounded font-mono font-bold">3º</div>
                <p>Jogadores chutam no chat. O sistema aceita respostas aproximadas!</p>
              </div>
            </div>
          </section>

          {/* Seção 4: Poderes Especiais */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-yellow-50 p-4 rounded border border-yellow-200">
              <h4 className="font-bold text-yellow-800 flex items-center gap-2 mb-2">
                <Bell size={18} /> Botão "Ding!"
              </h4>
              <p className="text-sm text-gray-700">
                Os mestres podem apertar para avisar que alguém está "Quente" ou chegou muito perto da resposta.
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded border border-purple-200">
              <h4 className="font-bold text-purple-800 flex items-center gap-2 mb-2">
                <Play size={18} /> Replay
              </h4>
              <p className="text-sm text-gray-700">
                Qualquer um pode rever a ordem em que as peças foram colocadas para entender a linha de raciocínio.
              </p>
            </div>
          </section>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100">
          <Button onClick={() => setShowTutorial(false)} className="w-full text-lg py-4 shadow-lg hover:transform hover:-translate-y-1 transition-transform">
            Entendi! Vamos Jogar!
          </Button>
        </div>
      </Card>
    </div>
  );
}
