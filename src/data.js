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
  // Drinks
  { id: 1, name: "Coffee", price: 1.5, ean: "4006381333931", category: "drinks", image: "/images/paulaner_spezi.png" },
  { id: 2, name: "Tea", price: 1.0, ean: "978020137962", category: "drinks", image: "/images/oetea_hell.png" },
  { id: 3, name: "Club Mate", price: 2.0, ean: "4012345678901", category: "drinks", image: "/images/club_mate.png" },
  { id: 4, name: "Premium Cola", price: 2.0, ean: "4012345678902", category: "drinks", image: "/images/premium_cola.png" },
  { id: 5, name: "Braumeister Limo", price: 1.5, ean: "4012345678903", category: "drinks", image: "/images/braumeister_limo.png" },
  { id: 6, name: "Flora Power Mate", price: 2.2, ean: "4012345678904", category: "drinks", image: "/images/flora_power_mate.png" },
  { id: 7, name: "Glorietta ACE", price: 1.8, ean: "4012345678905", category: "drinks", image: "/images/glorietta-ace.png" },
  { id: 8, name: "Glorietta Apfelkirsch", price: 1.8, ean: "4012345678906", category: "drinks", image: "/images/glorietta-apfelkirsch.png" },
  { id: 9, name: "Glorietta Colamix", price: 1.8, ean: "4012345678907", category: "drinks", image: "/images/glorietta-colamix.png" },
  { id: 10, name: "Glorietta Iso", price: 1.8, ean: "4012345678908", category: "drinks", image: "/images/glorietta-iso.png" },
  { id: 11, name: "Glorietta Zitrone", price: 1.8, ean: "4012345678909", category: "drinks", image: "/images/glorietta-zitrone.png" },
  { id: 12, name: "Kurpfalz Colamix", price: 1.7, ean: "4012345678910", category: "drinks", image: "/images/kurpfalz-colamix.png" },
  { id: 13, name: "Odenwald Wasser", price: 1.0, ean: "4012345678911", category: "drinks", image: "/images/Odenwald_wasser.png" },
  { id: 14, name: "Oettinger Malz", price: 1.2, ean: "4012345678912", category: "drinks", image: "/images/oettinger_malz.png" },
  { id: 15, name: "OeTea Dunkel", price: 1.3, ean: "4012345678913", category: "drinks", image: "/images/oetea_dunkel.png" },
  { id: 16, name: "Pfalzstoff", price: 1.5, ean: "4012345678914", category: "drinks", image: "/images/pfalzstoff.png" },
  { id: 17, name: "Saft", price: 1.0, ean: "4012345678915", category: "drinks", image: "/images/saft.png" },
  { id: 18, name: "Stenger Apfelschorle", price: 1.4, ean: "4012345678916", category: "drinks", image: "/images/stenger_apfelschorle.png" },

  // Snacks
  { id: 101, name: "Chips", price: 2.5, ean: "5012345678900", category: "snacks", image: "" },
  { id: 102, name: "Chocolate Bar", price: 1.2, ean: "5012345678901", category: "snacks", image: "" },
  { id: 103, name: "Granola Bar", price: 1.5, ean: "5012345678902", category: "snacks", image: "" },
  { id: 104, name: "Pretzels", price: 1.0, ean: "5012345678903", category: "snacks", image: "" },
  { id: 105, name: "Cookies", price: 1.8, ean: "5012345678904", category: "snacks", image: "" },
  { id: 106, name: "Candy", price: 1.0, ean: "5012345678905", category: "snacks", image: "" }
];
