export const CREDIT_LIMITS = { min: -50, max: 150 };

// User model: { id, username, credit, lastActivity, avatarUrl, topUpSound, removeSound }
export const initialUsers = [
  // 50 demo users, about 8 with avatars
  ...Array.from({ length: 50 }, (_, i) => {
    const names = [
      "alice", "bob", "carol", "dave", "eve", "frank", "grace", "heidi", "ivan", "judy", "karl", "louis", "mallory", "nancy", "olivia", "peggy", "quentin", "ruth", "sybil", "trent", "ursula", "victor", "wendy", "xander", "yvonne", "zach", "alex", "brian", "cathy", "dan", "emily", "felix", "gina", "harry", "isabel", "jack", "katie", "leo", "mia", "nick", "olga", "paul", "quincy", "rose", "sam", "tina", "uma", "vince", "will", "zoe"
    ];
    const username = names[i % names.length] + (i < names.length ? '' : String(Math.floor(i / names.length) + 1));
    // 15% get avatars
    const hasAvatar = i < 8;
    const avatarUrl = hasAvatar ? `https://api.dicebear.com/7.x/bottts/png?seed=${encodeURIComponent(username)}` : "";
    // Random credit between -50 and 150
    const credit = Math.floor(Math.random() * 201) - 50;
    // Random lastActivity within last 30 days
    const lastActivity = Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000);
    return {
      id: i + 1,
      username,
      credit,
      lastActivity,
      avatarUrl,
      topUpSound: "/audio/top-up/139-item-catch.mp3",
      removeSound: "/audio/remove/and-its-gone.mp3"
    };
  })
];

export const initialProducts = [
  { id: 1, name: "Coffee", price: 1.5, ean: "4006381333931" },
  { id: 2, name: "Tea", price: 1.0, ean: "978020137962" },
  { id: 3, name: "Snack", price: 2.0, ean: "5012345678900" },
  { id: 4, name: "Soda", price: 1.2, ean: "2001234567891" },
];
