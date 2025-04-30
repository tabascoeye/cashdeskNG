export const CREDIT_LIMITS = { min: -50, max: 150 };

// User model: { id, username, credit, lastActivity, avatarUrl, topUpSound, removeSound }
export const initialUsers = [
  // 50 demo users, about 8 with avatars
  ...Array.from({ length: 50 }, (_, i) => {
    const names = [
      "alice", "bob", "carol", "dave", "eve", "frank", "grace", "heidi", "ivan", "judy", "karl", "louis", "mallory", "nancy", "olivia", "peggy", "quentin", "ruth", "sybil", "trent", "ursula", "victor", "wendy", "xander", "yvonne", "zach", "alex", "brian", "cathy", "dan", "emily", "felix", "gina", "harry", "isabel", "jack", "katie", "leo", "mia", "nick", "olga", "paul", "quincy", "rose", "sam", "tina", "uma", "vince", "will", "zoe"
    ];
    const username = names[i % names.length] + (i < names.length ? '' : String(Math.floor(i / names.length) + 1));
    const avatarUrl = `https://api.dicebear.com/7.x/bottts/png?seed=${encodeURIComponent(username)}`
    // Random credit between -50 and 150
    const credit = Math.floor(Math.random() * 201) - 50;
    // Random lastActivity within last 365 days
    const lastActivity = Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000);
    return {
      id: i + 1,
      username,
      credit,
      lastActivity,
      avatarUrl,
      topUpSound: "/audio/top-up/ka-ching.mp3",
      removeSound: "/audio/remove/ka-ching.mp3"
    };
  })
];


export const initialProducts = [
  {"id":1,"name":"Club Mate","price":1.5,"category":"drinks","ean":["4029764001807","4029764001401"],"image":"/images/club_mate.png"},
  {"id":2,"name":"Premium Cola","price":1.5,"category":"drinks","ean":[],"image":"/images/premium_cola.png"},
  {"id":3,"name":"Braumeisters Limonade","price":1,"category":"drinks","ean":["4054500114862","4054500114855","4054500114800","4054500114817"],"image":"/images/braumeister_limo.png"},
  {"id":4,"name":"Florapower Mate (0,5L)","price":2,"category":"drinks","ean":["4260031874056"],"image":""},
  {"id":5,"name":"Libella","price":1,"category":"drinks","ean":["4010976381122","4010976381115","4010976381214","4010976382310","4010976381672","4010976381863"],"image":""},
  {"id":6,"name":"Mate Mate","price":2,"category":"drinks","ean":["4260310553382"],"image":""},
  {"id":7,"name":"Soli Mate","price":2,"category":"drinks","ean":["4313042734724"],"image":""},
  {"id":8,"name":"Brausestäbchen","price":0.5,"category":"snacks","ean":["4004806001151"],"image":""},
  {"id":9,"name":"2xMilly Lilly","price":0.5,"category":"snacks","ean":["4000382169988"],"image":""},
  {"id":10,"name":"5xMilka Naps","price":0.5,"category":"snacks","ean":["7622300313999"],"image":""},
  {"id":11,"name":"Balisto","price":1,"category":"snacks","ean":["5000159418546","5000159418539","5000159418577"],"image":""},
  {"id":12,"name":"Bounty","price":1,"category":"snacks","ean":["40111216"],"image":""},
  {"id":13,"name":"Caramac","price":0.5,"category":"snacks","ean":["5000189976719"],"image":""},
  {"id":14,"name":"Chips","price":0.5,"category":"snacks","ean":["4018077700101","4003586000408"],"image":""},
  {"id":15,"name":"Corny","price":0.5,"category":"snacks","ean":["4011800521226","401180056222","401180052322","4011800522223","4011800562823","4011800524227","4011800526627","4011800523220"],"image":""},
  {"id":16,"name":"Corny Big","price":1,"category":"snacks","ean":["4011800524012","4011800571511","4011800520090","4011800577414"],"image":""},
  {"id":17,"name":"Crazy Dips","price":0.5,"category":"snacks","ean":["8410031953909"],"image":""},
  {"id":18,"name":"Curly Wurly","price":0.5,"category":"snacks","ean":["5000312003282","7622201405762"],"image":""},
  {"id":19,"name":"Dumle Snack","price":1,"category":"snacks","ean":["6411401017575"],"image":""},
  {"id":20,"name":"Duplo","price":0.5,"category":"snacks","ean":["4008400305424","40084015","42276630"],"image":""},
  {"id":21,"name":"Erdnussflips","price":1,"category":"snacks","ean":["4018077799303"],"image":""},
  {"id":22,"name":"Erdnüsse","price":1.5,"category":"snacks","ean":["4004980501102"],"image":""},
  {"id":23,"name":"Fruchtbrei","price":1.5,"category":"snacks","ean":["4018852022824"],"image":""},
  {"id":24,"name":"Hanuta","price":1,"category":"snacks","ean":["8000500273555"],"image":""},
  {"id":25,"name":"Huober Sticks","price":0.5,"category":"snacks","ean":["4000381004013"],"image":""},
  {"id":26,"name":"Katjes","price":1,"category":"snacks","ean":["4037400432342","4037400433042","4037400161037","4037400001036","4037400125039","4037400344737"],"image":""},
  {"id":27,"name":"Keks","price":0.5,"category":"snacks","ean":["4017100955914","4017100957857","4017100485138","4017100095597","4017100036682"],"image":""},
  {"id":28,"name":"Kinder Bueno","price":1.5,"category":"snacks","ean":["4008400935225","8000500214114","80761761"],"image":""},
  {"id":29,"name":"Kinder Country","price":0.5,"category":"snacks","ean":["40084176"],"image":""},
  {"id":30,"name":"Kinder Happy Hippo","price":0.5,"category":"snacks","ean":["4008400440125"],"image":""},
  {"id":31,"name":"Kinder Riegel","price":0.5,"category":"snacks","ean":["40084077"],"image":""},
  {"id":32,"name":"KitKat Chunky","price":1,"category":"snacks","ean":["3800020432266","3800020403631","3800020418949","3800020432259","7613037251678"],"image":""},
  {"id":33,"name":"Kitkat","price":1,"category":"snacks","ean":["40345116","7613035511019"],"image":""},
  {"id":34,"name":"Knoppers","price":0.5,"category":"snacks","ean":["40358802","40144382"],"image":""},
  {"id":35,"name":"Kinder Riegel Dark","price":0.5,"category":"snacks","ean":["8000500301852"],"image":""},
  {"id":36,"name":"Lion","price":1,"category":"snacks","ean":["7613034996039","42370222","7613034601902"],"image":""},
  {"id":37,"name":"Lutscher","price":0.25,"category":"snacks","ean":[],"image":""},
  {"id":38,"name":"M&Ms","price":1,"category":"snacks","ean":["40111490","40111445","5000159304245","40111445"],"image":""},
  {"id":39,"name":"Maltesers","price":1,"category":"snacks","ean":["5000159020312"],"image":""},
  {"id":40,"name":"Manner","price":0.25,"category":"snacks","ean":["900331007458"],"image":""},
  {"id":41,"name":"Maoam","price":0.5,"category":"snacks","ean":["4001686519042"],"image":""},
  {"id":42,"name":"Milka Erdbeer/Oreo","price":1,"category":"snacks","ean":["7622210704740","7622210704733"],"image":""},
  {"id":43,"name":"Milkkyway Crispy Rolls","price":0.5,"category":"snacks","ean":["40111650"],"image":""},
  {"id":44,"name":"Milkyway","price":1,"category":"snacks","ean":["5000159508230"],"image":""},
  {"id":45,"name":"Mr. Tom","price":0.5,"category":"snacks","ean":["4021700800000"],"image":""},
  {"id":46,"name":"NicNacs","price":1,"category":"snacks","ean":["4018077798818","4018077764813","4018077798603"],"image":""},
  {"id":47,"name":"Nuss.ini","price":1,"category":"snacks","ean":["7622210696878"],"image":""},
  {"id":48,"name":"Nutella B-ready","price":1,"category":"snacks","ean":["8000500224281"],"image":""},
  {"id":49,"name":"Nuts","price":1,"category":"snacks","ean":["8593893719743"],"image":""},
  {"id":50,"name":"Oreo","price":2,"category":"snacks","ean":["7622300541491"],"image":""},
  {"id":51,"name":"Pick Up","price":1,"category":"snacks","ean":["4017100213045","4017100242014","4017100276712","4017100263101","4017100275739"],"image":""},
  {"id":52,"name":"Pocket Coffee","price":1.5,"category":"snacks","ean":["4008400141527"],"image":""},
  {"id":53,"name":"Pringels","price":1,"category":"snacks","ean":["5053990107308","5053990107292","505399010738","5053990107339","5053990107384","5053990161607"],"image":""},
  {"id":54,"name":"Ritter Sport Mini","price":0.25,"category":"snacks","ean":["42208570","42208532","42208587","42208556","42208617","42208563","42208624","42208549","42208525","42094074","42208631"],"image":""},
  {"id":55,"name":"Rolo","price":1,"category":"snacks","ean":["50251179"],"image":""},
  {"id":56,"name":"Salzbrezel","price":0.5,"category":"snacks","ean":["4000381003016"],"image":""},
  {"id":57,"name":"Schlümpfe","price":1,"category":"snacks","ean":["4001686332191"],"image":""},
  {"id":58,"name":"Schoko-Reis","price":1,"category":"snacks","ean":["4006814001406"],"image":""},
  {"id":59,"name":"Snickers","price":1,"category":"snacks","ean":["5000159461122","5900951311505"],"image":""},
  {"id":60,"name":"Studentenfutter","price":1.5,"category":"snacks","ean":["4004980560000"],"image":""},
  {"id":61,"name":"Twix","price":1,"category":"snacks","ean":["5000159527255","5000159459228","5900951313592"],"image":""},
  {"id":62,"name":"Bier","price":2,"category":"drinks","ean":["40545165","4054500115081","4054500118334","4054500111830","42229728","40545103"],"image":""},
  {"id":63,"name":"Paulaner Spezi","price":1,"category":"drinks","ean":["4066600603405"],"image":"/images/paulaner_spezi.png"},
  {"id":64,"name":"Glorietta Apfel-Kirsch","price":1,"category":"drinks","ean":["4014086011641"],"image":"/images/glorietta-apfelkirsch.png"},
  {"id":65,"name":"Oettinger OeTea Hell","price":1,"category":"drinks","ean":["4014086011818"],"image":"/images/oetea_hell.png"},
  {"id":66,"name":"Stenger Apfelsaft-Schorle","price":1,"category":"drinks","ean":["4003704002192"],"image":"/images/stenger_apfelschorle.png"},
  {"id":67,"name":"Oettinger OeTea Dunkel","price":1,"category":"drinks","ean":["4014086011801"],"image":"/images/oetea_dunkel.png"},
  {"id":68,"name":"Glorietta ACE","price":1,"category":"drinks","ean":["4014086011689"],"image":"/images/glorietta-ace.png"},
  {"id":69,"name":"Glorietta Orange","price":1,"category":"drinks","ean":["4014086011610"],"image":""},
  {"id":70,"name":"Glorietta ISO Sport","price":1,"category":"drinks","ean":["4014086011672"],"image":"/images/glorietta-iso.png"},
  {"id":71,"name":"Glorietta Limonade Zitrone","price":1,"category":"drinks","ean":["4014086011603"],"image":"/images/glorietta-zitrone.png"},
  {"id":72,"name":"MIOMIO Mate","price":1.5,"category":"drinks","ean":["4002846034504","4002846034559"],"image":""},
  {"id":73,"name":"Welde Naturradler","price":1,"category":"drinks","ean":["4043800017713","4043800000548"],"image":""},
  {"id":74,"name":"Stenger Cassis-Schorle","price":1,"category":"drinks","ean":["4003704002857"],"image":""},
  {"id":75,"name":"YUMYUM","price":1,"category":"snacks","ean":["8852018101031","8852018101055","8852018101024","8852018101062"],"image":""},
  {"id":76,"name":"Chio Chips","price":1,"category":"snacks","ean":["4001242000656"],"image":""},
  {"id":77,"name":"Ültje Erdnüsse","price":1,"category":"snacks","ean":["4004980501102","4004980501607"],"image":""},
  {"id":78,"name":"Haribo Goldbären","price":1,"category":"snacks","ean":["4001686332191"],"image":""},
  {"id":79,"name":"Haribo Schlümpfe","price":1,"category":"snacks","ean":["4001686301555"],"image":""},
  {"id":80,"name":"Wawi Schoko Reis","price":1,"category":"snacks","ean":["4006814001406"],"image":""},
  {"id":81,"name":"Prinzen Rolle","price":1,"category":"snacks","ean":["4001518003268"],"image":""},
  {"id":82,"name":"Twix Spekulatius","price":1,"category":"snacks","ean":["5000159512527"],"image":""},
  {"id":83,"name":"Ringli","price":1,"category":"snacks","ean":["4003586002570"],"image":""},
  {"id":84,"name":"Manner Neapolitaner","price":1,"category":"snacks","ean":["9000331697048"],"image":""},
  {"id":85,"name":"Oettinger Malzbier","price":1,"category":"drinks","ean":["4014086010392"],"image":"/images/oettinger_malz.png"},
  {"id":86,"name":"OdenwaldQuelle Wasser","price":0.5,"category":"drinks","ean":["4084700672114","4084700672015"],"image":"/images/Odenwald_wasser.png"},
  {"id":87,"name":"Glorietta ColaMix","price":1,"category":"drinks","ean":["4014086011634"],"image":"/images/glorietta-colamix.png"},
  {"id":88,"name":"Kurpfalz ColaMix","price":1,"category":"drinks","ean":["4043800016334"],"image":"/images/kurpfalz-colamix.png"},
  {"id":89,"name":"Tannenzäpfle","price":1.5,"category":"drinks","ean":["41051825"],"image":""},
  {"id":90,"name":"Leikeim ColaMix","price":1,"category":"drinks","ean":["4016762042543"],"image":""},
  {"id":91,"name":"Brumeister ColaMix","price":1,"category":"drinks","ean":["4054500114886"],"image":""},
  {"id":92,"name":"HubbaBubba Erdbeere","price":0.5,"category":"snacks","ean":["40099132"],"image":""},
  {"id":93,"name":"Teure Nerds","price":2.5,"category":"snacks","ean":["079200616007"],"image":""},
  {"id":94,"name":"Haribo Roulette Cola","price":0.5,"category":"snacks","ean":["4001686383025"],"image":""},
  {"id":95,"name":"Pülleken","price":1.5,"category":"drinks","ean":["4005249061702"],"image":""},
  {"id":96,"name":"Knoppers Kokos","price":1,"category":"snacks","ean":["40144474"],"image":""},
  {"id":97,"name":"Penny Wasser medium","price":0.5,"category":"drinks","ean":["4388860006865"],"image":""},
  {"id":98,"name":"Tag Wasser mit Kirsch","price":0.5,"category":"drinks","ean":["4306188416494"],"image":""},
  {"id":99,"name":"Tag Wasser mit Limette","price":0.5,"category":"drinks","ean":["4306188416326"],"image":""},
  {"id":100,"name":"Tag Wasser Medium","price":0.5,"category":"drinks","ean":["4306188416005"],"image":""},
  {"id":101,"name":"Tag Wasser Still","price":0.5,"category":"drinks","ean":["4306188416074"],"image":""},
  {"id":102,"name":"MATEMATE  Pfirsich","price":1.5,"category":"drinks","ean":["4260310558585"],"image":""},
  {"id":103,"name":"MATEMATE  Hanf","price":1.5,"category":"drinks","ean":["4260310558554"],"image":""},
  {"id":104,"name":"Skittles Sauer","price":1,"category":"snacks","ean":["5000159376792"],"image":""},
  {"id":105,"name":"Skittles orig","price":1,"category":"snacks","ean":["5000159376655"],"image":""},
  {"id":106,"name":"Chipsfrisch","price":1,"category":"snacks","ean":["4003586100474"],"image":""},
  {"id":107,"name":"2xMentos mini","price":0.5,"category":"snacks","ean":["8710800027528"],"image":""},
  {"id":108,"name":"Oettinger OeTea Wassermelone","price":1,"category":"drinks","ean":["4014086011825"],"image":""},
  {"id":109,"name":"Paulaner Spezi Zero","price":1,"category":"drinks","ean":["4066600204404"],"image":""},
  {"id":110,"name":"Karamalz","price":1,"category":"drinks","ean":["40518169","40518152"],"image":""},
  {"id":111,"name":"Capri Sonne","price":0.6,"category":"drinks","ean":["4000177020258","4000177605004","4000177816004","4000177170700","4000177996003"],"image":""},
  {"id":112,"name":"Haribo Roulette","price":1,"category":"snacks","ean":["4001686372234"],"image":""},
  {"id":113,"name":"Knoppers Black&White","price":0.5,"category":"snacks","ean":["40144559"],"image":""},
  {"id":114,"name":"Mentos fruit","price":1,"category":"snacks","ean":["87108026"],"image":""},
  {"id":115,"name":"Taccos","price":1,"category":"snacks","ean":["4001242002032"],"image":""},
  {"id":116,"name":"Haribo MEGA Roulette","price":1,"category":"snacks","ean":["4001686372586"],"image":""},
  {"id":117,"name":"Glorietta Apfelschorle","price":1,"category":"drinks","ean":["4014086011696"],"image":""},
  {"id":118,"name":"Volt Cola","price":1,"category":"drinks","ean":["4027752000269"],"image":""},
  {"id":119,"name":"Volt Cola Orange","price":1,"category":"drinks","ean":["4027752000368"],"image":""},
  {"id":120,"name":"Ja Wasser Classic","price":0.5,"category":"drinks","ean":["4388810057732"],"image":""},
  {"id":121,"name":"Ja Wasser Medium","price":0.5,"category":"drinks","ean":["4388840215829"],"image":""},
  {"id":122,"name":"Ja Wasser Still","price":0.5,"category":"drinks","ean":["4388810057725"],"image":""},
  {"id":123,"name":"Coke Zero","price":1.5,"category":"drinks","ean":["5449000134424","90357879"],"image":""},
  {"id":124,"name":"Club Mate 0.33","price":1,"category":"drinks","ean":["4029764001821"],"image":""},
  {"id":125,"name":"XOX Erdnüsse","price":1,"category":"snacks","ean":["4031446850153"],"image":""},
  {"id":126,"name":"Corny diverse","price":1,"category":"snacks","ean":["4011800523329","4011800562229","4011800524012","4011800520052","4011800571221","4011800545826","4011800530020"],"image":""},
  {"id":127,"name":"Bahlsen Kuchensnack","price":0.5,"category":"snacks","ean":["4017100485015"],"image":""},
  {"id":128,"name":"Nic Nacs","price":1,"category":"snacks","ean":["4018077007231"],"image":""},
  {"id":129,"name":"Haribo Tropifrutti","price":1,"category":"snacks","ean":["4001686367025"],"image":""},
  {"id":130,"name":"Clip Pizza-Sticks","price":0.5,"category":"snacks","ean":["8690504018575"],"image":""},
  {"id":131,"name":"BiFi Veggie Carazza","price":1.5,"category":"snacks","ean":["4251097414911"],"image":""},
  {"id":132,"name":"Prinzen Rolle Mini","price":0.5,"category":"snacks","ean":["4001518116470"],"image":""},
  {"id":133,"name":"Ice-T Kraftstoff","price":1.5,"category":"drinks","ean":["4029764001814"],"image":""},
  {"id":134,"name":"ClubMateCola","price":1.5,"category":"drinks","ean":["4029764001883"],"image":""},
  {"id":135,"name":"Twix Salted Caramel","price":1,"category":"snacks","ean":["5000159556873"],"image":""}
];


// Helper functions for generating random data
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randomChoice(arr) { return arr[randomInt(0, arr.length - 1)]; }

// Generate transactions for a full year (April 2024 to April 2025)
function generateYearOfTransactions() {
  const transactions = [];
  let txnCounter = 1;
  
  // Start date: April 15, 2024
  const startDate = new Date('2024-04-15T00:00:00+02:00');
  // End date: April 30, 2025 (current date)
  const endDate = new Date('2025-04-30T00:00:00+02:00');
  
  // Calculate days between start and end
  const daysBetween = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24));
  
  // Generate different patterns of activity
  // Some users are very active, some are moderately active, some are barely active
  const userActivityPatterns = {};
  initialUsers.forEach(user => {
    // Assign a random activity level to each user (1-10)
    userActivityPatterns[user.id] = randomInt(1, 10);
  });
  
  // Product popularity - some products are purchased more often
  const productPopularity = {};
  initialProducts.forEach(product => {
    productPopularity[product.id] = randomInt(1, 10);
  });
  
  // Generate transactions for each day
  for (let day = 0; day <= daysBetween; day++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + day);
    
    // Weekdays have more activity than weekends
    const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;
    const baseTransactionsPerDay = isWeekend ? randomInt(15, 30) : randomInt(30, 60);
    
    // Seasonal variations - more activity during semester time, less during holidays
    // Simple model: More activity in May-July and October-February
    const month = currentDate.getMonth();
    let seasonalMultiplier = 1.0;
    if ((month >= 4 && month <= 6) || (month >= 9 && month <= 1)) {
      seasonalMultiplier = 1.5; // More activity during semester
    } else if (month >= 7 && month <= 8) {
      seasonalMultiplier = 0.7; // Less activity during summer break
    } else if (month >= 2 && month <= 3) {
      seasonalMultiplier = 0.8; // Less activity during spring break
    }
    
    const transactionsToday = Math.floor(baseTransactionsPerDay * seasonalMultiplier);
    
    // Generate transactions for this day
    for (let t = 0; t < transactionsToday; t++) {
      // Distribute transactions throughout the day (8:00 - 22:00)
      const hour = randomInt(8, 22);
      const minute = randomInt(0, 59);
      const second = randomInt(0, 59);
      
      currentDate.setHours(hour, minute, second);
      const timestamp = currentDate.toISOString();
      
      // Select a user based on activity patterns (more active users appear more often)
      let userPool = [];
      initialUsers.forEach(user => {
        // Add user to the pool multiple times based on their activity level
        for (let i = 0; i < userActivityPatterns[user.id]; i++) {
          userPool.push(user);
        }
      });
      const user = randomChoice(userPool);
      const userid = user.id;
      
      // Determine transaction type
      // 60% purchases, 30% top-ups, 10% removals
      const typeRand = Math.random();
      let type, creditDelta, productId;
      
      if (typeRand < 0.6) { // 60% purchase
        type = 'purchase';
        
        // Select a product based on popularity
        let productPool = [];
        initialProducts.forEach(product => {
          // Add product to the pool multiple times based on popularity
          for (let i = 0; i < productPopularity[product.id]; i++) {
            productPool.push(product);
          }
        });
        const product = randomChoice(productPool);
        productId = product.id;
        creditDelta = -product.price;
      } else if (typeRand < 0.9) { // 30% topup
        type = 'topup';
        productId = null;
        // Top-up amounts vary: small (1-5), medium (5-15), large (15-30)
        const topupSizeRand = Math.random();
        if (topupSizeRand < 0.5) {
          creditDelta = randomInt(1, 5);
        } else if (topupSizeRand < 0.8) {
          creditDelta = randomInt(5, 15);
        } else {
          creditDelta = randomInt(15, 30);
        }
      } else { // 10% remove
        type = 'remove';
        productId = null;
        creditDelta = -randomInt(1, 10);
      }
      
      // Create transaction
      transactions.push({
        transactionId: `txn_${txnCounter++}`,
        timestamp,
        userid,
        productId,
        creditDelta,
        type
      });
    }
  }
  
  return transactions;
}

// Generate and export transactions
export const transactions = generateYearOfTransactions();

// Helper to generate unique transaction IDs
let transactionCounter = 1;
export function generateTransactionId() {
  return `txn_${transactionCounter++}`;
}
