export interface GuruQuote {
  text: string;
  textTH: string;
  author: string;
  title: string;
  gradient: string;
  emoji: string;
  image: string | null; // path in /gurus/ or null for styled fallback
}

// Image mapping: save guru photos to public/gurus/{name}.jpg
// Currently available: buffett.jpg, einstein.jpg
// To add more: save photos to C:\Users\GKSHEEP\Documents\wealth-diary\public\gurus\
// with names: munger.jpg, dalio.jpg, lynch.jpg, soros.jpg, graham.jpg, arnott.jpg, etc.

export const quotes: GuruQuote[] = [
  {
    text: "Rule No.1: Never lose money. Rule No.2: Never forget Rule No.1.",
    textTH: "กฎข้อ 1: อย่าขาดทุน กฎข้อ 2: อย่าลืมกฎข้อ 1",
    author: "Warren Buffett",
    title: "CEO, Berkshire Hathaway",
    gradient: "from-amber-700 to-yellow-900",
    emoji: "WB",
    image: "/gurus/buffett.jpg",
  },
  {
    text: "The stock market is a device for transferring money from the impatient to the patient.",
    textTH: "ตลาดหุ้นคือเครื่องมือถ่ายโอนเงินจากคนใจร้อนไปสู่คนอดทน",
    author: "Warren Buffett",
    title: "CEO, Berkshire Hathaway",
    gradient: "from-amber-700 to-yellow-900",
    emoji: "WB",
    image: "/gurus/buffett.jpg",
  },
  {
    text: "Be fearful when others are greedy, and greedy when others are fearful.",
    textTH: "จงกลัวเมื่อคนอื่นโลภ และโลภเมื่อคนอื่นกลัว",
    author: "Warren Buffett",
    title: "CEO, Berkshire Hathaway",
    gradient: "from-amber-700 to-yellow-900",
    emoji: "WB",
    image: "/gurus/buffett.jpg",
  },
  {
    text: "The big money is not in the buying and selling, but in the waiting.",
    textTH: "เงินก้อนใหญ่ไม่ได้มาจากการซื้อขาย แต่มาจากการรอคอย",
    author: "Charlie Munger",
    title: "Vice Chairman, Berkshire Hathaway",
    gradient: "from-slate-600 to-slate-800",
    emoji: "CM",
    image: "/gurus/munger.jpg",
  },
  {
    text: "Spend each day trying to be a little wiser than you were when you woke up.",
    textTH: "ใช้ทุกวันพยายามฉลาดขึ้นกว่าตอนตื่นนอน",
    author: "Charlie Munger",
    title: "Vice Chairman, Berkshire Hathaway",
    gradient: "from-slate-600 to-slate-800",
    emoji: "CM",
    image: "/gurus/munger.jpg",
  },
  {
    text: "Pain + Reflection = Progress.",
    textTH: "ความเจ็บปวด + การทบทวน = ความก้าวหน้า",
    author: "Ray Dalio",
    title: "Founder, Bridgewater Associates",
    gradient: "from-blue-700 to-indigo-900",
    emoji: "RD",
    image: "/gurus/dalio.jpg",
  },
  {
    text: "Know what you own, and know why you own it.",
    textTH: "รู้ว่าคุณถืออะไร และรู้ว่าทำไมถึงถือมัน",
    author: "Peter Lynch",
    title: "Legendary Fund Manager",
    gradient: "from-emerald-700 to-teal-900",
    emoji: "PL",
    image: "/gurus/lynch.jpg",
  },
  {
    text: "The key to making money in stocks is not to get scared out of them.",
    textTH: "กุญแจของการทำเงินจากหุ้นคือ อย่าถูกความกลัวไล่ออกมา",
    author: "Peter Lynch",
    title: "Legendary Fund Manager",
    gradient: "from-emerald-700 to-teal-900",
    emoji: "PL",
    image: "/gurus/lynch.jpg",
  },
  {
    text: "In investing, what is comfortable is rarely profitable.",
    textTH: "ในการลงทุน สิ่งที่สบายใจ มักไม่ค่อยทำกำไร",
    author: "Robert Arnott",
    title: "Founder, Research Affiliates",
    gradient: "from-violet-700 to-purple-900",
    emoji: "RA",
    image: "/gurus/arnott.jpg",
  },
  {
    text: "The four most dangerous words in investing are: This time it's different.",
    textTH: "สี่คำที่อันตรายที่สุดในการลงทุนคือ: ครั้งนี้มันต่างออกไป",
    author: "Sir John Templeton",
    title: "Pioneer of Global Investing",
    gradient: "from-rose-700 to-red-900",
    emoji: "JT",
    image: null,
  },
  {
    text: "An investment in knowledge pays the best interest.",
    textTH: "การลงทุนในความรู้ให้ผลตอบแทนดีที่สุด",
    author: "Benjamin Franklin",
    title: "Founding Father & Polymath",
    gradient: "from-cyan-700 to-sky-900",
    emoji: "BF",
    image: null,
  },
  {
    text: "Price is what you pay. Value is what you get.",
    textTH: "ราคาคือสิ่งที่คุณจ่าย มูลค่าคือสิ่งที่คุณได้",
    author: "Warren Buffett",
    title: "CEO, Berkshire Hathaway",
    gradient: "from-amber-700 to-yellow-900",
    emoji: "WB",
    image: "/gurus/buffett.jpg",
  },
  {
    text: "Compound interest is the eighth wonder of the world.",
    textTH: "ดอกเบี้ยทบต้นคือสิ่งมหัศจรรย์อันดับ 8 ของโลก",
    author: "Albert Einstein",
    title: "Theoretical Physicist",
    gradient: "from-gray-500 to-gray-800",
    emoji: "AE",
    image: "/gurus/einstein.jpg",
  },
  {
    text: "Do not save what is left after spending; instead spend what is left after saving.",
    textTH: "อย่าเก็บเงินที่เหลือจากการใช้ แต่จงใช้เงินที่เหลือจากการเก็บ",
    author: "Warren Buffett",
    title: "CEO, Berkshire Hathaway",
    gradient: "from-amber-700 to-yellow-900",
    emoji: "WB",
    image: "/gurus/buffett.jpg",
  },
  {
    text: "Markets can remain irrational longer than you can remain solvent.",
    textTH: "ตลาดไร้เหตุผลได้นานกว่าที่คุณจะรักษาเงินทุนไว้ได้",
    author: "John Maynard Keynes",
    title: "Economist",
    gradient: "from-stone-600 to-stone-800",
    emoji: "JK",
    image: null,
  },
  {
    text: "The goal isn't more money. The goal is living life on your terms.",
    textTH: "เป้าหมายไม่ใช่เงินมากขึ้น แต่คือการใช้ชีวิตในแบบที่คุณต้องการ",
    author: "Chris Brogan",
    title: "Author & Business Advisor",
    gradient: "from-orange-600 to-orange-900",
    emoji: "CB",
    image: null,
  },
  {
    text: "Time in the market beats timing the market.",
    textTH: "อยู่ในตลาดนานๆ ชนะการจับจังหวะตลาด",
    author: "Ken Fisher",
    title: "Founder, Fisher Investments",
    gradient: "from-teal-600 to-teal-900",
    emoji: "KF",
    image: null,
  },
  {
    text: "It's not whether you're right or wrong, but how much money you make when you're right.",
    textTH: "ไม่สำคัญว่าคุณถูกหรือผิด แต่สำคัญว่าคุณทำเงินได้เท่าไหร่ตอนที่คุณถูก",
    author: "George Soros",
    title: "Founder, Soros Fund Management",
    gradient: "from-zinc-600 to-zinc-900",
    emoji: "GS",
    image: "/gurus/soros.jpg",
  },
  {
    text: "The individual investor should act consistently as an investor and not as a speculator.",
    textTH: "นักลงทุนรายย่อยควรทำตัวเป็นนักลงทุนอย่างสม่ำเสมอ ไม่ใช่นักเก็งกำไร",
    author: "Benjamin Graham",
    title: "Father of Value Investing",
    gradient: "from-amber-800 to-stone-900",
    emoji: "BG",
    image: "/gurus/graham.jpg",
  },
  {
    text: "Wealth is not about having a lot of money; it's about having a lot of options.",
    textTH: "ความมั่งคั่งไม่ใช่การมีเงินเยอะ แต่คือการมีตัวเลือกมากมาย",
    author: "Morgan Housel",
    title: "Author, The Psychology of Money",
    gradient: "from-sky-600 to-blue-900",
    emoji: "MH",
    image: null,
  },
  {
    text: "Someone is sitting in the shade today because someone planted a tree a long time ago.",
    textTH: "วันนี้มีคนนั่งอยู่ใต้ร่มเงา เพราะมีคนปลูกต้นไม้ไว้นานมาแล้ว",
    author: "Warren Buffett",
    title: "CEO, Berkshire Hathaway",
    gradient: "from-amber-700 to-yellow-900",
    emoji: "WB",
    image: "/gurus/buffett.jpg",
  },
  {
    text: "The best time to plant a tree was 20 years ago. The second best time is now.",
    textTH: "เวลาที่ดีที่สุดในการปลูกต้นไม้คือ 20 ปีที่แล้ว เวลาที่ดีรองลงมาคือตอนนี้",
    author: "Chinese Proverb",
    title: "สุภาษิตจีน",
    gradient: "from-red-800 to-red-950",
    emoji: "CN",
    image: null,
  },
  {
    text: "Risk comes from not knowing what you're doing.",
    textTH: "ความเสี่ยงเกิดจากการไม่รู้ว่าตัวเองกำลังทำอะไร",
    author: "Warren Buffett",
    title: "CEO, Berkshire Hathaway",
    gradient: "from-amber-700 to-yellow-900",
    emoji: "WB",
    image: "/gurus/buffett.jpg",
  },
  {
    text: "I will tell you how to become rich. Be fearful when others are greedy. Be greedy when others are fearful.",
    textTH: "ผมจะบอกวิธีรวย จงกลัวเมื่อคนอื่นโลภ จงโลภเมื่อคนอื่นกลัว",
    author: "Warren Buffett",
    title: "CEO, Berkshire Hathaway",
    gradient: "from-amber-700 to-yellow-900",
    emoji: "WB",
    image: "/gurus/buffett.jpg",
  },
];

export function getRandomQuote(): GuruQuote {
  return quotes[Math.floor(Math.random() * quotes.length)];
}

export function getDailyQuote(): GuruQuote {
  const today = new Date();
  const dayIndex =
    (today.getFullYear() * 366 + today.getMonth() * 31 + today.getDate()) %
    quotes.length;
  return quotes[dayIndex];
}
