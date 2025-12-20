const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();
const axios = require('axios');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const socketHandler = require('./socket/socketHandler');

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
// In a real app, use Firestore/Postgres
const users = {}; 

// -- TIERS CONFIG (Server Side) --
const TIERS = {
    FREE: 'free',
    PRO: 'pro',
    TEAM: 'team'
};

const PRICE_IDS = {
    'price_pro': 'pro',
    'price_team': 'team'
};

// -- ROUTES --

// Get User Status
app.get('/api/user/:userId/status', (req, res) => {
    const { userId } = req.params;
    const tier = users[userId] || TIERS.FREE;
    res.json({ tier });
});

// Create Stripe Checkout Session
app.post('/api/create-checkout-session', async (req, res) => {
    const { priceId, userId, successUrl, cancelUrl } = req.body;

    // Just for prototype: map 'pro' or 'team' strings to fake IDs if real ones aren't provided
    // In production, use real Stripe Price IDs (e.g., price_12345...)
    
    // For this demo, we'll simulate the link creation
    if (!process.env.STRIPE_SECRET_KEY) {
        return res.status(500).json({ error: "Stripe Key missing. Use /api/mock-upgrade for testing." });
    }

    try {
        const session = await stripe.checkout.sessions.create({
            mode: 'subscription',
            payment_method_types: ['card'],
            line_items: [
                {
                    price: priceId, // Real price ID from Stripe Dashboard
                    quantity: 1,
                },
            ],
            client_reference_id: userId,
            success_url: successUrl,
            cancel_url: cancelUrl,
        });

        res.json({ url: session.url });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// -- AI Helpers --
const OPENROUTER_API_KEY = process.env.OPEN_ROUTER_AI_KEY;
const OPENROUTER_SITE = process.env.OPEN_ROUTER_SITE_URL || 'http://localhost:5173';
const OPENROUTER_TITLE = process.env.OPEN_ROUTER_TITLE || 'Gaio Whiteboard';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

const buildAIPrompt = (text) => `
CRITICAL: PRESERVE ALL INFORMATION from the input text. NEVER omit or shorten any content.

Create a comprehensive mind map with ALL information from the text, using BOTH "note" and "comment" elements.

ELEMENT TYPES:
- "note": Main concepts, important information, and useful details that deserve prominent display (80% of content)
- "comment": ONLY for supplementary explanations, author perspectives, examples, or detailed clarifications that are less critical (20% of content)

PRESERVATION RULES:
1. Include EVERY piece of information from the input text
2. Put primary concepts and useful information in "note" elements
3. Put ONLY supplementary explanations, author perspectives, and examples in "comment" elements
4. If information is useful/valuable, put it in a "note" element - not a comment
5. Create logical connections between ALL related concepts

POSITIONING (FIXED COORDINATES):
- Element 0: x: -400, y: -200
- Element 1: x: -400, y: -20
- Element 2: x: -400, y: 160
- Element 3: x: -400, y: 340
- Element 4: x: -400, y: 520
- Element 5: x: -400, y: 700
- Comments: Place near related main elements (x: -200 to 200, y: related element ± 100)

ARROWS: Straight vertical lines at x: -300, ONLY connecting newly created elements (never point to comments)
- Arrow 0-1: points: [-300, -100, -300, -20]
- Arrow 1-2: points: [-300, 60, -300, 160]
- Arrow 2-3: points: [-300, 240, -300, 340]
- Arrow 3-4: points: [-300, 420, -300, 520]
- Arrow 4-5: points: [-300, 600, -300, 700]
- CRITICAL: Arrows must ONLY connect "note" elements, never point to "comment" elements

PASTEL COLORS (Soft, pleasant tones):
- #E8F5E9 (soft green)
- #F3E5F5 (soft purple)
- #E3F2FD (soft blue)
- #FFF3E0 (soft orange)
- #FCE4EC (soft pink)
- #E8EAF6 (soft indigo)
- #F1F8E9 (light green)
- #ECEFF1 (soft gray)

TEXT FORMATTING WITH HTML TAGS:
- Use <b> tags for bold text within the text content (not fontStyle property)
- Use <i> tags for italic text within the text content (not fontStyle property)
- Example: "This is <b>important</b> and this is <i>emphasized</i>"
- Do not use fontStyle property - use HTML tags instead

FONT SIZES:
- Main titles: fontSize: 18
- Technical terms: fontSize: 16
- Normal text: fontSize: 14

SIZE: width: 200, height: 100 for notes, smaller for comments

JSON ONLY:
{"elements": [
  {"id": "elem0", "type": "note", "x": -400, "y": -200, "width": 200, "height": 100, "text": "Main Title", "fill": "#E8F5E9", "fontSize": 18, "fontStyle": "bold"},
  {"id": "elem1", "type": "note", "x": -400, "y": -20, "width": 200, "height": 100, "text": "Subtopic 1", "fill": "#F3E5F5", "fontSize": 16, "fontStyle": "bold"},
  {"id": "comment0", "type": "comment", "x": -200, "y": -100, "width": 150, "height": 60, "text": "Additional detail", "fill": "#E3F2FD", "fontSize": 12, "fontStyle": "italic"},
  {"id": "arrow0", "type": "arrow", "points": [-300, -100, -300, -20], "stroke": "#666666", "start": {"id": "elem0", "edge": "bottom"}, "end": {"id": "elem1", "edge": "top"}}
]}

Input text: "${text}"
`;

// Try calling external OpenRouter; return mock data if it fails
async function tryExternalAI(text) {
    try {
        const prompt = buildAIPrompt(text);
        console.log('[AI] Sending prompt to OpenRouter');

        // Check if API key is configured
        if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY === 'your_openrouter_key') {
            console.log('[AI] API key not configured, using mock data');
            return createMockMindMap(text);
        }

        const resp = await axios.post(
            OPENROUTER_URL,
            {
                model: 'amazon/nova-2-lite-v1:free',
                messages: [{ role: 'user', content: prompt }]
            },
            {
                timeout: 15000,
                headers: {
                    'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
                    'HTTP-Referer': OPENROUTER_SITE,
                    'X-Title': OPENROUTER_TITLE,
                    'Content-Type': 'application/json'
                }
            }
        );
        // const payload = resp.data;
        // const content = payload?.choices?.[0]?.message?.content;
        // console.log('[AI] Raw content head:', content ? content.slice(0, 400) : 'empty');

        let content = "";
        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content;
          if (content) {
            content += content;
            process.stdout.write(content);
          }
          
          // Usage information comes in the final chunk
          if (chunk.usage) {
            console.log("\nReasoning tokens:", chunk.usage.reasoningTokens);
          }
        }

        console.log('[AI] Content:', content);







        if (!content) return createMockMindMap(text);

        // Extract JSON block if wrapped in markdown and strip comments
        const match = content.match(/```json\s*([\s\S]*?)```/i);
        let jsonText = match ? match[1] : content;
        // Remove JS-style // comments which break JSON
        jsonText = jsonText
            .split('\n')
            .filter(line => !line.trim().startsWith('//'))
            .join('\n')
            .trim();

        console.log('[AI] jsonText head:', jsonText.slice(0, 400));
        try {
            const parsed = JSON.parse(jsonText);
            if (parsed && parsed.elements) {
                console.log('[AI] Parsed JSON successfully');
                return parsed;
            }
        } catch (parseErr) {
            console.error('[AI] JSON parse failed:', parseErr.message);
            console.error('[AI] jsonText sample:', jsonText.slice(0, 400));
        }
    } catch (err) {
        console.error('External AI failed:', err.message);
    }
    return createMockMindMap(text);
}

// Create mock mind map when API is not available
function createMockMindMap(text) {
    console.log('[AI] Creating mock mind map for:', text);

    const colors = ['#FFE4B5', '#E6E6FA', '#F0FFF0', '#FFFACD', '#F5DEB3', '#FFD700', '#FF6347', '#98FB98'];
    const words = text.split(' ').filter(word => word.length > 3);

    // Create central concept at top-left corner for better organization
    const elements = [{
        id: 'center',
        type: 'note',
        x: -400,
        y: -200,
        width: 200,
        height: 120,
        text: words.slice(0, 3).join(' ') || 'Main Topic',
        fill: '#FFD700',
        stroke: '#FFA500',
        strokeWidth: 3
    }];

    // Create elements in a clean vertical layout on the left side
    const numBranches = Math.min(words.length - 3, 6);
    const usedWords = words.slice(3, 3 + numBranches);

    // Position elements vertically with proper spacing
    for (let i = 0; i < numBranches; i++) {
        const word = usedWords[i] || `Concept ${i + 1}`;
        const yOffset = (i + 1) * 150; // 150px spacing between elements

        elements.push({
            id: `branch${i}`,
            type: 'note',
            x: -400,
            y: -200 + yOffset,
            width: 180,
            height: 100,
            text: word,
            fill: colors[i % colors.length],
            stroke: '#666666',
            strokeWidth: 2
        });

        // Add arrow connecting vertically from center to each branch
        elements.push({
            id: `arrow${i}`,
            type: 'arrow',
            points: [-300, -140, -300, -200 + yOffset + 50],
            stroke: colors[i % colors.length],
            strokeWidth: 3,
            fill: colors[i % colors.length],
            start: { id: 'center', edge: 'bottom' },
            end: { id: `branch${i}`, edge: 'top' }
        });
    }

    return { elements };
}

// -- AI ENDPOINT --
app.post('/api/ai/organize', async (req, res) => {
    const { text } = req.body;

    const aiResult = await tryExternalAI(text);
    if (aiResult && aiResult.elements) {
        return res.json(aiResult);
    }

    return res.status(500).json({ error: 'AI generation failed' });
});

// Webhook to handle successful payments
app.post('/webhook', express.raw({type: 'application/json'}), (request, response) => {
  const sig = request.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(request.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return response.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      const userId = session.client_reference_id;
      // Find tier based on price (simplified logic)
      // In reality, look up line_items or subscription details
      users[userId] = TIERS.PRO; // Defaulting to PRO for simplicity of this snippet
      console.log(`User ${userId} upgraded!`);
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  response.send();
});

// -- DEBUG: Mock Upgrade Endpoint --
app.post('/api/mock-upgrade', (req, res) => {
    const { userId, tier } = req.body;
    if (Object.values(TIERS).includes(tier)) {
        users[userId] = tier;
        res.json({ success: true, tier });
    } else {
        res.status(400).json({ error: "Invalid tier" });
    }
});


// Initialize Socket Handler
socketHandler(io);

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
