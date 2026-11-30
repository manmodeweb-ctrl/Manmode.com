// Vercel serverless endpoint for MAN MODE product cutouts.
// Configure REMOVE_BG_API_KEY in Vercel Preview Environment Variables.
const SUPABASE_URL = "https://ffbtcfhweojcveyhnlyb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_QOC8PdL15FuZ9DPWM8g6Aw_2a4KSWY5";

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const apiKey = process.env.REMOVE_BG_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "AI background removal is not configured yet. Add REMOVE_BG_API_KEY to this Vercel Preview project." });

  try {
    const auth = req.headers.authorization || "";
    if (!auth.startsWith("Bearer ")) return res.status(401).json({ error: "Admin sign-in required." });
    const userResponse = await fetch(SUPABASE_URL + "/auth/v1/user", {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: auth }
    });
    if (!userResponse.ok) return res.status(401).json({ error: "Your admin session expired. Sign in again." });
    const user = await userResponse.json();
    const adminUrl = SUPABASE_URL + "/rest/v1/admin_users?select=is_admin&user_id=eq." + encodeURIComponent(user.id);
    const adminResponse = await fetch(adminUrl, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: auth }
    });
    if (!adminResponse.ok) return res.status(403).json({ error: "Could not verify MAN MODE administrator access." });
    const admins = await adminResponse.json();
    if (!Array.isArray(admins) || admins[0]?.is_admin !== true) return res.status(403).json({ error: "Only an authorized MAN MODE administrator can remove product backgrounds." });

    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const contentType = String(body.contentType || "");
    const imageBase64 = String(body.imageBase64 || "");
    if (!/^image\/(png|jpeg|webp)$/.test(contentType)) return res.status(400).json({ error: "Upload a PNG, JPG or WebP product photo." });
    if (!imageBase64 || imageBase64.length > 11 * 1024 * 1024) return res.status(413).json({ error: "Image is empty or too large. Maximum upload is 8 MB." });

    const bytes = Buffer.from(imageBase64, "base64");
    if (!bytes.length || bytes.length > 8 * 1024 * 1024) return res.status(413).json({ error: "Image must be smaller than 8 MB." });
    const form = new FormData();
    form.append("image_file", new Blob([bytes], { type: contentType }), "product-image");
    form.append("size", "auto");
    form.append("format", "png");
    const cutout = await fetch("https://api.remove.bg/v1.0/removebg", {
      method: "POST",
      headers: { "X-Api-Key": apiKey },
      body: form
    });
    if (!cutout.ok) {
      const detail = (await cutout.text()).slice(0, 500);
      return res.status(cutout.status === 402 || cutout.status === 403 ? 502 : 502)
        .json({ error: "Background removal provider failed (" + cutout.status + "). " + detail });
    }
    const png = Buffer.from(await cutout.arrayBuffer());
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Disposition", 'inline; filename="man-mode-cutout.png"');
    return res.status(200).send(png);
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Background removal failed." });
  }
};
