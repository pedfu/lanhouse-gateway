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
  BLACK: '#000000', // Preto
  PINK: '#ec4899', // Rosa (Substituindo Branco)
  PURPLE: '#9333ea', // Roxo
  BROWN: '#78350f', // Marrom
};

// --- TIPOS DE PEÇAS ---
export const TOKEN_TYPES = {
  MAIN_CONCEPT: 'MAIN_CONCEPT', // Peão Verde Grande
  SUB_CONCEPT_CUBE: 'SUB_CONCEPT_CUBE', // Cubos coloridos
  SUB_CONCEPT_MARKER: 'SUB_CONCEPT_MARKER', // Marcadores coloridos
};

// --- CATEGORIAS ---
export const CATEGORIES = [
  { id: 'all', name: 'Todos' },
  { id: 'natureza', name: 'Natureza & Elementos' },
  { id: 'corpo', name: 'Corpo & Saúde' },
  { id: 'acoes', name: 'Ações' },
  { id: 'emocoes', name: 'Emoções' },
  { id: 'formas', name: 'Formas & Medidas' },
  { id: 'cores', name: 'Cores' },
  { id: 'numeros', name: 'Números' },
  { id: 'objetos', name: 'Objetos & Ferramentas' },
  { id: 'profissoes', name: 'Profissões' },
  { id: 'pessoas', name: 'Pessoas' },
  { id: 'comida', name: 'Comida' },
  { id: 'lugares', name: 'Lugares' },
  { id: 'animais', name: 'Animais' },
  { id: 'cultura', name: 'Cultura, Jogos & Arte' },
  { id: 'abstratos', name: 'Abstratos & Tempo' },
];

// --- ÍCONES DO TABULEIRO ---
// Baseado no jogo Concept, lista expandida
export const ICONS = [
  // --- NATUREZA & ELEMENTOS ---
  { id: 'icon_water', name: 'Água/Líquido', category: 'natureza', emoji: '💧' },
  { id: 'icon_fire', name: 'Fogo/Queimar', category: 'natureza', emoji: '🔥' },
  { id: 'icon_earth', name: 'Terra/Solo', category: 'natureza', emoji: '🌍' },
  { id: 'icon_air', name: 'Ar/Vento', category: 'natureza', emoji: '💨' },
  { id: 'icon_lightning', name: 'Raio/Eletricidade', category: 'natureza', emoji: '⚡' },
  { id: 'icon_ice', name: 'Gelo/Frio', category: 'natureza', emoji: '❄️' },
  { id: 'icon_stone', name: 'Pedra/Duro', category: 'natureza', emoji: '🪨' },
  { id: 'icon_wood', name: 'Madeira', category: 'natureza', emoji: '🪵' },
  { id: 'icon_plant', name: 'Planta/Erva', category: 'natureza', emoji: '🌿' },
  { id: 'icon_tree', name: 'Árvore', category: 'natureza', emoji: '🌳' },
  { id: 'icon_flower', name: 'Flor', category: 'natureza', emoji: '🌸' },
  { id: 'icon_sun', name: 'Sol/Calor/Luz', category: 'natureza', emoji: '☀️' },
  { id: 'icon_moon', name: 'Lua/Noite', category: 'natureza', emoji: '🌙' },
  { id: 'icon_star', name: 'Estrela/Espaço', category: 'natureza', emoji: '⭐' },
  { id: 'icon_cloud', name: 'Nuvem/Clima', category: 'natureza', emoji: '☁️' },
  { id: 'icon_mountain', name: 'Montanha/Alto', category: 'natureza', emoji: '⛰️' },
  
  // --- CORPO & SAÚDE ---
  { id: 'icon_head', name: 'Cabeça/Mente', category: 'corpo', emoji: '🗣️' },
  { id: 'icon_brain', name: 'Cérebro/Inteligência', category: 'corpo', emoji: '🧠' },
  { id: 'icon_eye', name: 'Olho/Ver', category: 'corpo', emoji: '👁️' },
  { id: 'icon_ear', name: 'Orelha/Ouvir', category: 'corpo', emoji: '👂' },
  { id: 'icon_nose', name: 'Nariz/Cheirar', category: 'corpo', emoji: '👃' },
  { id: 'icon_mouth', name: 'Boca/Falar', category: 'corpo', emoji: '👄' },
  { id: 'icon_arm', name: 'Braço/Força', category: 'corpo', emoji: '💪' },
  { id: 'icon_hand', name: 'Mão/Pegar', category: 'corpo', emoji: '✋' },
  { id: 'icon_foot', name: 'Pé/Andar', category: 'corpo', emoji: '🦶' },
  { id: 'icon_heart_organ', name: 'Coração (Órgão)', category: 'corpo', emoji: '🫀' },
  { id: 'icon_bone', name: 'Osso/Esqueleto', category: 'corpo', emoji: '🦴' },
  { id: 'icon_blood', name: 'Sangue/Vermelho', category: 'corpo', emoji: '🩸' },
  { id: 'icon_pill', name: 'Remédio/Doença', category: 'corpo', emoji: '💊' },

  // --- AÇÕES ---
  { id: 'icon_run', name: 'Correr/Rápido', category: 'acoes', emoji: '🏃' },
  { id: 'icon_walk', name: 'Andar/Devagar', category: 'acoes', emoji: '🚶' },
  { id: 'icon_jump', name: 'Pular', category: 'acoes', emoji: '🦘' },
  { id: 'icon_fly', name: 'Voar', category: 'acoes', emoji: '✈️' },
  { id: 'icon_swim', name: 'Nadar', category: 'acoes', emoji: '🏊' },
  { id: 'icon_fight', name: 'Lutar/Conflito', category: 'acoes', emoji: '⚔️' },
  { id: 'icon_love', name: 'Amar', category: 'acoes', emoji: '❤️' },
  { id: 'icon_break', name: 'Quebrar/Destruir', category: 'acoes', emoji: '🔨' },
  { id: 'icon_build', name: 'Construir/Criar', category: 'acoes', emoji: '🏗️' },
  { id: 'icon_eat', name: 'Comer', category: 'acoes', emoji: '🍽️' },
  { id: 'icon_drink', name: 'Beber', category: 'acoes', emoji: '🥤' },
  { id: 'icon_sleep', name: 'Dormir/Sonhar', category: 'acoes', emoji: '😴' },
  { id: 'icon_think', name: 'Pensar', category: 'acoes', emoji: '🤔' },
  { id: 'icon_look', name: 'Olhar/Procurar', category: 'acoes', emoji: '🔍' },
  { id: 'icon_work', name: 'Trabalhar', category: 'acoes', emoji: '💼' },
  
  // --- EMOÇÕES ---
  { id: 'icon_happy', name: 'Feliz/Alegria', category: 'emocoes', emoji: '😄' },
  { id: 'icon_sad', name: 'Triste/Tristeza', category: 'emocoes', emoji: '😢' },
  { id: 'icon_angry', name: 'Raiva/Bravo', category: 'emocoes', emoji: '😡' },
  { id: 'icon_scared', name: 'Medo/Assustado', category: 'emocoes', emoji: '😱' },
  { id: 'icon_surprised', name: 'Surpresa', category: 'emocoes', emoji: '😲' },
  { id: 'icon_love_face', name: 'Apaixonado', category: 'emocoes', emoji: '😍' },
  { id: 'icon_sick', name: 'Doente/Enjoo', category: 'emocoes', emoji: '🤢' },
  { id: 'icon_clown', name: 'Engraçado/Piada', category: 'emocoes', emoji: '🤡' },
  { id: 'icon_ghost', name: 'Medo/Fantasma', category: 'emocoes', emoji: '👻' },

  // --- FORMAS & MEDIDAS (Setas e Dimensões) ---
  { id: 'icon_arrow_up', name: 'Cima/Alto/Norte', category: 'formas', emoji: '⬆️' },
  { id: 'icon_arrow_down', name: 'Baixo/Sul', category: 'formas', emoji: '⬇️' },
  { id: 'icon_arrow_left', name: 'Esquerda/Oeste', category: 'formas', emoji: '⬅️' },
  { id: 'icon_arrow_right', name: 'Direita/Leste', category: 'formas', emoji: '➡️' },
  { id: 'icon_arrow_circle', name: 'Girar/Volta', category: 'formas', emoji: '🔄' },
  { id: 'icon_circle', name: 'Círculo/Redondo', category: 'formas', emoji: '⭕' },
  { id: 'icon_square', name: 'Quadrado/Cubo', category: 'formas', emoji: '⬛' },
  { id: 'icon_triangle', name: 'Triângulo/Pirâmide', category: 'formas', emoji: '🔺' },
  { id: 'icon_line', name: 'Linha/Reto', category: 'formas', emoji: '➖' },
  { id: 'icon_wave', name: 'Onda/Curvo', category: 'formas', emoji: '〰️' },
  { id: 'icon_cross', name: 'Cruz/Atravessar', category: 'formas', emoji: '❌' },
  { id: 'icon_spiral', name: 'Espiral/Confuso', category: 'formas', emoji: '🌀' },
  { id: 'icon_large', name: 'Grande/Muito', category: 'formas', emoji: '🐘' }, // Representação visual
  { id: 'icon_small', name: 'Pequeno/Pouco', category: 'formas', emoji: '🐜' }, // Representação visual
  { id: 'icon_tall', name: 'Alto/Torre', category: 'formas', emoji: '🗼' },
  { id: 'icon_flat', name: 'Plano/Liso', category: 'formas', emoji: '📏' },

  // --- CORES (Conceitos) ---
  { id: 'icon_red', name: 'Vermelho', category: 'cores', emoji: '🔴' },
  { id: 'icon_blue', name: 'Azul', category: 'cores', emoji: '🔵' },
  { id: 'icon_green', name: 'Verde', category: 'cores', emoji: '🟢' },
  { id: 'icon_yellow', name: 'Amarelo', category: 'cores', emoji: '🟡' },
  { id: 'icon_orange', name: 'Laranja', category: 'cores', emoji: '🟠' },
  { id: 'icon_purple', name: 'Roxo', category: 'cores', emoji: '🟣' },
  { id: 'icon_brown', name: 'Marrom', category: 'cores', emoji: '🟤' },
  { id: 'icon_black', name: 'Preto/Escuro', category: 'cores', emoji: '⚫' },
  { id: 'icon_white', name: 'Branco/Claro', category: 'cores', emoji: '⚪' },
  { id: 'icon_rainbow', name: 'Colorido', category: 'cores', emoji: '🌈' },

  // --- NÚMEROS & MATEMÁTICA ---
  { id: 'icon_zero', name: 'Zero/Nada', category: 'numeros', emoji: '0️⃣' },
  { id: 'icon_one', name: 'Um/Único', category: 'numeros', emoji: '1️⃣' },
  { id: 'icon_two', name: 'Dois/Dupla', category: 'numeros', emoji: '2️⃣' },
  { id: 'icon_three', name: 'Três', category: 'numeros', emoji: '3️⃣' },
  { id: 'icon_ten', name: 'Dez', category: 'numeros', emoji: '🔟' },
  { id: 'icon_math', name: 'Matemática/Cálculo', category: 'numeros', emoji: '🔢' },
  { id: 'icon_infinite', name: 'Infinito/Muitos', category: 'numeros', emoji: '♾️' },

  // --- PROFISSÕES ---
  { id: 'icon_doctor', name: 'Médico/Saúde', category: 'profissoes', emoji: '🩺' },
  { id: 'icon_police', name: 'Polícia/Lei', category: 'profissoes', emoji: '👮' },
  { id: 'icon_firefighter', name: 'Bombeiro', category: 'profissoes', emoji: '🧑‍🚒' },
  { id: 'icon_teacher', name: 'Professor/Escola', category: 'profissoes', emoji: '🎓' },
  { id: 'icon_artist', name: 'Artista/Pintor', category: 'profissoes', emoji: '🎨' },
  { id: 'icon_chef', name: 'Cozinheiro', category: 'profissoes', emoji: '👨‍🍳' },
  { id: 'icon_soldier', name: 'Soldado/Militar', category: 'profissoes', emoji: '🪖' },
  { id: 'icon_worker', name: 'Construtor', category: 'profissoes', emoji: '👷' },
  { id: 'icon_farmer', name: 'Fazendeiro', category: 'profissoes', emoji: '👩‍🌾' },
  { id: 'icon_scientist', name: 'Cientista', category: 'profissoes', emoji: '🧪' },
  
  // --- OBJETOS & FERRAMENTAS ---
  { id: 'icon_house', name: 'Casa/Lar', category: 'objetos', emoji: '🏠' },
  { id: 'icon_car', name: 'Veículo/Transporte', category: 'objetos', emoji: '🚗' },
  { id: 'icon_boat', name: 'Barco/Navio', category: 'objetos', emoji: '🚢' },
  { id: 'icon_plane', name: 'Avião', category: 'objetos', emoji: '✈️' },
  { id: 'icon_book', name: 'Livro/História', category: 'objetos', emoji: '📚' },
  { id: 'icon_phone', name: 'Eletrônico/Tecnologia', category: 'objetos', emoji: '📱' },
  { id: 'icon_computer', name: 'Computador', category: 'objetos', emoji: '💻' },
  { id: 'icon_tool', name: 'Ferramenta/Conserto', category: 'objetos', emoji: '🛠️' },
  { id: 'icon_weapon', name: 'Arma/Perigo', category: 'objetos', emoji: '🔫' },
  { id: 'icon_clothing', name: 'Roupa/Tecido', category: 'objetos', emoji: '👕' },
  { id: 'icon_shoe', name: 'Sapato', category: 'objetos', emoji: '👟' },
  { id: 'icon_money', name: 'Dinheiro/Riqueza', category: 'objetos', emoji: '💰' },
  { id: 'icon_key', name: 'Chave/Segredo', category: 'objetos', emoji: '🔑' },
  { id: 'icon_gift', name: 'Presente/Caixa', category: 'objetos', emoji: '🎁' },
  { id: 'icon_furniture', name: 'Móvel', category: 'objetos', emoji: '🪑' },

  // --- PESSOAS ---
  { id: 'icon_person', name: 'Pessoa/Homem', category: 'pessoas', emoji: '👨' },
  { id: 'icon_woman', name: 'Mulher', category: 'pessoas', emoji: '👩' },
  { id: 'icon_baby', name: 'Bebê/Nascimento', category: 'pessoas', emoji: '👶' },
  { id: 'icon_old', name: 'Idoso/Antigo', category: 'pessoas', emoji: '👴' },
  { id: 'icon_family', name: 'Família/Grupo', category: 'pessoas', emoji: '👪' },
  { id: 'icon_king', name: 'Rei/Líder/Poder', category: 'pessoas', emoji: '👑' },
  { id: 'icon_alien', name: 'Alien/Estrangeiro', category: 'pessoas', emoji: '👽' },
  { id: 'icon_robot', name: 'Robô/Artificial', category: 'pessoas', emoji: '🤖' },
  { id: 'icon_skull', name: 'Esqueleto/Morto', category: 'pessoas', emoji: '💀' },
  
  // --- COMIDA ---
  { id: 'icon_food', name: 'Comida/Refeição', category: 'comida', emoji: '🍽️' },
  { id: 'icon_fruit', name: 'Fruta', category: 'comida', emoji: '🍎' },
  { id: 'icon_vegetable', name: 'Vegetal', category: 'comida', emoji: '🥕' },
  { id: 'icon_meat', name: 'Carne', category: 'comida', emoji: '🥩' },
  { id: 'icon_bread', name: 'Pão/Trigo', category: 'comida', emoji: '🍞' },
  { id: 'icon_sweet', name: 'Doce/Açúcar', category: 'comida', emoji: '🍬' },
  { id: 'icon_drink_glass', name: 'Bebida/Álcool', category: 'comida', emoji: '🍷' },
  { id: 'icon_coffee', name: 'Café/Quente', category: 'comida', emoji: '☕' },
  
  // --- ABSTRATOS & TEMPO ---
  { id: 'icon_time', name: 'Tempo/Duração', category: 'abstratos', emoji: '⏳' },
  { id: 'icon_clock', name: 'Hora/Momento', category: 'abstratos', emoji: '🕒' },
  { id: 'icon_calendar', name: 'Data/Ano', category: 'abstratos', emoji: '📅' },
  { id: 'icon_idea', name: 'Ideia/Mente', category: 'abstratos', emoji: '💡' },
  { id: 'icon_question', name: 'Dúvida/Desconhecido', category: 'abstratos', emoji: '❓' },
  { id: 'icon_exclamation', name: 'Atenção/Importante', category: 'abstratos', emoji: '❗' },
  { id: 'icon_life', name: 'Vida/Crescimento', category: 'abstratos', emoji: '🌱' },
  { id: 'icon_death_symbol', name: 'Morte/Fim', category: 'abstratos', emoji: '⚰️' },
  { id: 'icon_good', name: 'Bom/Positivo', category: 'abstratos', emoji: '👍' },
  { id: 'icon_bad', name: 'Ruim/Negativo', category: 'abstratos', emoji: '👎' },
  { id: 'icon_target', name: 'Objetivo/Centro', category: 'abstratos', emoji: '🎯' },
  { id: 'icon_religion', name: 'Religião/Fé', category: 'abstratos', emoji: '🛐' },
  { id: 'icon_politics', name: 'Política', category: 'abstratos', emoji: '🏛️' },
  
  // --- LUGARES ---
  { id: 'icon_city', name: 'Cidade/Urbano', category: 'lugares', emoji: '🏙️' },
  { id: 'icon_country', name: 'País/Mapa', category: 'lugares', emoji: '🗺️' },
  { id: 'icon_forest', name: 'Floresta/Selva', category: 'lugares', emoji: '🌴' },
  { id: 'icon_desert', name: 'Deserto/Seco', category: 'lugares', emoji: '🌵' },
  { id: 'icon_sea', name: 'Mar/Oceano', category: 'lugares', emoji: '🌊' },
  { id: 'icon_space', name: 'Espaço/Universo', category: 'lugares', emoji: '🌌' },
  { id: 'icon_school', name: 'Escola/Educação', category: 'lugares', emoji: '🏫' },
  { id: 'icon_hospital', name: 'Hospital', category: 'lugares', emoji: '🏥' },
  { id: 'icon_church', name: 'Igreja/Templo', category: 'lugares', emoji: '⛪' },
  { id: 'icon_prison', name: 'Prisão/Jaula', category: 'lugares', emoji: '⛓️' },
  { id: 'icon_flag', name: 'Bandeira/Nação', category: 'lugares', emoji: '🏁' },

  // --- ANIMAIS ---
  { id: 'icon_dog', name: 'Cachorro/Fiel', category: 'animais', emoji: '🐶' },
  { id: 'icon_cat', name: 'Gato', category: 'animais', emoji: '🐱' },
  { id: 'icon_bird', name: 'Pássaro/Voo', category: 'animais', emoji: '🐦' },
  { id: 'icon_fish', name: 'Peixe/Aquático', category: 'animais', emoji: '🐟' },
  { id: 'icon_bug', name: 'Inseto/Pequeno', category: 'animais', emoji: '🐛' },
  { id: 'icon_reptile', name: 'Réptil/Dinossauro', category: 'animais', emoji: '🦖' },
  { id: 'icon_cow', name: 'Vaca/Fazenda', category: 'animais', emoji: '🐮' },
  { id: 'icon_lion', name: 'Selvagem/Feroz', category: 'animais', emoji: '🦁' },
  
  // --- CULTURA, JOGOS & ARTE ---
  { id: 'icon_movie', name: 'Filme/Cinema', category: 'cultura', emoji: '🎬' },
  { id: 'icon_music', name: 'Música/Som', category: 'cultura', emoji: '🎵' },
  { id: 'icon_book_art', name: 'Literatura', category: 'cultura', emoji: '📖' },
  { id: 'icon_game', name: 'Videogame', category: 'cultura', emoji: '🎮' },
  { id: 'icon_dice', name: 'Dados/Sorte', category: 'cultura', emoji: '🎲' },
  { id: 'icon_cards', name: 'Cartas/Jogo', category: 'cultura', emoji: '🃏' },
  { id: 'icon_chess', name: 'Xadrez/Estratégia', category: 'cultura', emoji: '♟️' },
  { id: 'icon_sport', name: 'Esporte/Bola', category: 'cultura', emoji: '⚽' },
  { id: 'icon_trophy', name: 'Vitória/Prêmio', category: 'cultura', emoji: '🏆' },
  { id: 'icon_mask', name: 'Teatro/Atuação', category: 'cultura', emoji: '🎭' },
  { id: 'icon_party', name: 'Festa/Celebração', category: 'cultura', emoji: '🎉' },
];

// --- DIFICULDADES DE PALAVRAS ---
export const WORD_DIFFICULTIES = {
  EASY: 'Fácil',
  MEDIUM: 'Médio',
  HARD: 'Difícil'
};
