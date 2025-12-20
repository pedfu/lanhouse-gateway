const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();
const axios = require('axios');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const socketHandler = require('./socket/socketHandler');
const semTempoSocket = require('../semTempoIrmao/server/socket');

const app = express();
app.use(cors());

// Use JSON parser for all routes except webhook
app.use((req, res, next) => {
  if (req.originalUrl === '/webhook') {
    next();
  } else {
    express.json()(req, res, next);
  }
});

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "*", 
    methods: ["GET", "POST"]
  }
});

// -- MOCK DATABASE --
const users = {}; 

// -- TIERS CONFIG --
const TIERS = {
    FREE: 'free',
    PRO: 'pro',
    TEAM: 'team'
};

// -- ROUTES --
app.get('/api/user/:userId/status', (req, res) => {
    const { userId } = req.params;
    const tier = users[userId] || TIERS.FREE;
    res.json({ tier });
});

app.post('/api/create-checkout-session', async (req, res) => {
    const { priceId, userId, successUrl, cancelUrl } = req.body;
    
    if (!process.env.STRIPE_SECRET_KEY) {
        return res.status(500).json({ error: "Stripe Key missing. Use /api/mock-upgrade for testing." });
    }

    try {
        const session = await stripe.checkout.sessions.create({
            mode: 'subscription',
            payment_method_types: ['card'],
            line_items: [{ price: priceId, quantity: 1 }],
            client_reference_id: userId,
            success_url: successUrl,
            cancel_url: cancelUrl,
        });
        res.json({ url: session.url });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// ==========================================
// CORREÇÃO DA IA (Google Gemini)
// ==========================================
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
// Forçamos o modelo flash-latest pois ele suporta melhor JSON Schema
const GEMINI_MODEL = 'gemini-2.0-flash-lite'; 
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

// Prompt focado apenas na lógica visual, sem JSON
const buildAIPrompt = (text) => `
ROLE: You are a strict Data Visualization Logic Engine.
GOAL: Create a mind map structure based on the input text.

LAYOUT RULES:
1. "elem0" (Title) at x:0, y:0.
2. Subsequent "notes" move DOWN (y + 150).
3. "comments" go to the RIGHT of their parent note (x + 250).
4. Use "arrows" to connect notes.

INPUT DATA:
"""
${text}
"""
`;

// Função Principal
async function tryExternalAI(text) {
    // Se não tiver chave, avisa no console e retorna erro (sem mock silencioso)
    if (!GEMINI_API_KEY) {
        console.error('[AI ERROR] GEMINI_API_KEY is missing in .env');
        throw new Error("Servidor sem chave de API configurada.");
    }

    // Schema Simplificado e Robusto
    const mindMapSchema = {
      type: "OBJECT",
      properties: {
        elements: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              id: { type: "STRING" },
              type: { type: "STRING", "enum": ["note", "comment", "arrow"] },
              x: { type: "NUMBER" },
              y: { type: "NUMBER" },
              width: { type: "NUMBER" },
              height: { type: "NUMBER" },
              text: { type: "STRING" },
              fill: { type: "STRING" },
              fontSize: { type: "NUMBER" },
              // Campos opcionais
              start: { type: "OBJECT", properties: { id: {type: "STRING"}, edge: {type: "STRING"} } },
              end: { type: "OBJECT", properties: { id: {type: "STRING"}, edge: {type: "STRING"} } },
              stroke: { type: "STRING" }
            },
            required: ["id", "type", "x", "y", "text"]
          }
        }
      }
    };

    try {
        console.log('[AI] Sending request to Gemini...');
        
        const response = await axios.post(
            `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
            {
                contents: [{ parts: [{ text: buildAIPrompt(text) }] }],
                generationConfig: {
                    response_mime_type: "application/json", // Snake case para REST API
                    response_schema: mindMapSchema,         // Snake case para REST API
                    temperature: 0.1
                }
            },
            { headers: { 'Content-Type': 'application/json' } }
        );

        // A resposta JÁ VEM em JSON puro graças ao schema, não precisa limpar markdown
        const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!rawText) throw new Error("API retornou vazio");
        
        const parsedData = JSON.parse(rawText);
        console.log(`[AI] Success! Generated ${parsedData.elements?.length} elements.`);
        
        return parsedData;

    } catch (error) {
        // LOG DETALHADO DO ERRO REAL
        console.error('====================================');
        console.error('[AI FATAL ERROR]');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Message:', error.message);
        }
        console.error('====================================');
        
        // Retornamos null para o endpoint decidir se manda erro ou mock
        return null; 
    }
}

// -- AI ENDPOINT --
app.post('/api/ai/organize', async (req, res) => {
    const { text } = req.body;

    if (!text) return res.status(400).json({ error: "No text provided" });

    const aiResult = await tryExternalAI(text);

    if (aiResult) {
        return res.json(aiResult);
    } else {
        // Agora retornamos erro 500 real para você ver no frontend que falhou
        // Se quiser voltar o Mock, descomente a linha abaixo e remova o status 500
        // return res.json(createMockMindMap(text)); 
        return res.status(500).json({ 
            error: "Failed to generate AI content. Check server console for logs." 
        });
    }
});

// Webhook
app.post('/webhook', express.raw({type: 'application/json'}), (request, response) => {
  const sig = request.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(request.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return response.status(400).send(`Webhook Error: ${err.message}`);
  }
  if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      users[session.client_reference_id] = TIERS.PRO;
  }
  response.send();
});

// Mock Upgrade
app.post('/api/mock-upgrade', (req, res) => {
    const { userId, tier } = req.body;
    users[userId] = tier;
    res.json({ success: true, tier });
});

// Mock Database Helper (mantido caso queira reativar manualmente)
function createMockMindMap(text) {
    // ... seu código antigo de mock, caso precise ...
    return { elements: [] }; 
}

socketHandler(io);
semTempoSocket(io);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});