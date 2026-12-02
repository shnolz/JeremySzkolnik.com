/* =====================================================================
   SITE CONFIG — the only file you need to edit for day-to-day changes.
   ---------------------------------------------------------------------
   • Any text that starts with "TODO" shows as a dashed placeholder while
     showPlaceholders is true. Set showPlaceholders to false before you
     share the site, and TODO items are hidden instead.
   • Everything in this file is PUBLIC. Anyone can read it with
     "View source". Never put a password, token or private link here.
   ===================================================================== */

window.SITE_CONFIG = {
  showPlaceholders: true,

  profile: {
    name: "Jeremy Szkolnik",
    logo: "assets/logo.png", // transparent version of your JSz logo (logo-black.png is the original)
    role: "Engineering Management · Arizona State University",
    tagline: "Engineering Management student who pairs engineering rigor with business sense.",
    facts: [
      { label: "Degree", value: "BSE Engineering Management, ASU" },
      { label: "Graduating", value: "December 2026" },
      { label: "Based", value: "Tempe, AZ · Manhattan Beach, CA" },
      { label: "Concentration", value: "Business Analytics" }
    ],
    // The big number beside your name. Remove this block to hide it.
    // "unit" shows small next to the number (e.g. "pts" or "%").
    heroStat: {
      value: "24.9",
      unit: "pts",
      label: "average increase in trainer satisfaction",
      note: "From my senior capstone project"
    }
  },

  about: {
    paragraphs: [
      "I'm an Engineering Management student at Arizona State University with a concentration in Business Analytics, graduating in December 2026.",
      "I pair engineering rigor with business sense. My experience covers process improvement, statistical analysis, project coordination and AI adoption, including an internship at a financial-services firm."
    ]
  },

  /* ---------- Sections from the resume ----------
     Each section shows only if it has items. Order here is the order on the page. */

  positions: [
    {
      title: "Office Intern",
      org: "Israel Bonds · Los Angeles, CA",
      when: "Jun – Aug 2026",
      points: [
        "Ran logistics for 5 investor events.",
        "Researched AI uses for the business and produced AI-assisted materials.",
        "Built an email template that sped up the team's outreach.",
        "Became the office's go-to for AI tools; worked daily in Salesforce and Teams."
      ]
    },
    {
      title: "Summer Academy Coach",
      org: "Topgolf Callaway Brands · El Segundo, CA",
      when: "May – Aug 2025",
      points: [
        "Coached golfers ages 6–12.",
        "Picked to lead the advanced camp.",
        "Learned club fitting from the venue's golf pros."
      ]
    },
    {
      title: "Lifeguard, Swim Coach and Lifeguard Instructor",
      org: "City of Manhattan Beach and Arizona State University",
      when: "2021 – 2024",
      points: [
        "Coached swimmers ages 5–17.",
        "Taught the courses that certify new lifeguards at ASU."
      ]
    },
    {
      title: "Office Manager and Substitute Teacher",
      org: "Ohren Education Center",
      when: "2017 – 2023",
      points: []
    }
  ],

  /* Projects. "link" and "image" are optional (put images in /assets). */
  projects: [
    {
      title: "Consultation process redesign",
      org: "Mountainside Fitness · ASU senior capstone",
      when: "2026",
      points: [
        "Redesigned the personal training consultation with an SOP, sales script and price graphic, in use since September 2026.",
        "Trainer satisfaction rose 24.9 points on average and 33.3 points for the price graphic (two-proportion z-test).",
        "My part: the sales script, sponsor meetings, the MS Project schedule, AHP analysis and the literature review."
      ],
      tags: ["Process design", "Hypothesis testing", "AHP", "MS Project"],
      link: ""
    },
    {
      title: "FIRST Robotics Team 4201",
      org: "Mechanism Lead and Shop Boss",
      when: "2019 – 2022",
      points: [
        "Led a climber mechanism with a 100% competition success rate that helped win the regional.",
        "Ran the shop's CNC router, lathe and mill as Shop Boss."
      ],
      tags: ["Mechanical design", "Machining", "Team leadership"],
      link: ""
    }
  ],

  leadership: [
    { title: "Arizona Advisory Committee and Platinum Atid Society", org: "Israel Bonds", when: "Current" },
    { title: "Alumnus; past Brotherhood Committees Chair and New Member Educator", org: "Alpha Epsilon Pi, ASU", when: "" },
    { title: "Swim team captain", org: "High school", when: "" }
  ],

  education: [
    {
      title: "BSE Engineering Management, Business Analytics concentration",
      org: "Arizona State University · Tempe, AZ",
      when: "Dec 2026",
      points: [
        "Coursework: operations research, quality, statistics, SQL, system dynamics, project management and financial engineering."
      ]
    },
    {
      title: "Engineering-focused science program",
      org: "Da Vinci Science High School",
      when: "2022",
      points: [
        "Classes in engineering design, CS principles, principles of engineering and aerospace."
      ]
    }
  ],

  /* Skills: each group shows as a row of chips. Use "text" instead of
     "items" for a group that reads better as a sentence. */
  skills: [
    { group: "Tools", items: ["Excel", "Salesforce", "Microsoft 365", "MS Project", "SQL (SSMS)", "MATLAB", "Java", "AMPL/CPLEX", "AnyLogic"] },
    { group: "Analysis", items: ["Hypothesis testing", "Control charts", "FMEA", "AHP"] },
    { group: "AI", items: ["Claude", "Prompt engineering", "Anthropic's Claude courses"] },
    { group: "Hands-on", items: ["CAD and prototyping", "CNC, lathe and mill", "Auto mechanics"] },
    { group: "Soft skills", items: ["Critical thinking", "Collaboration", "Leadership", "Communication"] },
    { group: "Safety", text: "Former Lifeguard Instructor with hands-on training in water rescue, First Aid and emergency oxygen." },
    { group: "Languages", text: "Spanish (basic): understands simple spoken and written Spanish." }
  ],

  resume: {
    file: "assets/Jeremy-Szkolnik-Resume.pdf", // your PDF in /assets; replace the file to update it
    blurb: "One page: education, experience, projects and skills.",
    updated: "December 2026"
  },

  /* Contact. Turn any item on or off with show: true/false.
     Items without a url are hidden on the live site. */
  contact: {
    email: "business@jeremyszkolnik.com",
    note: "The fastest way to reach me is email.",
    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/jeremyszkolnik", show: true },
      { label: "GitHub", url: "", show: false },
      { label: "Handshake", url: "", show: false },
      { label: "Instagram", url: "", show: false },
      { label: "X", url: "", show: false }
    ]
  },

  /* =====================================================================
     PRIVATE OVERLAYS (the "Code" button, top right)
     ---------------------------------------------------------------------
     Each overlay opens when someone types the code whose SHA-256 hash is
     in codeHash. To make a hash for a new code, open your site, press
     F12 > Console and run:   makeCodeHash("your new code")
     then paste the result here. Codes are not case sensitive.

     IMPORTANT: this hides things from casual visitors only. It is not
     real security: the overlay settings below are public.

     Starter code (change it!):  stocks
     ===================================================================== */
  overlays: [
    {
      id: "stocks",
      title: "Markets",
      type: "stocks",
      codeHash: "1ef8f25405f826823de51967c989cc74211ee7bc0f2f7b0363a4c251ab8ae273", // "stocks"
      // Use TradingView symbols: EXCHANGE:TICKER. Search on tradingview.com to find one.
      // Each bundle is its own section, shown in this order. Rename or reorder freely.
      //   display: the name shown on the card (defaults to the symbol)
      //   note:    a small line under the name
      //   columns: cards per row on wide screens (defaults to all in one row)
      // A ratio of two symbols works too: "AMEX:RSP/AMEX:SPY".
      bundles: [
        {
          name: "ETFs",
          tickers: [
            { symbol: "AMEX:VTI", label: "Total US Market" },
            { symbol: "NASDAQ:VXUS", label: "Total International" },
            { symbol: "AMEX:AVUV", label: "US Small Cap Value" },
            { symbol: "AMEX:XLE", label: "Energy" },
            { symbol: "AMEX:IAUM", label: "Gold" }
          ]
        },
        {
          name: "Indexes",
          tickers: [
            { symbol: "AMEX:DIA", display: "DOW", label: "Dow Jones (DIA)" },
            { symbol: "AMEX:SPY", display: "SPY", label: "S&P 500 ETF" },
            { symbol: "NASDAQ:QQQ", display: "QQQ", label: "Nasdaq 100 ETF" }
          ]
        },
        {
          name: "Relative-Value Pairs",
          columns: 3,
          tickers: [
            { symbol: "AMEX:RSP/AMEX:SPY", display: "RSP/SPY", note: "Market breadth. Up means smaller SPY stocks are outgaining bigger ones." },
            { symbol: "AMEX:GDX/AMEX:GLD", display: "GDX/GLD", note: "Gold conviction. Gold miners/bullion." },
            { symbol: "NASDAQ:SOXX/AMEX:SPY", display: "SOXX/SPY", note: "Semiconductors. Semi/SPY." },
            { symbol: "AMEX:XLY/AMEX:XLP", display: "XLY/XLP", note: "Risk appetite. Risky/safe." },
            { symbol: "BITSTAMP:BTCUSD/AMEX:GLD", display: "BTC/GLD", note: "Crypto appetite. Bitcoin/Gold." },
            { symbol: "AMEX:EEM/AMEX:SPY", display: "EEM/SPY", note: "Globalization. xUS/SPY." }
          ]
        }
      ],
      chartRange: "1M", // mini charts: 1D, 1M, 3M, 12M, 60M, ALL
      // Live prices (optional). After you set up worker/alpaca-worker.js
      // (see README, "Live prices"), paste its address here, e.g.
      // "https://live-prices.yourname.workers.dev". Leave empty for charts only.
      // Ratio cards show the live ratio. Futures (symbols with "!") stay chart-only.
      liveEndpoint: "https://live-prices.jeremyszkolnik.workers.dev",
      refreshSeconds: 5
    }

    /* Example of a third overlay you could add later:
    ,{
      id: "links",
      title: "Quick links",
      type: "links",
      codeHash: "PASTE_HASH_HERE",
      links: [
        { label: "ASU Canvas", url: "https://canvas.asu.edu" },
        { label: "TradingView", url: "https://www.tradingview.com" }
      ]
    }
    */
  ]
};
