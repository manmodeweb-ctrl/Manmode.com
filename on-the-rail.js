/* MAN MODE ON THE RAIL — admin-managed products with a proper wire-hanger silhouette. */
document.addEventListener("DOMContentLoaded", async () => {
  const section=document.querySelector("[data-on-rail]"),viewport=document.querySelector("[data-rail-viewport]"),track=document.querySelector("[data-rail-track]");
  if(!section||!viewport||!track)return;
  const $=s=>section.querySelector(s),money=v=>typeof v==="number"?"৳ "+new Intl.NumberFormat("en-BD",{maximumFractionDigits:0}).format(v):String(v||"");
  let timer=null,resumeTimer=null,focusTimer=null,items=[];
  try{
    if(typeof supabaseClient!=="undefined"){
      const [{data:settings},{data:products}]=await Promise.all([
        supabaseClient.from("site_settings").select("value").eq("key","active_theme").maybeSingle(),
        supabaseClient.from("products").select("id,name,price,image_url,rail_image_url,sizes,active").eq("active",true).order("created_at",{ascending:false})
      ]);
      const theme=settings?.value||{};
      if(theme.sections?.rail===false){section.hidden=true;return;}
      if(theme.railTitle)$("[data-rail-title]").textContent=theme.railTitle;
      if(theme.railKicker)$("[data-rail-kicker]").textContent=theme.railKicker;
      if(theme.railCopy)$("[data-rail-copy]").textContent=theme.railCopy;
      items=Array.isArray(products)?products.filter(p=>p.image_url).map(p=>({...p,image:p.rail_image_url||p.image_url,url:"product-detail.html?id="+encodeURIComponent(p.id)})):[];
    }
  }catch(e){console.warn("ON THE RAIL could not load saved products",e);}
  const hangerMarkup='<svg viewBox="0 0 180 112" role="presentation" aria-hidden="true"><path d="M90 5 C76 5 78 28 88 32 C92 34 96 29 94 24 C92 20 88 21 87 24"/><path d="M90 33 L13 91 Q90 105 167 91 L90 33"/><path class="hanger-highlight" d="M90 7 C80 8 81 25 88 29 M90 37 L20 89 M90 37 L160 89"/></svg>';
  const cards=()=>[...track.querySelectorAll(".rail-item")];
  const currentIndex=()=>{const list=cards();if(!list.length)return 0;const center=viewport.scrollLeft+viewport.clientWidth/2;return list.reduce((best,el,i)=>Math.abs(el.offsetLeft+el.offsetWidth/2-center)<Math.abs(list[best].offsetLeft+list[best].offsetWidth/2-center)?i:best,0);};
  const updateCount=()=>{
    const list=cards(),active=currentIndex();
    list.forEach((card,i)=>{
      card.classList.toggle("is-active",i===active);
      card.classList.toggle("is-before",i<active);
      card.classList.toggle("is-after",i>active);
      if(i===active)card.setAttribute("aria-current","true");else card.removeAttribute("aria-current");
    });
    $("[data-rail-count]").textContent=String(active+1).padStart(2,"0")+" / "+String(list.length).padStart(2,"0");
  };
  const render=()=>{
    track.replaceChildren();
    if(!items.length){const empty=document.createElement("p");empty.className="rail-empty";empty.textContent="No active products yet. Add a product in Admin to display it here.";track.append(empty);updateCount();return;}
    items.forEach((p,i)=>{
      const card=document.createElement("article");card.className="rail-item";
      const hanger=document.createElement("div");hanger.className="rail-hanger";hanger.setAttribute("aria-hidden","true");hanger.innerHTML=hangerMarkup;
      const garment=document.createElement("a");garment.className="rail-garment";garment.href=p.url||"products.html";
      const img=document.createElement("img");img.loading=i<3?"eager":"lazy";img.decoding="async";img.src=p.image;img.alt=p.name||"Hanging garment";img.onerror=()=>{card.remove();updateCount();};garment.append(img);
      const info=document.createElement("div");info.className="rail-product-info";
      const name=document.createElement("h3");name.textContent=p.name||"MAN MODE";
      const price=document.createElement("div");price.className="rail-price";price.textContent=money(p.price);
      const sizes=document.createElement("div");sizes.className="rail-sizes";
      (Array.isArray(p.sizes)?p.sizes:String(p.sizes||"").split(",").map(x=>x.trim()).filter(Boolean)).forEach(size=>{const tag=document.createElement("span");tag.className="rail-size";tag.textContent=size;sizes.append(tag);});
      const link=document.createElement("a");link.className="rail-view-link";link.href=p.url||"products.html";link.textContent="SELECT OPTIONS";
      info.append(name,price,sizes,link);card.append(hanger,garment,info);track.append(card);
    });updateCount();
  };
  // Keep the focused card fixed while the rail is moving. Reassigning the active
  // class on every scroll frame makes the scale/3D transform jump between cards.
  const settleFocus=()=>{clearTimeout(focusTimer);focusTimer=setTimeout(updateCount,160);};
  const go=i=>{const list=cards();if(!list.length)return;const next=(i+list.length)%list.length;viewport.scrollTo({left:list[next].offsetLeft+list[next].offsetWidth/2-viewport.clientWidth/2,behavior:"smooth"});settleFocus();};
  const stop=()=>{clearInterval(timer);timer=null;};
  const start=()=>{stop();if(items.length<2||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;timer=setInterval(()=>go(currentIndex()+1),Math.max(2,Math.min(20,Number(window.__MAN_MODE_RAIL_INTERVAL||4.5)))*1000);};
  const pause=()=>{stop();clearTimeout(resumeTimer);resumeTimer=setTimeout(start,6500);};
  render();
  try{const {data}=await supabaseClient.from("site_settings").select("value").eq("key","active_theme").maybeSingle();window.__MAN_MODE_RAIL_INTERVAL=Number(data?.value?.railAutoSlideSeconds)||4.5;}catch{}
  $("[data-rail-prev]").addEventListener("click",()=>{pause();go(currentIndex()-1);});
  $("[data-rail-next]").addEventListener("click",()=>{pause();go(currentIndex()+1);});
  viewport.addEventListener("pointerdown",pause,{passive:true});viewport.addEventListener("wheel",pause,{passive:true});viewport.addEventListener("scroll",settleFocus,{passive:true});
  viewport.addEventListener("scrollend",()=>{clearTimeout(focusTimer);updateCount();},{passive:true});
  window.addEventListener("resize",settleFocus,{passive:true});
  viewport.addEventListener("keydown",e=>{if(e.key==="ArrowRight"){pause();go(currentIndex()+1);}if(e.key==="ArrowLeft"){pause();go(currentIndex()-1);}});
  section.addEventListener("mouseenter",stop);section.addEventListener("mouseleave",start);document.addEventListener("visibilitychange",()=>document.hidden?stop():start());start();
});