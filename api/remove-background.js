// Vercel serverless endpoint for MAN MODE product cutouts.
// Configure LEONARDO_API_KEY in Vercel Preview Environment Variables.
const SUPABASE_URL = "https://ffbtcfhweojcveyhnlyb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_QOC8PdL15FuZ9DPWM8g6Aw_2a4KSWY5";

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const apiKey = process.env.LEONARDO_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "AI background removal is not configured yet. Add LEONARDO_API_KEY to this Vercel Preview project." });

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
    const imageUrl = String(body.imageUrl || "");
    let parsedUrl;
    try { parsedUrl = new URL(imageUrl); } catch { return res.status(400).json({ error: "A valid uploaded product image is required." }); }
    if (parsedUrl.hostname !== "ffbtcfhweojcveyhnlyb.supabase.co" || !parsedUrl.pathname.startsWith("/storage/v1/object/public/product-images/")) {
      return res.status(400).json({ error: "Only MAN MODE product images can be processed." });
    }
    const cutout = await fetch("https://cloud.leonardo.ai/api/rest/v2/generationssync", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        model: "remove-bg",
        ephemeral: true,
        parameters: {
          size: "full",
          format: "png",
          guidances: {
            image_reference: [{ image: { type: "URL", url: imageUrl } }]
          }
        }
      })
    });
    const result = await cutout.json().catch(() => ({}));
    if (!cutout.ok || result.errors?.length || !result.results?.[0]?.url) {
      const detail = result.errors?.[0]?.message || result.message || ("HTTP " + cutout.status);
      return res.status(502).json({ error: "Leonardo background removal failed: " + String(detail).slice(0, 350) });
    }
    const imageResponse = await fetch(result.results[0].url);
    if (!imageResponse.ok) return res.status(502).json({ error: "Could not retrieve the processed transparent image." });
    const png = Buffer.from(await imageResponse.arrayBuffer());
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Disposition", 'inline; filename="man-mode-cutout.png"');
    return res.status(200).send(png);
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Background removal failed." });
  }
};
