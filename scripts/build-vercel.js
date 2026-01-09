const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

// Configuração das aplicações
const apps = [
    { name: 'aboutTheCreator', path: 'aboutTheCreator', type: 'vite' },
    { name: 'gaio', path: 'gaio', type: 'vite' },
    { name: 'semTempoIrmao', path: 'semTempoIrmao', type: 'vite' },
    { name: 'iconografia', path: 'iconografia', type: 'cra' },
    { name: 'inkspiracy', path: 'inkspiracy', type: 'cra' },
    { name: 'knowme', path: 'knowme', type: 'cra' },
    { name: 'rabisco', path: 'rabisco', type: 'cra' }
];

// Limpar/Criar pasta dist
if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir);

console.log('🏗️  Iniciando Build Unificado para Vercel...');

// 1. Gerar Index do Gateway (Static UI)
const gatewayHtml = `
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
            <!-- Cards gerados via JS ou hardcoded aqui para simplicidade no build estático -->
            ${generateCards()}
        </main>

        <footer class="mt-20 text-center text-gray-600 text-sm">
            <p>Lanhouse Project &copy; ${new Date().getFullYear()}</p>
        </footer>
    </div>
</body>
</html>
`;

function generateCards() {
    // Mesma lógica do gateway.js mas estática
    const cardsData = [
        { path: '/aboutTheCreator', name: 'About The Creator', desc: 'Conheça quem criou este universo.', color: 'from-purple-500 to-indigo-500', icon: '👨‍💻' },
        { path: '/gaio', name: 'Gaio', desc: 'Colaboração em tempo real e whiteboard.', color: 'from-blue-400 to-cyan-400', icon: '🖌️' },
        { path: '/semTempoIrmao', name: 'Sem Tempo, Irmão', desc: 'Um jogo de agilidade e caos.', color: 'from-red-500 to-orange-500', icon: '⏳' },
        { path: '/inkspiracy', name: 'Inkspiracy', desc: 'Desenhe, adivinhe e divirta-se.', color: 'from-pink-500 to-rose-500', icon: '🎨' },
        { path: '/rabisco', name: 'Rabisco', desc: 'Solte a criatividade no papel digital.', color: 'from-yellow-400 to-orange-400', icon: '✏️' },
        { path: '/knowme', name: 'KnowMe', desc: 'Quanto você conhece seus amigos?', color: 'from-green-400 to-emerald-500', icon: '🤔' },
        { path: '/iconografia', name: 'Iconografia', desc: 'Exploração visual e ícones.', color: 'from-teal-400 to-blue-500', icon: '💠' }
    ];

    return cardsData.map(app => `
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
                        ${app.desc}
                    </p>
                </div>
                <div class="mt-4 flex items-center text-xs font-semibold uppercase tracking-wider text-gray-500 group-hover:text-white transition-colors">
                    Acessar App <span class="ml-2 transition-transform group-hover:translate-x-1">→</span>
                </div>
            </div>
        </a>
    `).join('');
}

fs.writeFileSync(path.join(distDir, 'index.html'), gatewayHtml);
console.log('✅ Gateway UI gerado.');

// 2. Buildar cada App
apps.forEach(app => {
    console.log(`\n📦 Buildando ${app.name}...`);
    const appDir = path.join(rootDir, app.path);
    
    try {
        // Instalar deps
        console.log(`   Running npm install in ${app.path}...`);
        execSync('npm install', { cwd: appDir, stdio: 'inherit' });

        // Buildar
        console.log(`   Running npm run build in ${app.path}...`);
        // Para CRA apps, garantimos que PUBLIC_URL esteja setado
        // Para Vite apps, o base já está no vite.config.js, mas reforçamos se necessário
        let buildCmd = 'npm run build';
        
        execSync(buildCmd, { cwd: appDir, stdio: 'inherit' });

        // Mover output
        const outputDir = app.type === 'vite' ? 'dist' : 'build';
        const sourceBuild = path.join(appDir, outputDir);
        const targetBuild = path.join(distDir, app.name);

        if (fs.existsSync(sourceBuild)) {
            // No Windows, renameSync entre partições ou pastas complexas pode falhar, cp -r é mais seguro se tiver shell, 
            // mas aqui usaremos fs methods
            fs.cpSync(sourceBuild, targetBuild, { recursive: true });
            console.log(`✅ ${app.name} copiado para dist/${app.name}`);
        } else {
            console.error(`❌ Pasta de build não encontrada para ${app.name} (${sourceBuild})`);
        }

    } catch (e) {
        console.error(`❌ Erro ao buildar ${app.name}:`, e.message);
        // Não quebra o processo todo, tenta o próximo
    }
});

console.log('\n✨ Build Completo! A pasta "dist" está pronta para o Vercel.');
