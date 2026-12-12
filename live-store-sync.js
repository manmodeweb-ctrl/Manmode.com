// Keep already-open storefront pages in sync with Admin product and homepage edits.
document.addEventListener("DOMContentLoaded", () => {
  if (typeof supabaseClient === "undefined") return;
  let baseline = null;
  let checking = false;
  const snapshot = async () => {
    const [productsResult, themeResult] = await Promise.all([
      supabaseClient.from("products")
        .select("id,name,active,price,image_url,rail_image_url,created_at")
        .order("created_at", { ascending: false }),
      supabaseClient.from("site_settings")
        .select("value").eq("key", "active_theme").maybeSingle()
    ]);
    if (productsResult.error) throw productsResult.error;
    if (themeResult.error) throw themeResult.error;
    return JSON.stringify({
      products: productsResult.data || [],
      theme: themeResult.data?.value || {}
    });
  };
  const check = async () => {
    if (checking || document.visibilityState !== "visible") return;
    checking = true;
    try {
      const current = await snapshot();
      if (baseline === null) baseline = current;
      else if (current !== baseline) {
        // Reload once so every storefront section is rebuilt from the latest database rows.
        location.reload();
      }
    } catch (error) {
      console.warn("MAN MODE live store sync check failed:", error);
    } finally {
      checking = false;
    }
  };
  check();
  window.setInterval(check, 4000);
});
