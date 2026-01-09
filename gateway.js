const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = 3000;

// Configuration for frontends
const frontends = {
    '/aboutTheCreator': 'http://localhost:3011',
    '/gaio': 'http://localhost:3012',
    '/iconografia': 'http://localhost:3013',
    '/inkspiracy': 'http://localhost:3014',
    '/knowme': 'http://localhost:3015',
    '/rabisco': 'http://localhost:3016',
    '/semTempoIrmao': 'http://localhost:3017',
};

// Health check
app.get('/health', (req, res) => res.send('Gateway OK'));

// Setup proxies
Object.entries(frontends).forEach(([path, target]) => {
    app.use(path, createProxyMiddleware({
        target,
        changeOrigin: true,
        ws: true,
        logLevel: 'debug'
    }));
});

// Root route - list available apps
app.get('/', (req, res) => {
    const links = Object.keys(frontends).map(path => `<li><a href="${path}/">${path}</a></li>`).join('');
    res.send(`
        <h1>Lanhouse Gateway</h1>
        <ul>${links}</ul>
    `);
});

app.listen(PORT, () => {
    console.log(`Gateway running on http://localhost:${PORT}`);
});
