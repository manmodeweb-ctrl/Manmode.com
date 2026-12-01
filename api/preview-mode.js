// Expose Preview-only demo access. Vercel supplies VERCEL_ENV at runtime.
module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("Vary", "Host");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ preview: false });
  }
  return res.status(200).json({ preview: process.env.VERCEL_ENV === "preview" });
};
