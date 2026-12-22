const TMDB_BASE = 'https://api.themoviedb.org/3';
const CACHE_TTL_MS = 1000 * 60 * 30;

let cachedMovies = null;
let lastFetch = 0;

// วาง WATCHLIST_DATA ชุดเต็มของพี่แซมตรงนี้
const WATCHLIST_DATA = [
  { tmdbId: 1003596, type: 'movie', tier: 'must', timeline: '2026 (Cinema)', reason: 'ครึ่งแรกของบทสรุป Multiverse Saga ก่อนเข้าสู่ Secret Wars' },
  { tmdbId: 84958, type: 'tv', tier: 'must', timeline: 'Outside Time', reason: 'หัวใจหลักของ Multiverse, TVA และบทบาท Loki' }
];

export default async function handler(req, res) {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ยังไม่ได้ตั้งค่า TMDB_API_KEY ใน Vercel' });
  }

  const now = Date.now();
  if (cachedMovies && now - lastFetch < CACHE_TTL_MS) {
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
    return res.status(200).json(cachedMovies);
  }

  try {
    const results = await Promise.all(
      WATCHLIST_DATA.map(async (item) => {
        const url = `${TMDB_BASE}/${item.type}/${Number(item.tmdbId)}?api_key=${apiKey}&language=th-TH`;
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
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
    return res.status(200).json(cachedMovies);
  } catch (err) {
    return res.status(500).json({ error: 'ดึงข้อมูลจาก TMDB ไม่สำเร็จ', details: err.message });
  }
}