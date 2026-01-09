export const TIERS = {
    FREE: {
        id: 'free',
        name: 'Starter',
        price: 0,
        maxBoards: 3,
        storage: 50 * 1024 * 1024, // 50MB
        maxFileSize: 1 * 1024 * 1024, // 1MB
        exportFormats: ['png_low'],
        historyDays: 0, // Current session only
        editors: 3
    },
    PRO: {
        id: 'pro',
        name: 'Pro',
        price: 2990, // in cents
        priceId: 'price_pro_id_placeholder', // Replace with actual Stripe Price ID
        maxBoards: Infinity,
        storage: 2 * 1024 * 1024 * 1024, // 2GB
        maxFileSize: 10 * 1024 * 1024, // 10MB
        exportFormats: ['png', 'pdf', 'svg'],
        historyDays: 30,
        editors: Infinity
    },
    TEAM: {
        id: 'team',
        name: 'Team',
        price: 5990, // in cents
        priceId: 'price_team_id_placeholder',
        maxBoards: Infinity,
        storage: 10 * 1024 * 1024 * 1024, // 10GB
        maxFileSize: 25 * 1024 * 1024, // 25MB
        exportFormats: ['png', 'pdf', 'svg', 'json'],
        historyDays: Infinity,
        editors: Infinity
    }
};

export const getTier = (tierId) => {
    return Object.values(TIERS).find(t => t.id === tierId) || TIERS.FREE;
};

