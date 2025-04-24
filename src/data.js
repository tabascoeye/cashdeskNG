export const CREDIT_LIMITS = { min: -50, max: 150 };

// User model: { id, username, credit, lastActivity, avatarUrl, topUpSound, removeSound }
export const initialUsers = [
  { id: 1, username: "alice", credit: 20, lastActivity: Date.now() - 100000, avatarUrl: "https://api.dicebear.com/7.x/bottts/png?seed=Alice", topUpSound: "/audio/top-up/139-item-catch.mp3", removeSound: "/audio/remove/and-its-gone.mp3" },
  { id: 2, username: "bob", credit: -10, lastActivity: Date.now() - 200000, avatarUrl: "https://api.dicebear.com/7.x/bottts/png?seed=Bob", topUpSound: "/audio/top-up/139-item-catch.mp3", removeSound: "/audio/remove/and-its-gone.mp3" },
  { id: 3, username: "carol", credit: 45, lastActivity: Date.now() - 300000, avatarUrl: "https://api.dicebear.com/7.x/bottts/png?seed=Carol", topUpSound: "/audio/top-up/139-item-catch.mp3", removeSound: "/audio/remove/and-its-gone.mp3" },
];

export const initialProducts = [
  { id: 1, name: "Coffee", price: 1.5, ean: "4006381333931" },
  { id: 2, name: "Tea", price: 1.0, ean: "978020137962" },
  { id: 3, name: "Snack", price: 2.0, ean: "5012345678900" },
  { id: 4, name: "Soda", price: 1.2, ean: "2001234567891" },
];
