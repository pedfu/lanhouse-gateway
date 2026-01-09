const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = 3000;

// Configuration for frontends with metadata
const apps = [
    {
        path: '/aboutTheCreator',
        target: 'http://localhost:3011',
        name: 'About The Creator',
        description: 'Conheça quem criou este universo.',
        color: 'from-purple-500 to-indigo-500',
        icon: '👨‍💻'
    },
    {
        path: '/gaio',
        target: 'http://localhost:3012',
        name: 'Gaio',
        description: 'Colaboração em tempo real e whiteboard.',
        color: 'from-blue-400 to-cyan-400',
        icon: '🖌️'
    },
    {
        path: '/semTempoIrmao',
        target: 'http://localhost:3017',
        name: 'Sem Tempo, Irmão',
        description: 'Um jogo de agilidade e caos.',
        color: 'from-red-500 to-orange-500',
        icon: '⏳'
    },
    {
        path: '/inkspiracy',
        target: 'http://localhost:3014',
        name: 'Inkspiracy',
        description: 'Desenhe, adivinhe e divirta-se.',
        color: 'from-pink-500 to-rose-500',
        icon: '🎨'
    },
    {
        path: '/rabisco',
        target: 'http://localhost:3016',
        name: 'Rabisco',
        description: 'Solte a criatividade no papel digital.',
        color: 'from-yellow-400 to-orange-400',
        icon: '✏️'
    },
    {
        path: '/knowme',
        target: 'http://localhost:3015',
        name: 'KnowMe',
        description: 'Quanto você conhece seus amigos?',
        color: 'from-green-400 to-emerald-500',
        icon: '🤔'
    },
    {
        path: '/iconografia',
        target: 'http://localhost:3013',
        name: 'Iconografia',
        description: 'Exploração visual e ícones.',
        color: 'from-teal-400 to-blue-500',
        icon: '💠'
    }
];

// Health check
app.get('/health', (req, res) => res.send('Gateway OK'));

// Setup proxies
apps.forEach(appConfig => {
    app.use(appConfig.path, createProxyMiddleware({
        target: appConfig.target,
        changeOrigin: true,
        ws: true,
        logLevel: 'silent' // Reduce noise
    }));
});

// Root route - Beautiful Landing Page
app.get('/', (req, res) => {
    const cardsHtml = apps.map(app => `
        <a href="${app.path}/" class="group relative overflow-hidden rounded-2xl bg-gray-800 p-1 transition-all hover:scale-105 hover:shadow-2xl hover:shadow-${app.color.split('-')[1]}-500/20">
            <div class="absolute inset-0 bg-gradient-to-br ${app.color} opacity-0 transition-opacity group-hover:opacity-10"></div>
            <div class="relative flex h-full flex-col justify-between rounded-xl bg-gray-900 p-6">
                <div class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-800 text-2xl shadow-inner group-hover:scale-110 transition-transform duration-300">
                    ${app.icon}
                </div>
                <div>
                    <h2 class="mb-2 text-xl font-bold text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r ${app.color} transition-all">
                        ${app.name}
                    </h2>
                    <p class="text-sm text-gray-400 group-hover:text-gray-300">
                        ${app.description}
                    </p>
                </div>
                <div class="mt-4 flex items-center text-xs font-semibold uppercase tracking-wider text-gray-500 group-hover:text-white transition-colors">
                    Acessar App <span class="ml-2 transition-transform group-hover:translate-x-1">→</span>
                </div>
            </div>
        </a>
    `).join('');

    const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Lanhouse Gateway</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Space Grotesk', sans-serif; }
        .bg-grid {
            background-size: 40px 40px;
            background-image: linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
                              linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
        }
    </style>
</head>
<body class="min-h-screen bg-gray-950 text-gray-100 selection:bg-indigo-500 selection:text-white">
    
    <div class="fixed inset-0 bg-grid z-0 pointer-events-none"></div>
    <div class="fixed inset-0 bg-gradient-to-b from-transparent via-gray-950/50 to-gray-950 z-0 pointer-events-none"></div>

    <div class="relative z-10 container mx-auto px-4 py-12 md:py-20">
        <header class="mb-16 text-center">
            <div class="inline-flex items-center justify-center rounded-full bg-indigo-500/10 px-4 py-1.5 mb-6 border border-indigo-500/20 backdrop-blur-sm">
                <span class="relative flex h-2 w-2 mr-2">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                </span>
                <span class="text-xs font-bold uppercase tracking-widest text-indigo-300">Gateway Ativo</span>
            </div>
            <h1 class="text-5xl md:text-7xl font-black tracking-tight text-white mb-6">
                Lanhouse <span class="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Hub</span>
            </h1>
            <p class="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                Seu portal de acesso central para todas as aplicações e experiências do ecossistema.
            </p>
        </header>

        <main class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
            ${cardsHtml}
        </main>

        <footer class="mt-20 text-center text-gray-600 text-sm">
            <p>Lanhouse Project &copy; ${new Date().getFullYear()} &bull; Rodando em localhost:${PORT}</p>
        </footer>
    </div>
</body>
</html>
    `;
    res.send(html);
});

app.listen(PORT, () => {
    console.log(`Gateway running on http://localhost:${PORT}`);
});
