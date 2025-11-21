// --- ESTILOS E TEMAS ---
export const THEME = {
  bg: "bg-white",
  paper: "bg-gray-50",
  text: "text-gray-900",
  accent: "text-blue-600",
  fontParams: "font-sans",
};

// --- CORES DAS PEÇAS DO CONCEPT ---
export const TOKEN_COLORS = {
  MAIN_CONCEPT: '#22c55e', // Verde - Conceito Principal
  SUB_CONCEPT: '#3b82f6', // Azul - Sub-conceito
  NEGATIVE: '#ef4444', // Vermelho - Negativo/Exclusão
  QUESTION: '#eab308', // Amarelo - Interrogação
  EXCLAMATION: '#f97316', // Laranja - Exclamação
};

// --- TIPOS DE PEÇAS ---
export const TOKEN_TYPES = {
  MAIN_CONCEPT: 'MAIN_CONCEPT', // Peão Verde Grande
  SUB_CONCEPT_CUBE: 'SUB_CONCEPT_CUBE', // Cubos coloridos
  SUB_CONCEPT_MARKER: 'SUB_CONCEPT_MARKER', // Marcadores coloridos
};

// --- ÍCONES DO TABULEIRO ---
// Baseado no jogo Concept, lista de ícones universais
export const ICONS = [
  // Natureza
  { id: 'icon_water', name: 'Água', category: 'natureza', emoji: '💧' },
  { id: 'icon_fire', name: 'Fogo', category: 'natureza', emoji: '🔥' },
  { id: 'icon_earth', name: 'Terra', category: 'natureza', emoji: '🌍' },
  { id: 'icon_air', name: 'Ar', category: 'natureza', emoji: '💨' },
  { id: 'icon_tree', name: 'Árvore', category: 'natureza', emoji: '🌳' },
  { id: 'icon_flower', name: 'Flor', category: 'natureza', emoji: '🌸' },
  { id: 'icon_sun', name: 'Sol', category: 'natureza', emoji: '☀️' },
  { id: 'icon_moon', name: 'Lua', category: 'natureza', emoji: '🌙' },
  { id: 'icon_star', name: 'Estrela', category: 'natureza', emoji: '⭐' },
  { id: 'icon_cloud', name: 'Nuvem', category: 'natureza', emoji: '☁️' },
  
  // Ações
  { id: 'icon_run', name: 'Correr', category: 'acoes', emoji: '🏃' },
  { id: 'icon_jump', name: 'Pular', category: 'acoes', emoji: '🦘' },
  { id: 'icon_fly', name: 'Voar', category: 'acoes', emoji: '✈️' },
  { id: 'icon_swim', name: 'Nadar', category: 'acoes', emoji: '🏊' },
  { id: 'icon_fight', name: 'Lutar', category: 'acoes', emoji: '⚔️' },
  { id: 'icon_love', name: 'Amar', category: 'acoes', emoji: '❤️' },
  { id: 'icon_eat', name: 'Comer', category: 'acoes', emoji: '🍽️' },
  { id: 'icon_drink', name: 'Beber', category: 'acoes', emoji: '🥤' },
  { id: 'icon_sleep', name: 'Dormir', category: 'acoes', emoji: '😴' },
  { id: 'icon_think', name: 'Pensar', category: 'acoes', emoji: '🤔' },
  
  // Formas
  { id: 'icon_circle', name: 'Círculo', category: 'formas', emoji: '⭕' },
  { id: 'icon_square', name: 'Quadrado', category: 'formas', emoji: '⬜' },
  { id: 'icon_triangle', name: 'Triângulo', category: 'formas', emoji: '🔺' },
  { id: 'icon_line', name: 'Linha', category: 'formas', emoji: '➖' },
  { id: 'icon_arrow', name: 'Seta', category: 'formas', emoji: '➡️' },
  
  // Objetos
  { id: 'icon_house', name: 'Casa', category: 'objetos', emoji: '🏠' },
  { id: 'icon_car', name: 'Carro', category: 'objetos', emoji: '🚗' },
  { id: 'icon_book', name: 'Livro', category: 'objetos', emoji: '📚' },
  { id: 'icon_phone', name: 'Telefone', category: 'objetos', emoji: '📱' },
  { id: 'icon_key', name: 'Chave', category: 'objetos', emoji: '🔑' },
  { id: 'icon_clock', name: 'Relógio', category: 'objetos', emoji: '🕐' },
  { id: 'icon_money', name: 'Dinheiro', category: 'objetos', emoji: '💰' },
  { id: 'icon_crown', name: 'Coroa', category: 'objetos', emoji: '👑' },
  
  // Pessoas/Seres
  { id: 'icon_person', name: 'Pessoa', category: 'pessoas', emoji: '👤' },
  { id: 'icon_baby', name: 'Bebê', category: 'pessoas', emoji: '👶' },
  { id: 'icon_old', name: 'Idoso', category: 'pessoas', emoji: '👴' },
  { id: 'icon_king', name: 'Rei', category: 'pessoas', emoji: '🤴' },
  { id: 'icon_queen', name: 'Rainha', category: 'pessoas', emoji: '👸' },
  
  // Comida
  { id: 'icon_food', name: 'Comida', category: 'comida', emoji: '🍕' },
  { id: 'icon_drink_food', name: 'Bebida', category: 'comida', emoji: '🥤' },
  { id: 'icon_cake', name: 'Bolo', category: 'comida', emoji: '🎂' },
  { id: 'icon_apple', name: 'Maçã', category: 'comida', emoji: '🍎' },
  
  // Abstratos
  { id: 'icon_idea', name: 'Ideia', category: 'abstratos', emoji: '💡' },
  { id: 'icon_question', name: 'Interrogação', category: 'abstratos', emoji: '❓' },
  { id: 'icon_exclamation', name: 'Exclamação', category: 'abstratos', emoji: '❗' },
  { id: 'icon_heart', name: 'Coração', category: 'abstratos', emoji: '❤️' },
  { id: 'icon_death', name: 'Morte', category: 'abstratos', emoji: '💀' },
  { id: 'icon_life', name: 'Vida', category: 'abstratos', emoji: '🌱' },
  { id: 'icon_time', name: 'Tempo', category: 'abstratos', emoji: '⏰' },
  { id: 'icon_space', name: 'Espaço', category: 'abstratos', emoji: '🌌' },
  
  // Cores
  { id: 'icon_red', name: 'Vermelho', category: 'cores', emoji: '🔴' },
  { id: 'icon_blue', name: 'Azul', category: 'cores', emoji: '🔵' },
  { id: 'icon_green', name: 'Verde', category: 'cores', emoji: '🟢' },
  { id: 'icon_yellow', name: 'Amarelo', category: 'cores', emoji: '🟡' },
  { id: 'icon_white', name: 'Branco', category: 'cores', emoji: '⚪' },
  { id: 'icon_black', name: 'Preto', category: 'cores', emoji: '⚫' },
  
  // Lugares
  { id: 'icon_city', name: 'Cidade', category: 'lugares', emoji: '🏙️' },
  { id: 'icon_mountain', name: 'Montanha', category: 'lugares', emoji: '⛰️' },
  { id: 'icon_sea', name: 'Mar', category: 'lugares', emoji: '🌊' },
  { id: 'icon_forest', name: 'Floresta', category: 'lugares', emoji: '🌲' },
  { id: 'icon_building', name: 'Prédio', category: 'lugares', emoji: '🏢' },
  
  // Animais
  { id: 'icon_cat', name: 'Gato', category: 'animais', emoji: '🐱' },
  { id: 'icon_dog', name: 'Cachorro', category: 'animais', emoji: '🐶' },
  { id: 'icon_bird', name: 'Pássaro', category: 'animais', emoji: '🐦' },
  { id: 'icon_fish', name: 'Peixe', category: 'animais', emoji: '🐟' },
  { id: 'icon_lion', name: 'Leão', category: 'animais', emoji: '🦁' },
  
  // Cultura/Entretenimento
  { id: 'icon_movie', name: 'Filme', category: 'cultura', emoji: '🎬' },
  { id: 'icon_music', name: 'Música', category: 'cultura', emoji: '🎵' },
  { id: 'icon_game', name: 'Jogo', category: 'cultura', emoji: '🎮' },
  { id: 'icon_sport', name: 'Esporte', category: 'cultura', emoji: '⚽' },
];

// --- CATEGORIAS ---
export const CATEGORIES = [
  { id: 'all', name: 'Todos' },
  { id: 'natureza', name: 'Natureza' },
  { id: 'acoes', name: 'Ações' },
  { id: 'formas', name: 'Formas' },
  { id: 'objetos', name: 'Objetos' },
  { id: 'pessoas', name: 'Pessoas' },
  { id: 'comida', name: 'Comida' },
  { id: 'abstratos', name: 'Abstratos' },
  { id: 'cores', name: 'Cores' },
  { id: 'lugares', name: 'Lugares' },
  { id: 'animais', name: 'Animais' },
  { id: 'cultura', name: 'Cultura' },
];

// --- DIFICULDADES DE PALAVRAS ---
export const WORD_DIFFICULTIES = {
  EASY: 'Fácil',
  MEDIUM: 'Médio',
  HARD: 'Difícil'
};

// --- EXEMPLOS DE PALAVRAS PARA TESTE ---
export const EXAMPLE_WORDS = {
  EASY: [
    { text: 'Leite', category: 'Comida' },
    { text: 'Cachorro', category: 'Animais' },
    { text: 'Casa', category: 'Objetos' },
  ],
  MEDIUM: [
    { text: 'Torre Eiffel', category: 'Lugares' },
    { text: 'Samurai', category: 'Pessoas' },
    { text: 'Piano', category: 'Objetos' },
  ],
  HARD: [
    { text: 'Titanic', category: 'Filmes/Cultura' },
    { text: 'Filosofia', category: 'Abstratos' },
    { text: 'Revolução', category: 'História' },
  ],
};

