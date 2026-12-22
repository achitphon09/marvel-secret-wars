import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const TMDB_BASE = 'https://api.themoviedb.org/3';
const API_KEY = process.env.TMDB_API_KEY;

const WATCHLIST_DATA = [
  // --- ยุคอดีต & ปฐมบท ---
  { tmdbId: 1771, type: 'movie', tier: 'must', timeline: '1943–1945', reason: 'จุดเริ่มต้นของ Steve Rogers และ Tesseract (Space Stone)' },
  { tmdbId: 617126, type: 'movie', tier: 'must', timeline: '1960s (Alternate)', reason: 'เปิดตัว Fantastic Four จากจักรวาลอื่น ที่มีบทบาทหลักใน Doomsday/Secret Wars' },
  { tmdbId: 299537, type: 'movie', tier: 'recommended', timeline: '1995', reason: 'เปิดตัว Captain Marvel และที่มาของโครงการ Avengers' },

  // --- Phase 1 ---
  { tmdbId: 1726, type: 'movie', tier: 'must', timeline: '2008', reason: 'จุดเริ่มต้นของ Tony Stark และ MCU ทั้งจักรวาล' },
  { tmdbId: 10138, type: 'movie', tier: 'recommended', timeline: '2010', reason: 'เปิดตัว Black Widow และปูความสัมพันธ์กับ S.H.I.E.L.D.' },
  { tmdbId: 1724, type: 'movie', tier: 'optional', timeline: '2010', reason: 'เรื่องราวของ Bruce Banner และ Thunderbolt Ross' },
  { tmdbId: 10195, type: 'movie', tier: 'recommended', timeline: '2010', reason: 'เปิดตัว Thor, Loki และอาณาจักร Asgard' },
  { tmdbId: 24428, type: 'movie', tier: 'must', timeline: '2012', reason: 'รวมทีม Avengers ครั้งแรก ปะทะ Loki และการปรากฏตัวของ Thanos' },

  // --- Phase 2 ---
  { tmdbId: 76338, type: 'movie', tier: 'recommended', timeline: '2013', reason: 'เปิดตัว Reality Stone (Aether) และปูทางสู่ Endgame' },
  { tmdbId: 68721, type: 'movie', tier: 'optional', timeline: '2013', reason: 'บทสรุปไตรภาค Iron Man และปมจิตใจของ Tony Stark' },
  { tmdbId: 100402, type: 'movie', tier: 'must', timeline: '2014', reason: 'การล่มสลายของ S.H.I.E.L.D. และ Hydra แทรกซึม' },
  { tmdbId: 118340, type: 'movie', tier: 'recommended', timeline: '2014', reason: 'เปิดตัวทีม Guardians of the Galaxy และ Power Stone' },
  { tmdbId: 283995, type: 'movie', tier: 'optional', timeline: '2014', reason: 'สานต่อเรื่องราวของทีม Guardians ก่อนเข้าสู่สงครามใหญ่' },
  { tmdbId: 99861, type: 'movie', tier: 'must', timeline: '2015', reason: 'กำเนิด Vision, Wanda และ Mind Stone' },
  { tmdbId: 102899, type: 'movie', tier: 'recommended', timeline: '2015', reason: 'เปิดตัว Ant-Man และแนวคิด Quantum Realm' },

  // --- Phase 3 ---
  { tmdbId: 271110, type: 'movie', tier: 'must', timeline: '2016', reason: 'ความแตกแยกของทีม Avengers และเปิดตัว Black Panther / Spider-Man' },
  { tmdbId: 497698, type: 'movie', tier: 'optional', timeline: '2016', reason: 'ปูภูมิหลัง Natasha และเปิดตัว Yelena Belova' },
  { tmdbId: 284054, type: 'movie', tier: 'recommended', timeline: '2016', reason: 'เปิดตัวประเทศ Wakanda และเทคโนโลยี Vibranium' },
  { tmdbId: 315635, type: 'movie', tier: 'optional', timeline: '2016', reason: 'ชีวิตนักเรียนฮีโร่ของ Peter Parker หลัง Civil War' },
  { tmdbId: 284052, type: 'movie', tier: 'must', timeline: '2016–2017', reason: 'เปิดตัว Doctor Strange, เวทมนตร์ และ Time Stone' },
  { tmdbId: 284053, type: 'movie', tier: 'recommended', timeline: '2017', reason: 'การล่มสลายของ Asgard และเชื่อมเข้า Infinity War โดยตรง' },
  { tmdbId: 363088, type: 'movie', tier: 'recommended', timeline: '2018', reason: 'ภารกิจใน Quantum Realm ก่อนฉาก End-Credit เชื่อม Endgame' },
  { tmdbId: 299536, type: 'movie', tier: 'must', timeline: '2018', reason: 'Thanos รวบรวม Infinity Stones ครบและดีดนิ้ว' },
  { tmdbId: 299534, type: 'movie', tier: 'must', timeline: '2023', reason: 'บทสรุป Infinity Saga และการย้อนเวลาที่เปิดประตูสู่ Multiverse' },

  // --- Phase 4 ---
  { tmdbId: 85271, type: 'tv', tier: 'must', timeline: '2023', reason: 'การตื่นรู้ของ Scarlet Witch และจุดเริ่มต้น Phase 4' },
  { tmdbId: 566525, type: 'movie', tier: 'optional', timeline: '2024', reason: 'เปิดตัว Shang-Chi และตำนานสิบห่วง' },
  { tmdbId: 88396, type: 'tv', tier: 'recommended', timeline: '2024', reason: 'การส่งต่อโล่กัปตันอเมริกาให้ Sam Wilson' },
  { tmdbId: 429617, type: 'movie', tier: 'recommended', timeline: '2024', reason: 'ผลกระทบหลัง Endgame และการเปิดเผยตัวตน Spider-Man' },
  { tmdbId: 634649, type: 'movie', tier: 'must', timeline: '2024', reason: 'ประตูพหุจักรวาลเปิดออก รวม Spider-Man 3 ยุค' },
  { tmdbId: 524434, type: 'movie', tier: 'optional', timeline: '2024', reason: 'เปิดตัว Eternals และ Celestial Tiamut ในมหาสมุทร' },
  { tmdbId: 453395, type: 'movie', tier: 'must', timeline: '2024', reason: 'ปูแนวคิด Incursion (การชนกันของจักรวาล) หัวใจของ Secret Wars' },
  { tmdbId: 88329, type: 'tv', tier: 'optional', timeline: '2024', reason: 'เปิดตัว Kate Bishop และเชื่อม Yelena / Kingpin' },
  { tmdbId: 92749, type: 'tv', tier: 'optional', timeline: '2025', reason: 'เรื่องราวสายเทพเจ้าอียิปต์ของ Marc Spector' },
  { tmdbId: 505642, type: 'movie', tier: 'optional', timeline: '2025', reason: 'การสืบทอดพลัง Black Panther ของ Shuri' },
  { tmdbId: 92783, type: 'tv', tier: 'optional', timeline: '2025', reason: 'เปิดตัว Ms. Marvel และกำไลควอนตัม' },
  { tmdbId: 616037, type: 'movie', tier: 'optional', timeline: '2025', reason: 'การเดินทางครั้งใหม่ของ Thor กับ Love' },
  { tmdbId: 92782, type: 'tv', tier: 'optional', timeline: '2025', reason: 'ทนายความฮีโร่สายคอมเมดี้ Jennifer Walters' },
  { tmdbId: 84958, type: 'tv', tier: 'must', timeline: 'Outside Time', reason: 'หัวใจหลักของ Multiverse, TVA และบทบาท Loki (สำคัญมากทั้ง 2 ซีซัน)' },

  // --- Phase 5 ---
  { tmdbId: 640146, type: 'movie', tier: 'recommended', timeline: '2026', reason: 'แนะนำความขัดแย้งระดับพหุจักรวาลใน Quantum Realm' },
  { tmdbId: 447365, type: 'movie', tier: 'optional', timeline: '2026', reason: 'บทสรุปไตรภาคทีม Guardians of the Galaxy' },
  { tmdbId: 114472, type: 'tv', tier: 'optional', timeline: '2026', reason: 'วิกฤตการณ์ Skrulls และ Nick Fury' },
  { tmdbId: 609681, type: 'movie', tier: 'recommended', timeline: '2026', reason: 'ฉากท้ายเครดิตเชื่อมรอยแยกไปยังจักรวาล X-Men' },
  { tmdbId: 122226, type: 'tv', tier: 'optional', timeline: '2026', reason: 'เรื่องราวสายสตรีทของ Maya Lopez และ Kingpin' },
  { tmdbId: 533535, type: 'movie', tier: 'must', timeline: '2026', reason: 'เชื่อมจักรวาล X-Men/Fox เข้ากับ MCU และแนวคิด Anchor Being' },
  { tmdbId: 138501, type: 'tv', tier: 'optional', timeline: '2026', reason: 'ภาคต่อ WandaVision และบทสรุปของ Agatha Harkness' },
  { tmdbId: 822119, type: 'movie', tier: 'recommended', timeline: '2027', reason: 'สานต่อเรื่องราว Sam Wilson ในฐานะ Captain America และ Red Hulk' },
  { tmdbId: 202555, type: 'tv', tier: 'optional', timeline: '2027', reason: 'การกลับมาของ Matt Murdock และ Wilson Fisk' },
  { tmdbId: 986056, type: 'movie', tier: 'recommended', timeline: '2027', reason: 'รวมทีมฮีโร่ชุดใหม่ (Thunderbolts* / New Avengers)' },

  // --- Phase 6 (เข้าสู่บทสรุป) ---
  { tmdbId: 1003596, type: 'movie', tier: 'must', timeline: '2026 (Cinema)', reason: 'ครึ่งแรกของบทสรุป Multiverse Saga ก่อนเข้าสู่ Secret Wars' }
];

let cachedMovies = null;
let lastFetch = 0;

app.get('/api/health', (req, res) => {
  res.json({ ok: true, hasApiKey: Boolean(API_KEY) });
});

app.get('/api/secret-wars-guide', async (req, res) => {
  if (!API_KEY) {
    return res.status(500).json({ error: 'ยังไม่ได้ตั้งค่า TMDB_API_KEY ในไฟล์ .env' });
  }

  const now = Date.now();
  if (cachedMovies && now - lastFetch < 1000 * 60 * 30) {
    return res.json(cachedMovies);
  }

  try {
    const results = await Promise.all(
  WATCHLIST_DATA.map(async (item) => {
    const url = `${TMDB_BASE}/${item.type}/${Number(item.tmdbId)}?api_key=${API_KEY}&language=th-TH`;
    const response = await fetch(url);
    if (!response.ok) return null;
    const data = await response.json();

    return {
      id: Number(item.tmdbId),
      type: item.type,
      tier: item.tier,
      timeline: item.timeline,
      reason: item.reason,
      title: item.type === 'movie' ? data.title : data.name,
      originalTitle: item.type === 'movie' ? data.original_title : data.original_name,
      overview: data.overview || 'ไม่มีเรื่องย่อภาษาไทย',
      releaseDate: item.type === 'movie' ? data.release_date : data.first_air_date,
      rating: data.vote_average ? Number(data.vote_average).toFixed(1) : 'N/A',
      posterPath: data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : null,
      backdropPath: data.backdrop_path ? `https://image.tmdb.org/t/p/w1280${data.backdrop_path}` : null
    };
  })
);

    cachedMovies = results.filter(Boolean);
    lastFetch = now;
    res.json(cachedMovies);
  } catch (err) {
    res.status(500).json({ error: 'ดึงข้อมูลจาก TMDB ไม่สำเร็จ', details: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});