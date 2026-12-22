export default function handler(req, res) {
  res.status(200).json({
    ok: true,
    hasApiKey: Boolean(process.env.TMDB_API_KEY)
  });
}