# Collaborative Whiteboard Application - Technical Specification

## 1. Project Overview
A real-time collaborative whiteboard application similar to Miro/Figma.
**Tech Stack:**
- **Frontend:** React (Vite), TailwindCSS, React-Konva
- **Backend:** Node.js (Express), Socket.io
- **Database:** Firebase (Firestore for metadata, Storage for images)
- **Deployment:** Render (Backend), Vercel (Frontend)

## 2. Project Structure

```ascii
gaio/
├── client/                     # Frontend Application (Vite + React)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Canvas/         # Canvas related components
│   │   │   │   ├── Whiteboard.jsx
│   │   │   │   ├── Toolbar.jsx
│   │   │   │   ├── StickyNote.jsx
│   │   │   │   └── Cursors.jsx
│   │   │   └── UI/             # Common UI elements
│   │   ├── hooks/
│   │   │   ├── useSocket.js    # WebSocket logic
│   │   │   ├── useWhiteboard.js # State management for canvas
│   │   │   └── useHistory.js   # Undo/Redo logic
│   │   ├── services/
│   │   │   └── firebase.js     # Firebase configuration
│   │   ├── utils/              # Helper functions (geometry, debounce)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                     # Backend Application (Node.js)
│   ├── controllers/
│   │   └── roomController.js   # HTTP endpoints logic (if any)
│   ├── socket/
│   │   └── socketHandler.js    # Core Socket.io event handlers
│   ├── utils/
│   │   └── db.js               # Firestore Admin SDK setup
│   ├── index.js                # Server entry point
│   └── package.json
│
└── SPECIFICATION.md            # This file
```

## 3. Data Structure

### 3.1. Whiteboard Element Schema (JSON)
Each element on the canvas is represented by a JSON object.

```json
{
  "id": "uuid-v4",
  "type": "rect" | "circle" | "text" | "path" | "image" | "note",
  "x": 100,
  "y": 100,
  "rotation": 0,
  "scaleX": 1,
  "scaleY": 1,
  "attrs": {
    "fill": "#ff0000",
    "stroke": "#000000",
    "strokeWidth": 2,
    "text": "Hello World",      // For type: text/note
    "fontSize": 16,             // For type: text/note
    "points": [0,0, 10,10, ...], // For type: path (pencil)
    "src": "https://..."        // For type: image
  },
  "metadata": {
    "createdBy": "user_id",
    "createdAt": 1670000000000,
    "locked": false
  }
}
```

### 3.2. Firestore Structure
To optimize for cost (minimize writes) and performance (fast load), we use a "Document per Room" strategy for metadata and active state, potentially offloading heavy history or large assets.

**Collection:** `rooms`
**Document:** `{roomId}`

```json
{
  "roomId": "unique-room-id",
  "createdAt": 1670000000000,
  "elements": {
    "element-uuid-1": { ...ElementJSON... },
    "element-uuid-2": { ...ElementJSON... }
  },
  "users": {
    "user-id-1": { "name": "Alice", "color": "#FF5733" }
  },
  "lastUpdated": 1670000000000
}
```

**Strategy:**
1.  **Real-time:** All changes happen via Socket.io broadcast.
2.  **Persistence:** The server debounces writes. It waits for a period of inactivity (e.g., 5 seconds after last change) before dumping the current state of `elements` to Firestore.
3.  **Client Init:** On join, client fetches full document from Firestore (or requests current state from Server if room is hot in memory).

## 4. Deployment Guide

### 4.1. Backend (Render)
Create a `render.yaml` in the root (or configure manually).

**Build Command:** `cd server && npm install`
**Start Command:** `cd server && node index.js`
**Environment Variables:**
- `FIREBASE_SERVICE_ACCOUNT`: JSON string of service account.
- `CORS_ORIGIN`: URL of frontend.

### 4.2. Frontend (Vercel)
Connect the repo to Vercel.

**Root Directory:** `gaio/client`
**Build Command:** `npm run build`
**Output Directory:** `dist`
**Environment Variables:**
- `VITE_API_URL`: URL of the Render backend.
- `VITE_FIREBASE_CONFIG`: Firebase client config.

---

## 5. Implementation Plan (Core Logic)

See `server/socket/socketHandler.js` and `client/src/components/Whiteboard.jsx` for code.

