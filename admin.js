// MAN MODE Admin Studio — preview demo mode is isolated from the real admin backend.
(() => {
  const $ = (id) => document.getElementById(id);

  function initPreviewDemo() {
    const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
    $("loginGate").hidden = true;
    $("adminApp").hidden = false;
    $("adminIdentity").textContent = "PREVIEW · DEMO MODE";
    const logout = $("logoutBtn");
    if (logout) logout.hidden = true;

    const header = document.querySelector(".topbar");
    const banner = document.createElement("div");
    banner.className = "preview-demo-banner";
    banner.innerHTML = "<strong>PREVIEW DEMO ACCESS — NO LOGIN REQUIRED</strong>This is an isolated demonstration. Uploads and edits are temporary in this browser only. No real products, customer details, orders, Supabase records, or Production settings are accessed or changed.";
    header.insertAdjacentElement("afterend", banner);

    // Keep the demo focused on storefront content tools; never show real order/customer data.
    const ordersNav = document.querySelector('[data-view="orders"]');
    if (ordersNav) ordersNav.hidden = true;
    const ordersView = $("view-orders");
    if (ordersView) ordersView.hidden = true;

    const demoProducts = [
      {name:"Signature Oxford Shirt",category:"Shirts",price:"৳ 1,650",stock:12,status:"ACTIVE"},
      {name:"Essential Cotton Tee",category:"T-Shirts",price:"৳ 850",stock:24,status:"ACTIVE"},
      {name:"Everyday Overshirt",category:"Shirts",price:"৳ 1,950",stock:5,status:"ACTIVE"},
      {name:"Classic Relaxed Hoodie",category:"Hoodies",price:"৳ 2,250",stock:8,status:"ACTIVE"}
    ];
    $("statProducts").textContent = "4";
    $("statActive").textContent = "4";
    $("statStock").textContent = "1";
    $("statOrders").textContent = "—";
    $("recentOrders").innerHTML = '<p class="demo-readonly">Order records are intentionally unavailable in Preview Demo Mode.</p>';
    $("productsTable").innerHTML = '<table><thead><tr><th>PRODUCT</th><th>PRICE</th><th>STOCK</th><th>STATUS</th></tr></thead><tbody>' +
      demoProducts.map(p => '<tr><td><strong>'+p.name+'</strong><br><span class="muted">'+p.category+'</span></td><td>'+p.price+'</td><td>'+p.stock+'</td><td><span class="pill">'+p.status+'</span></td></tr>').join("") +
      '</tbody></table><p class="muted">Sample catalogue only — no live store data is loaded.</p>';
    $("categoriesTable").innerHTML = '<p class="demo-readonly">Sample category view. Changes are not connected to the live catalogue.</p>';
    $("productEditor").hidden = true;
    $("newProductBtn").disabled = true;
    $("newProductBtn").title = "Product editing is not connected in demo mode.";

    // No form can submit to the live backend in this mode.
    $("productForm").addEventListener("submit", e => e.preventDefault());
    $("categoryForm").addEventListener("submit", e => e.preventDefault());
    $("siteSettingsForm").addEventListener("submit", e => e.preventDefault());

    // Keep only the three independent image managers interactive. They use object URLs,
    // never Supabase Storage, and all previews disappear when the page is closed.
    const defs = [
      {input:"heroManagerFiles",button:"heroManagerUpload",list:"heroManagerList",label:"Hero Banner"},
      {input:"railManagerFiles",button:"railManagerUpload",list:"railManagerList",label:"On The Rail"},
      {input:"gridManagerFiles",button:"gridManagerUpload",list:"gridManagerList",label:"Product Grid"}
    ];
    const localAssets = new Map();
    for (const def of defs) {
      localAssets.set(def.input, []);
      $(def.list).textContent = "No demo images uploaded yet.";
      $(def.button).addEventListener("click", () => {
        const files = Array.from($(def.input).files || []);
        if (!files.length) { $(def.list).textContent = "Choose one or more images first."; return; }
        const items = localAssets.get(def.input);
        for (const file of files) {
          if (!file.type.startsWith("image/")) continue;
          if (file.size > 6 * 1024 * 1024) continue;
          items.push({name:file.name,url:URL.createObjectURL(file)});
        }
        $(def.input).value = "";
        renderLocalAssets(def);
      });
    }
    function renderLocalAssets(def) {
      const items = localAssets.get(def.input) || [];
      $(def.list).innerHTML = items.length ? items.map((item,index) =>
        '<div class="demo-local-image"><img src="'+item.url+'" alt=""><span>'+escapeHtml(item.name)+'</span><button class="btn" type="button" data-demo-remove="'+index+'">Remove</button></div>'
      ).join("") : "No demo images uploaded yet.";
      $(def.list).querySelectorAll("[data-demo-remove]").forEach(button => button.addEventListener("click", () => {
        const items = localAssets.get(def.input);
        const [removed] = items.splice(Number(button.dataset.demoRemove),1);
        if (removed) URL.revokeObjectURL(removed.url);
        renderLocalAssets(def);
      }));
    }

    // Disable all real publishing, account, storage, and catalogue controls.
    $("siteSettingsForm").querySelectorAll("input,textarea,select,button").forEach(el => { el.disabled = true; });
    for (const def of defs) { $(def.input).disabled = false; $(def.button).disabled = false; }
    $("reloadSettingsBtn").disabled = true;
    $("resetThemeBtn").disabled = true;
    $("saveThemeBtn").disabled = true;
    $("themeStatus").textContent = "Demo mode: publishing is disabled. Only temporary image previews are available.";
    $("themeAssetStatus").textContent = "Preview demo only — no files are uploaded to the server.";
    $("notice").textContent = "Preview demo loaded. No production data or settings were accessed.";

    function go(view) {
      document.querySelectorAll(".side-nav [data-view]").forEach(b => b.classList.toggle("active",b.dataset.view===view));
      document.querySelectorAll(".view").forEach(v => { v.hidden = false; v.classList.toggle("active",v.id==="view-"+view); });
      if (ordersView) ordersView.hidden = true;
      $("pageTitle").textContent = ({overview:"Overview",products:"Products",categories:"Categories",settings:"Website design"})[view] || "Overview";
    }
    document.querySelectorAll(".side-nav [data-view]").forEach(b => b.addEventListener("click",()=>go(b.dataset.view)));
    document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click",()=>go(b.dataset.go)));
    $("refreshBtn").addEventListener("click",()=>{$("notice").textContent="Demo sample data refreshed.";});
    $("ordersRefresh").addEventListener("click",()=>{});
    go("settings");
  }

  // This dedicated branch is deployed only as a Vercel Preview.
  // Start the isolated local demo immediately: it must not wait for an API,
  // Supabase, or a third-party script before showing the admin interface.
  try {
    initPreviewDemo();
  } catch (error) {
    console.error("Preview demo could not initialize:", error);
    const app = $("adminApp");
    const gate = $("loginGate");
    if (gate) gate.hidden = true;
    if (app) {
      app.hidden = false;
      const main = app.querySelector(".admin-main");
      if (main) main.innerHTML = '<section class="panel"><h2>Preview Admin</h2><p>The demo interface hit an initialization error. Reload this page once. No live store data was accessed.</p></section>';
    }
  }

  function initRealAdmin() {
  const $ = (id) => document.getElementById(id);
  const state = { user:null, products:[], orders:[], categories:[], orderItems:[] };
  const money = value => "৳ " + new Intl.NumberFormat("en-BD",{maximumFractionDigits:0}).format(Number(value)||0);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const say = message => { $("notice").textContent = message || ""; };
  const fail = (box,error) => { box.textContent = error?.message || String(error); };
  const slug = value => String(value||"").trim().toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const parseOptions = value => [...new Set(String(value||"").split(",").map(v=>v.trim()).filter(Boolean))];
  const formatOptions = value => Array.isArray(value) ? value.join(", ") : "";
  const fallbackCategories = ["Clothing","T-Shirts","Shirts","Hoodies","Pants","Footwear","Accessories"];
  const date = value => value ? new Date(value).toLocaleDateString("en-BD",{day:"2-digit",month:"short",year:"numeric"}) : "—";

  function showLogin(message="") {
    $("adminApp").hidden = true; $("loginGate").hidden = false; $("loginStatus").textContent = message;
  }
  function showApp() {
    $("loginGate").hidden = true; $("adminApp").hidden = false;
    $("adminIdentity").textContent = state.user?.email || "ADMIN";
  }
  async function isAdmin() {
    const {data:{user},error} = await supabaseClient.auth.getUser();
    if(error) throw new Error("Could not verify the login session: " + error.message);
    if(!user) return false;
    const {data,error:adminError} = await supabaseClient.from("admin_users").select("is_admin").eq("user_id",user.id).maybeSingle();
    if(adminError) {
      const detail = adminError.code ? " ["+adminError.code+"]" : "";
      throw new Error("Admin permission check failed"+detail+": "+adminError.message+". Check the Supabase admin_users table access policy; do not disable Row Level Security.");
    }
    if(data?.is_admin !== true) return false;
    state.user=user; return true;
  }
  let demoImageCleanupAttempted = false;
  async function cleanupOldDemoProductImages() {
    if (demoImageCleanupAttempted || !state.user?.id) return;
    demoImageCleanupAttempted = true;
    const folder = state.user.id + "/";
    const oldDemoImages = [
      folder + "1793892668445-Screenshot_2026-11-02-12-55-24-942_com.instagram.android.jpg",
      folder + "1793892773619-Screenshot_2026-11-02-12-55-24-942_com.instagram.android.jpg",
      folder + "1794070137677-Screenshot_2026-11-02-12-55-24-942_com.instagram.android.jpg",
      folder + "1794070237883-Screenshot_2026-11-02-12-55-24-942_com.instagram.android.jpg"
    ];
    const { data, error } = await supabaseClient.storage.from("product-images").remove(oldDemoImages);
    if (error) {
      demoImageCleanupAttempted = false;
      say("Gallery screenshots could not be removed: " + error.message);
      return;
    }
    const removed = Array.isArray(data) ? data.length : 0;
    if (removed > 0) say(removed + " gallery screenshot(s) removed. MAN MODE logo and banner were preserved.");
  }
  async function guard() {
    try {
      if(!(await isAdmin())) { showLogin("This account is not listed as an administrator. Sign in with the authorized admin account."); return false; }
      showApp(); await refreshAll(); return true;
    } catch(error) {
      showLogin(error.message);
      return false;
    }
  }
  $("loginForm").addEventListener("submit",async e=>{
    e.preventDefault(); const btn=e.submitter; btn.disabled=true; $("loginStatus").textContent="Signing in…";
    try {
      const {error}=await supabaseClient.auth.signInWithPassword({email:$("adminEmail").value.trim(),password:$("adminPassword").value});
      if(error) throw error;
      if(!(await isAdmin())) { await supabaseClient.auth.signOut(); throw new Error("This account is not registered as an administrator."); }
      showApp(); $("loginStatus").textContent=""; await refreshAll(); await cleanupOldDemoProductImages();
    } catch(error) { $("loginStatus").textContent=error.message; }
    finally { btn.disabled=false; }
  });
  $("logoutBtn").addEventListener("click",async()=>{await supabaseClient.auth.signOut();state.user=null;showLogin("You have signed out.");});
  supabaseClient.auth.onAuthStateChange((_event,session)=>{ if(!session) showLogin(); });

  function go(view) {
    document.querySelectorAll(".side-nav [data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
    document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+view));
    $("pageTitle").textContent=({overview:"Overview",products:"Products",orders:"Orders",categories:"Categories",settings:"Website design"})[view]||"Overview";
    if(view==="products") renderProducts(); if(view==="orders") renderOrders(); if(view==="categories") renderCategories(); if(view==="settings") loadThemeSettings();
  }
  document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));

  async function refreshAll() {
    say("Refreshing store data…");
    const errors = [];
    try {
      const [p,o,c,oi] = await Promise.all([
        supabaseClient.from("products").select("*").order("created_at",{ascending:false}),
        supabaseClient.rpc("admin_list_orders"),
        supabaseClient.from("categories").select("*").order("name"),
        supabaseClient.rpc("admin_list_order_items")
      ]);

      if (p.error) { errors.push("Products: " + p.error.message); state.products=[]; }
      else state.products = p.data || [];

      if (o.error) { errors.push("Orders: " + o.error.message); state.orders=[]; }
      else state.orders = o.data || [];

      if (c.error) { errors.push("Categories: " + c.error.message); state.categories=[]; }
      else state.categories = c.data || [];

      if (oi.error) { errors.push("Order items: " + oi.error.message); state.orderItems=[]; }
      else state.orderItems = oi.data || [];

      renderOverview();
      renderProducts();
      renderOrders();
      renderCategories();
      fillCategoryOptions();

      if (errors.length) {
        say("Partial data loaded. " + state.orders.length + " orders loaded. " + errors.join(" | "));
      } else {
        say("Store data updated. " + state.orders.length + " orders loaded.");
      }
    } catch(error) {
      say("Refresh failed: " + (error?.message || String(error)));
    }
  }
  $("refreshBtn").addEventListener("click",refreshAll); $("ordersRefresh").addEventListener("click",refreshAll);

  function renderOverview() {
    $("statProducts").textContent=state.products.length;
    $("statActive").textContent=state.products.filter(p=>p.active).length;
    $("statStock").textContent=state.products.filter(p=>Number(p.stock||0)<=5).length;
    $("statOrders").textContent=state.orders.length;
    const recent=state.orders.slice(0,6);
    $("recentOrders").innerHTML=recent.length?'<table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>TOTAL</th><th>STATUS</th><th>DATE</th></tr></thead><tbody>'+recent.map(o=>'<tr><td>#'+esc(String(o.id).slice(0,8))+'</td><td>'+esc(o.customer_name)+'</td><td>'+money(o.total_amount)+'</td><td><span class="pill">'+esc(o.status||"pending")+'</span></td><td>'+date(o.created_at)+'</td></tr>').join("")+'</tbody></table>':'<p class="empty">No orders have been placed yet.</p>';
  }
  function fillCategoryOptions() {
    const values=[...new Set([...state.categories.filter(c=>c.active!==false).map(c=>c.name),...fallbackCategories])];
    $("productCategory").innerHTML='<option value="">Choose category</option>'+values.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("");
  }
  function renderProducts() {
    const q=$("productSearch").value.toLowerCase(),filter=$("productFilter").value;
    const rows=state.products.filter(p=>(String(p.name||"").toLowerCase().includes(q)||String(p.category||"").toLowerCase().includes(q))&&(filter==="all"||(filter==="active"&&p.active)||(filter==="inactive"&&!p.active)||(filter==="low"&&Number(p.stock||0)<=5)));
    $("productsTable").innerHTML=rows.length?'<table><thead><tr><th>PRODUCT</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>'+rows.map(p=>'<tr><td><div class="product-cell"><img src="'+esc(p.image_url||"https://placehold.co/80x100/222/ddd?text=MM")+'" alt=""><div><strong>'+esc(p.name)+'</strong><br><span class="muted">'+esc(p.category||"Uncategorised")+'</span></div></div></td><td>'+money(p.price)+'</td><td>'+Number(p.stock||0)+'</td><td><span class="pill '+(p.active?"":"off")+'">'+(p.active?"ACTIVE":"HIDDEN")+'</span></td><td><button class="btn" data-edit="'+esc(p.id)+'">Edit</button> <button class="btn" data-toggle="'+esc(p.id)+'">'+(p.active?"Hide":"Publish")+'</button> <button class="btn danger" data-delete="'+esc(p.id)+'">Delete</button></td></tr>').join("")+'</tbody></table>':'<p class="empty">No products match this filter.</p>';
    $("productsTable").querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>editProduct(b.dataset.edit)));
    $("productsTable").querySelectorAll("[data-toggle]").forEach(b=>b.addEventListener("click",()=>toggleProduct(b.dataset.toggle)));
    $("productsTable").querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>deleteProduct(b.dataset.delete)));
  }
  $("productSearch").addEventListener("input",renderProducts); $("productFilter").addEventListener("change",renderProducts);
  function resetProductForm() {
    $("productForm").reset(); $("productId").value=""; $("productStock").value=0; $("productRailImage").value=""; $("productSizes").value=""; $("productColors").value=""; $("productActive").checked=true;
    $("productEditorTitle").textContent="Add product"; $("saveProductBtn").textContent="Save product"; $("productStatus").textContent="";
  }
  $("newProductBtn").addEventListener("click",()=>{$("productEditor").hidden=false;resetProductForm();$("productEditor").scrollIntoView({behavior:"smooth"});});
  $("cancelProductBtn").addEventListener("click",()=>{$("productEditor").hidden=true;resetProductForm();});
  function editProduct(id) {
    const p=state.products.find(x=>x.id===id); if(!p)return;
    $("productEditor").hidden=false; $("productEditorTitle").textContent="Edit product"; $("saveProductBtn").textContent="Update product";
    $("productId").value=p.id; $("productName").value=p.name||""; fillCategoryOptions(); $("productCategory").value=p.category||"";
    $("productPrice").value=p.price??""; $("oldPrice").value=p.old_price??""; $("productStock").value=p.stock??0;
    $("productDescription").value=p.description||""; $("productSizes").value=formatOptions(p.sizes); $("productColors").value=formatOptions(p.colors); $("productFeatured").checked=!!p.featured; $("productActive").checked=p.active!==false;
    $("productStatus").textContent="Choose a new image only if you want to replace the current one.";
    $("productEditor").scrollIntoView({behavior:"smooth"});
  }
  async function removeProductBackground(imageUrl) {
    if(!imageUrl) return null;
    const {data:{session}}=await supabaseClient.auth.getSession();
    if(!session?.access_token) throw new Error("Admin session expired. Sign in again.");
    const response=await fetch("/api/remove-background",{
      method:"POST",
      headers:{"Content-Type":"application/json","Authorization":"Bearer "+session.access_token},
      body:JSON.stringify({imageUrl})
    });
    if(!response.ok) {
      let message="AI background removal failed.";
      try { const detail=await response.json(); message=detail.error||message; } catch {}
      throw new Error(message);
    }
    const blob=await response.blob();
    const originalName=String(imageUrl).split("?")[0].split("/").pop()?.replace(/\.[^.]+$/,"")||"product";
    return new File([blob],originalName+"-transparent.png",{type:"image/png"});
  }
  async function uploadImage(file) {
    if(!file) return null;
    if(!file.type.startsWith("image/")) throw new Error("Please select a valid image file.");
    if(file.size>8*1024*1024) throw new Error("Image must be smaller than 8 MB.");
    const path=state.user.id+"/"+Date.now()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
    const {error}=await supabaseClient.storage.from("product-images").upload(path,file,{upsert:false});
    if(error) throw error;
    return supabaseClient.storage.from("product-images").getPublicUrl(path).data.publicUrl;
  }
  $("productForm").addEventListener("submit",async e=>{
    e.preventDefault(); const btn=$("saveProductBtn"); btn.disabled=true; $("productStatus").textContent="Saving product…";
    try {
      if(!(await isAdmin())) throw new Error("Admin session expired. Please sign in again.");
      const id=$("productId").value, old=state.products.find(p=>p.id===id);
      const sourceFile=$("productImage").files[0];
      const manualRailFile=$("productRailImage").files[0];
      $("productStatus").textContent="Uploading original product photo…";
      const uploaded=await uploadImage(sourceFile);
      $("productStatus").textContent="AI is removing the product background…";
      const generatedRailFile=manualRailFile?null:(uploaded?await removeProductBackground(uploaded):null);
      const railUploaded=await uploadImage(manualRailFile||generatedRailFile);
      const record={name:$("productName").value.trim(),category:$("productCategory").value,price:Number($("productPrice").value),old_price:$("oldPrice").value?Number($("oldPrice").value):null,stock:Number($("productStock").value),description:$("productDescription").value.trim(),sizes:parseOptions($("productSizes").value),colors:parseOptions($("productColors").value),featured:$("productFeatured").checked,active:$("productActive").checked,image_url:uploaded||old?.image_url||null,rail_image_url:railUploaded||old?.rail_image_url||null};
      const result=id?await supabaseClient.from("products").update(record).eq("id",id):await supabaseClient.from("products").insert(record);
      if(result.error) throw result.error;
      $("productStatus").textContent=id?"Product updated successfully.":"Product added successfully.";
      resetProductForm(); $("productEditor").hidden=true; await refreshAll();
    } catch(error) { fail($("productStatus"),error); }
    finally {btn.disabled=false;}
  });
  async function toggleProduct(id) {
    const p=state.products.find(x=>x.id===id); if(!p)return;
    const {error}=await supabaseClient.from("products").update({active:!p.active}).eq("id",id);
    if(error) say(error.message); else {say("Product visibility updated.");await refreshAll();}
  }
  async function deleteProduct(id) {
    const p=state.products.find(x=>x.id===id); if(!p||!confirm('Delete "'+p.name+'" permanently?'))return;
    const {error}=await supabaseClient.from("products").delete().eq("id",id);
    if(error) say("Could not delete product: "+error.message); else {say("Product deleted.");await refreshAll();}
  }

  function renderOrders() {
    const q=$("orderSearch").value.toLowerCase(),filter=$("orderFilter").value;
    const rows=state.orders.filter(o=>(filter==="all"||String(o.status||"pending")===filter)&&[o.customer_name,o.phone,o.id].some(v=>String(v||"").toLowerCase().includes(q)));
    const body=rows.map(o=>{
      const lines=state.orderItems.filter(i=>i.order_id===o.id).map(i=>esc(i.product_name)+" × "+i.quantity+((i.selected_size||i.selected_color)?" ("+[i.selected_size?"Size: "+esc(i.selected_size):"",i.selected_color?"Color: "+esc(i.selected_color):""].filter(Boolean).join(" · ")+")":"")).join(", ");
      const status=["pending","confirmed","processing","shipped","delivered","cancelled"].map(s=>`<option value="${s}" ${String(o.status||"pending")===s?"selected":""}>${s.toUpperCase()}</option>`).join("");
      return `<tr><td><strong>#${esc(String(o.id).slice(0,8))}</strong><br><span class="muted">${esc(o.district||"")}</span></td><td>${esc(o.customer_name)}<br><span class="muted">${esc(o.address||"")}</span><br><span class="muted">${lines}</span></td><td>${esc(o.phone)}</td><td>${money(o.total_amount)}<br><span class="muted">Delivery: ${money(o.shipping_fee||0)}</span><br><span class="muted">Advance: ${money(o.advance_amount||0)} · Due at delivery: ${money(Math.max(0,Number(o.total_amount||0)-Number(o.advance_amount||0)))}</span><br><span class="muted">Method: ${esc(o.payment_method||"cash_on_delivery")}</span></td><td>${date(o.created_at)}</td><td><select data-order-status="${esc(o.id)}">${status}</select></td></tr>`;
    }).join("");
    $("ordersTable").innerHTML=rows.length?`<table><thead><tr><th>ORDER</th><th>CUSTOMER / ITEMS</th><th>PHONE</th><th>TOTAL</th><th>DATE</th><th>STATUS</th></tr></thead><tbody>${body}</tbody></table>`:'<p class="empty">No orders found. New customer orders will appear here.</p>';
    $("ordersTable").querySelectorAll("[data-order-status]").forEach(sel=>sel.addEventListener("change",async()=>{
      const {error}=await supabaseClient.from("orders").update({status:sel.value}).eq("id",sel.dataset.orderStatus);
      if(error){say("Order update failed: "+error.message);await refreshAll();}else{say("Order status updated.");await refreshAll();}
    }));
  }
  $("orderSearch").addEventListener("input",renderOrders); $("orderFilter").addEventListener("change",renderOrders);

  function renderCategories() {
    $("categoriesTable").innerHTML=state.categories.length?'<table><thead><tr><th>CATEGORY</th><th>SLUG</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>'+state.categories.map(c=>'<tr><td><strong>'+esc(c.name)+'</strong></td><td>'+esc(c.slug)+'</td><td><span class="pill '+(c.active?"":"off")+'">'+(c.active?"ACTIVE":"HIDDEN")+'</span></td><td><button class="btn" data-cat-toggle="'+esc(c.id)+'">'+(c.active?"Hide":"Activate")+'</button></td></tr>').join("")+'</tbody></table>':'<p class="empty">No custom categories yet. You can add one above; the built-in shop categories remain available.</p>';
    $("categoriesTable").querySelectorAll("[data-cat-toggle]").forEach(b=>b.addEventListener("click",async()=>{
      const c=state.categories.find(x=>x.id===b.dataset.catToggle);if(!c)return;
      const {error}=await supabaseClient.from("categories").update({active:!c.active}).eq("id",c.id);
      if(error)say(error.message);else await refreshAll();
    }));
  }
  $("categoryForm").addEventListener("submit",async e=>{
    e.preventDefault(); const name=$("categoryName").value.trim(),key=slug(name);
    if(!key){say("Enter a valid category name.");return;}
    const {error}=await supabaseClient.from("categories").insert({name,slug:key,active:true});
    if(error)say("Could not add category: "+error.message);else{$("categoryName").value="";say("Category added.");await refreshAll();}
  });

  const defaultTheme = {
    logoText:"MAN MODE", logoUrl:"", bannerUrl:"",
    announcement:"A NEW POINT OF VIEW ON EVERYDAY STYLE",
    eyebrow:"THE MAN MODE EDIT · 2026", heroTitle:"OWN YOUR", heroHighlight:"IDENTITY.",
    heroCopy:"A considered collection for the way you move through the world. Simple choices. Strong presence.",
    buttonText:"DISCOVER THE COLLECTION",
    railKicker:"THE MAN MODE EDIT",railTitle:"ON THE RAIL.",railCopy:"Everyday essentials, selected with intention.",railAutoSlideSeconds:4.2,railItems:[{"name":"The Velle Signature Shirt","price":"৳ 1,600","image":"demo:garment-1","sizes":["M","L","XL"]},{"name":"The Checkered Shirt","price":"৳ 2,000","image":"demo:garment-2","sizes":["M","L","XL"]},{"name":"Evyan | Embroidered Shirt","price":"৳ 2,000","image":"demo:garment-3","sizes":["M","L","XL"]},{"name":"Ornate | Shacket","price":"৳ 1,500","image":"demo:garment-4","sizes":["S","M","L","XL"]},{"name":"Amaya | Embroidered Shacket","price":"৳ 1,900","image":"demo:garment-1","sizes":["S","M","L","XL"]},{"name":"Bellagio | Knit Polo","price":"৳ 1,500","image":"demo:garment-6","sizes":["S","M","L","XL"]},{"name":"Azure | Embroidered Shirt","price":"৳ 2,000","image":"demo:garment-7","sizes":["M","L","XL"]}],
    reviewsTitle:"WORN & LOVED.",reviews:[],
    preset:"white",colors:{bg:"#ffffff",surface:"#ffffff",text:"#111111",muted:"#666666",accent:"#111111"},
    sections:{announcement:true,showcase:true,hero:true,categories:true,products:true,rail:true,reviews:true,about:true,contact:true,footer:true},contact:{whatsapp:"",email:"",phone:"",address:"",instagram:"",facebook:""}
  };
  let themeDraft = JSON.parse(JSON.stringify(defaultTheme));
  const themeVal = id => $(id).value.trim();
  async function loadThemeSettings(){
    $("themeStatus").textContent="Loading saved website settings…";
    try{
      const [{data,error},{data:checkoutData,error:checkoutError}]=await Promise.all([supabaseClient.from("site_settings").select("value").eq("key","active_theme").maybeSingle(),supabaseClient.from("site_settings").select("value").eq("key","checkout_settings").maybeSingle()]);
      if(error) throw error; if(checkoutError) throw checkoutError;
      const checkout=checkoutData?.value||{}; $("insideChattogramFee").value=checkout.inside_chattogram_fee??70; $("outsideChattogramFee").value=checkout.outside_chattogram_fee??150; $("deliveryNote").value=checkout.delivery_note||""; $("deliveryAdvanceAmount").value=checkout.delivery_advance_amount??100; $("bkashEnabled").checked=checkout.bkash_enabled===true; $("bkashNumber").value=checkout.bkash_number||""; $("bkashInstruction").value=checkout.bkash_instruction||"Send Money and use your Order ID as reference. The store will verify payment manually."; $("codEnabled").checked=checkout.cod_enabled!==false;
      themeDraft={...defaultTheme,...(data?.value||{}),logoUrl:(data?.value?.logoUrl||data?.value?.logo||""),bannerUrl:(data?.value?.bannerUrl||""),colors:{...defaultTheme.colors,...(data?.value?.colors||{}),bg:"#ffffff",surface:"#ffffff",text:"#111111",muted:"#666666",accent:"#111111"},sections:{...defaultTheme.sections,...(data?.value?.sections||{})},reviews:Array.isArray(data?.value?.reviews)?data.value.reviews:defaultTheme.reviews,contact:{...defaultTheme.contact,...(data?.value?.contact||{})}};
      const set=(id,v)=>{if($(id)) $(id).value=v??"";};
      set("themeLogoText",themeDraft.logoText);set("themeAnnouncement",themeDraft.announcement);set("themeEyebrow",themeDraft.eyebrow);
      set("themeHeroTitle",themeDraft.heroTitle);set("themeHeroHighlight",themeDraft.heroHighlight);set("themeHeroCopy",themeDraft.heroCopy);set("themeButtonText",themeDraft.buttonText);set("themeRailKicker",themeDraft.railKicker);set("themeRailTitle",themeDraft.railTitle);set("themeRailCopy",themeDraft.railCopy);set("railAutoSlideSeconds",themeDraft.railAutoSlideSeconds??4.2);set("railItemsJson",JSON.stringify(themeDraft.railItems||[],null,2));set("themeReviewsTitle",themeDraft.reviewsTitle);[1,2,3].forEach(i=>{const r=themeDraft.reviews[i-1]||{};set("reviewName"+i,r.name||"");set("reviewText"+i,r.text||"");});set("contactWhatsApp",themeDraft.contact.whatsapp);set("contactEmail",themeDraft.contact.email);set("contactPhone",themeDraft.contact.phone);set("contactAddress",themeDraft.contact.address);set("contactInstagram",themeDraft.contact.instagram);set("contactFacebook",themeDraft.contact.facebook);
      set("themeAccent",themeDraft.colors.accent);set("themeBg",themeDraft.colors.bg);set("themeSurface",themeDraft.colors.surface);set("themeText",themeDraft.colors.text);set("themeMuted",themeDraft.colors.muted);set("themePreset",themeDraft.preset);
      ["Announcement","Showcase","Hero","Categories","Products","Rail","Reviews","About","Contact","Footer"].forEach(n=>{const key=n.toLowerCase();$("toggle"+n).checked=themeDraft.sections[key]!==false;});
      $("themeStatus").textContent="Saved settings loaded. Edit and publish when ready.";
    }catch(e){$("themeStatus").textContent="Could not load settings: "+e.message;}
  }
  async function uploadThemeAsset(file,label){
    if(!file)return null;
    if(!file.type.startsWith("image/"))throw new Error(label+" must be an image file.");
    if(file.size>6*1024*1024)throw new Error(label+" must be smaller than 6 MB.");
    const ext=(file.name.split(".").pop()||"jpg").replace(/[^a-z0-9]/gi,"").toLowerCase();
    const path=state.user.id+"/site-"+label.toLowerCase()+"-"+Date.now()+"."+ext;
    const {error}=await supabaseClient.storage.from("product-images").upload(path,file,{upsert:false});
    if(error)throw error;
    return supabaseClient.storage.from("product-images").getPublicUrl(path).data.publicUrl;
  }
  $("siteSettingsForm").addEventListener("submit",async e=>{
    e.preventDefault();const btn=$("saveThemeBtn");btn.disabled=true;$("themeStatus").textContent="Uploading assets and publishing settings…";
    try{
      if(!(await isAdmin()))throw new Error("Admin session expired. Sign in again.");
      const logo=await uploadThemeAsset($("themeLogoFile").files[0],"logo");
      const banner=await uploadThemeAsset($("themeBannerFile").files[0],"banner");
      themeDraft={...themeDraft,logoText:themeVal("themeLogoText")||"MAN MODE",logoUrl:logo||themeDraft.logoUrl||"",bannerUrl:banner||themeDraft.bannerUrl||"",
        railKicker:themeVal("themeRailKicker"),railTitle:themeVal("themeRailTitle"),railCopy:themeVal("themeRailCopy"),railAutoSlideSeconds:Math.max(2,Math.min(20,Number(themeVal("railAutoSlideSeconds"))||4.2)),railItems:(()=>{try{const v=JSON.parse(themeVal("railItemsJson")||"[]");if(!Array.isArray(v))throw new Error("Rail products must be a JSON array.");return v;}catch(e){throw new Error("ON THE RAIL products JSON is invalid: "+e.message);}})(),reviewsTitle:themeVal("themeReviewsTitle"),reviews:[1,2,3].map(i=>({name:themeVal("reviewName"+i),text:themeVal("reviewText"+i)})),
        announcement:themeVal("themeAnnouncement"),eyebrow:themeVal("themeEyebrow"),heroTitle:themeVal("themeHeroTitle"),heroHighlight:themeVal("themeHeroHighlight"),
        heroCopy:themeVal("themeHeroCopy"),buttonText:themeVal("themeButtonText"),preset:themeVal("themePreset"),
        colors:{accent:"#111111",bg:"#ffffff",surface:"#ffffff",text:"#111111",muted:"#666666"},
        sections:{announcement:$("toggleAnnouncement").checked,showcase:$("toggleShowcase").checked,hero:$("toggleHero").checked,categories:$("toggleCategories").checked,products:$("toggleProducts").checked,rail:$("toggleRail").checked,reviews:$("toggleReviews").checked,about:$("toggleAbout").checked,contact:$("toggleContact").checked,footer:$("toggleFooter").checked},contact:{whatsapp:themeVal("contactWhatsApp"),email:themeVal("contactEmail"),phone:themeVal("contactPhone"),address:themeVal("contactAddress"),instagram:themeVal("contactInstagram"),facebook:themeVal("contactFacebook")}};
      const [{error},{error:checkoutSaveError}]=await Promise.all([supabaseClient.from("site_settings").upsert({key:"active_theme",value:themeDraft,updated_at:new Date().toISOString()},{onConflict:"key"}),supabaseClient.from("site_settings").upsert({key:"checkout_settings",value:{inside_chattogram_fee:Math.max(0,Number(themeVal("insideChattogramFee"))||70),outside_chattogram_fee:Math.max(0,Number(themeVal("outsideChattogramFee"))||150),delivery_note:themeVal("deliveryNote"),delivery_advance_amount:Math.max(0,Number(themeVal("deliveryAdvanceAmount"))||0),bkash_enabled:false,bkash_number:themeVal("bkashNumber"),bkash_instruction:themeVal("bkashInstruction"),cod_enabled:$("codEnabled").checked},updated_at:new Date().toISOString()},{onConflict:"key"})]);
      if(error)throw error; if(checkoutSaveError)throw checkoutSaveError;
      $("themeLogoFile").value="";$("themeBannerFile").value="";
      $("themeStatus").textContent="Published successfully. Open the live website and refresh to see your changes.";
      say("Website design settings published.");
    }catch(err){$("themeStatus").textContent="Save failed: "+err.message;}
    finally{btn.disabled=false;}
  });
  // Independent image libraries for the three homepage areas.
  const managerDefs=[
    {key:"hero_banner_assets",input:"heroManagerFiles",button:"heroManagerUpload",list:"heroManagerList",label:"hero"},
    {key:"on_the_rail_assets",input:"railManagerFiles",button:"railManagerUpload",list:"railManagerList",label:"rail"},
    {key:"product_grid_assets",input:"gridManagerFiles",button:"gridManagerUpload",list:"gridManagerList",label:"grid"}
  ];
  const managerAssets={};
  async function loadManagerAssets(def){
    const {data,error}=await supabaseClient.from("site_settings").select("value").eq("key",def.key).maybeSingle();
    if(error)throw error;
    managerAssets[def.key]=Array.isArray(data?.value)?data.value:[];
    renderManagerAssets(def);
  }
  function renderManagerAssets(def){
    const items=managerAssets[def.key]||[];
    $(def.list).innerHTML=items.length?items.map((item,index)=>'<div style="display:flex;align-items:center;gap:10px;margin:8px 0"><img src="'+esc(item.url)+'" alt="" style="width:58px;height:58px;object-fit:cover;border:1px solid #ddd"><span style="flex:1;min-width:0;overflow-wrap:anywhere">'+esc(item.name||("Image "+(index+1)))+'</span><button class="btn" type="button" data-manager-delete="'+index+'" data-manager-key="'+def.key+'">Remove</button></div>').join(""):'No images uploaded yet.';
    $(def.list).querySelectorAll("[data-manager-delete]").forEach(button=>button.addEventListener("click",async()=>{
      const key=button.dataset.managerKey,items=managerAssets[key]||[];
      items.splice(Number(button.dataset.managerDelete),1);
      const {error}=await supabaseClient.from("site_settings").upsert({key,value:items,updated_at:new Date().toISOString()},{onConflict:"key"});
      if(error){say("Could not remove image: "+error.message);return;}
      managerAssets[key]=items;renderManagerAssets(def);say("Image removed from this manager.");
    }));
  }
  for(const def of managerDefs){
    $(def.button).addEventListener("click",async()=>{
      const files=Array.from($(def.input).files||[]);if(!files.length){say("Choose one or more images first.");return;}
      const button=$(def.button);button.disabled=true;
      try{
        if(!(await isAdmin()))throw new Error("Admin session expired. Sign in again.");
        const next=[...(managerAssets[def.key]||[])];
        for(const file of files){
          if(!file.type.startsWith("image/"))throw new Error(file.name+" is not an image.");
          if(file.size>6*1024*1024)throw new Error(file.name+" exceeds the 6 MB limit.");
          const ext=(file.name.split(".").pop()||"jpg").replace(/[^a-z0-9]/gi,"").toLowerCase();
          const path=state.user.id+"/"+def.label+"-manager-"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"."+ext;
          const {error}=await supabaseClient.storage.from("product-images").upload(path,file,{upsert:false});if(error)throw error;
          const url=supabaseClient.storage.from("product-images").getPublicUrl(path).data.publicUrl;
          next.push({name:file.name,url});
        }
        const {error}=await supabaseClient.from("site_settings").upsert({key:def.key,value:next,updated_at:new Date().toISOString()},{onConflict:"key"});
        if(error)throw error;
        managerAssets[def.key]=next;$(def.input).value="";renderManagerAssets(def);say("Images saved in "+def.label+" manager.");
      }catch(error){say("Upload failed: "+error.message);}
      finally{button.disabled=false;}
    });
    loadManagerAssets(def).catch(error=>{$(def.list).textContent="Could not load images: "+error.message;});
  }
  $("reloadSettingsBtn").addEventListener("click",loadThemeSettings);
  $("resetThemeBtn").addEventListener("click",()=>{themeDraft=JSON.parse(JSON.stringify(defaultTheme));$("themeLogoFile").value="";$("themeBannerFile").value="";loadThemeSettingsFromDefault();});
  function loadThemeSettingsFromDefault(){
    const d=defaultTheme;const set=(id,v)=>$(id).value=v;
    set("themeLogoText",d.logoText);set("themeAnnouncement",d.announcement);set("themeEyebrow",d.eyebrow);set("themeHeroTitle",d.heroTitle);set("themeHeroHighlight",d.heroHighlight);set("themeHeroCopy",d.heroCopy);set("themeButtonText",d.buttonText);set("themeRailKicker",d.railKicker);set("themeRailTitle",d.railTitle);set("themeRailCopy",d.railCopy);set("railAutoSlideSeconds",d.railAutoSlideSeconds??4.2);set("railItemsJson",JSON.stringify(d.railItems||[],null,2));set("themeReviewsTitle",d.reviewsTitle);[1,2,3].forEach(i=>{const r=d.reviews[i-1]||{};set("reviewName"+i,r.name||"");set("reviewText"+i,r.text||"");});set("contactWhatsApp",d.contact.whatsapp);set("contactEmail",d.contact.email);set("contactPhone",d.contact.phone);set("contactAddress",d.contact.address);set("contactInstagram",d.contact.instagram);set("contactFacebook",d.contact.facebook);
    set("themeAccent",d.colors.accent);set("themeBg",d.colors.bg);set("themeSurface",d.colors.surface);set("themeText",d.colors.text);set("themeMuted",d.colors.muted);set("themePreset",d.preset);
    Object.keys(d.sections).forEach(k=>$("toggle"+k[0].toUpperCase()+k.slice(1)).checked=d.sections[k]);
    $("themeStatus").textContent="Defaults loaded in the editor. Press SAVE & PUBLISH to apply them.";
  }

  // Always require an explicit admin sign-in when this page is opened.
  // A previously persisted Supabase session must not bypass the login screen.
  showLogin();
}  }
})();