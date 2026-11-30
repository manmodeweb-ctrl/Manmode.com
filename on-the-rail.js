/* MAN MODE ON THE RAIL — touch/drag carousel with admin-managed items. */
document.addEventListener("DOMContentLoaded", async () => {
  const section=document.querySelector("[data-on-rail]");
  const viewport=document.querySelector("[data-rail-viewport]");
  const track=document.querySelector("[data-rail-track]");
  if(!section||!viewport||!track)return;
  const $=s=>section.querySelector(s);
  const money=v=>typeof v==="number"?"৳ "+new Intl.NumberFormat("en-BD",{maximumFractionDigits:0}).format(v):String(v||"");
  const safe=(v)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let timer=null,resumeTimer=null,items=[],activeProducts=[];
  try{
    if(typeof supabaseClient!=="undefined"){
      const [{data:settings},{data:products}]=await Promise.all([
        supabaseClient.from("site_settings").select("value").eq("key","active_theme").maybeSingle(),
        supabaseClient.from("products").select("id,name,price,image_url,rail_image_url,sizes,active").eq("active",true).order("created_at",{ascending:false})
      ]);
      const theme=settings?.value||{};
      if(theme.sections?.rail===false){section.hidden=true;return;}
      if(theme.railTitle) $("[data-rail-title]").textContent=theme.railTitle;
      if(theme.railKicker) $("[data-rail-kicker]").textContent=theme.railKicker;
      if(theme.railCopy) $("[data-rail-copy]").textContent=theme.railCopy;
      activeProducts=Array.isArray(products)?products.filter(p=>p.image_url):[];
      // Ignore the previous gallery-image rail configuration: it contained generic
      // gallery photos rather than product records. Prefer real active catalogue items.
      items=activeProducts.map(p=>({...p,image:p.rail_image_url||p.image_url,url:"product-detail.html?id="+encodeURIComponent(p.id)}));
    }
  }catch(e){console.warn("ON THE RAIL could not load saved products",e);}
  const render=()=>{
    track.replaceChildren();
    if(!items.length){
      const empty=document.createElement("p");empty.className="rail-empty";empty.textContent="Products added to the MAN MODE catalogue will appear here.";
      track.append(empty);updateCount();return;
    }
    items.forEach((p,i)=>{
      const card=document.createElement("article");card.className="rail-item";
      const hanger=document.createElement("div");hanger.className="rail-hanger";hanger.setAttribute("aria-hidden","true");
      const garment=document.createElement("a");garment.className="rail-garment";garment.href=p.url||"products.html";
      const img=document.createElement("img");img.loading=i<3?"eager":"lazy";img.src=p.image;img.alt=p.name||"Hanging garment";img.onerror=()=>{card.remove();};
      garment.append(img);
      const info=document.createElement("div");info.className="rail-product-info";
      const name=document.createElement("h3");name.textContent=p.name||"MAN MODE";
      const price=document.createElement("div");price.className="rail-price";price.textContent=money(p.price);
      const sizes=document.createElement("div");sizes.className="rail-sizes";
      (Array.isArray(p.sizes)?p.sizes:String(p.sizes||"").split(",").map(x=>x.trim()).filter(Boolean)).forEach(size=>{const tag=document.createElement("span");tag.className="rail-size";tag.textContent=size;sizes.append(tag);});
      const link=document.createElement("a");link.className="rail-view-link";link.href=p.url||"products.html";link.textContent="SELECT OPTIONS";
      info.append(name,price,sizes,link);card.append(hanger,garment,info);track.append(card);
    });
    updateCount();
  };
  const cards=()=>[...track.querySelectorAll(".rail-item")];
  const currentIndex=()=>{const list=cards();if(!list.length)return 0;const center=viewport.scrollLeft+viewport.clientWidth/2;return list.reduce((best,el,i)=>Math.abs(el.offsetLeft+el.offsetWidth/2-center)<Math.abs(list[best].offsetLeft+list[best].offsetWidth/2-center)?i:best,0);};
  const updateCount=()=>{$("[data-rail-count]").textContent=String(cards().length?currentIndex()+1:0).padStart(2,"0")+" / "+String(cards().length).padStart(2,"0");};
  let settleTimer=null;
  const applyFocus=()=>{
    const list=cards(),active=currentIndex();
    list.forEach((card,i)=>{
      const distance=Math.abs(i-active);
      card.classList.toggle("is-active",distance===0);
      card.classList.toggle("is-near",distance===1);
      card.classList.toggle("is-away",distance>1);
      card.setAttribute("aria-current",distance===0?"true":"false");
    });
    updateCount();
  };
  const settleFocus=()=>{clearTimeout(settleTimer);settleTimer=setTimeout(applyFocus,160);};
  const go=i=>{const list=cards();if(!list.length)return;const next=(i+list.length)%list.length;viewport.scrollTo({left:list[next].offsetLeft+list[next].offsetWidth/2-viewport.clientWidth/2,behavior:"smooth"});};
  const stop=()=>{clearInterval(timer);timer=null;};
  const start=()=>{stop();if(items.length<2||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;timer=setInterval(()=>go(currentIndex()+1),Math.max(2,Math.min(20,Number((window.__MAN_MODE_RAIL_INTERVAL)||4.5)))*1000);};
  const pause=()=>{stop();clearTimeout(resumeTimer);resumeTimer=setTimeout(start,6500);};
  render();
  requestAnimationFrame(applyFocus);
  // Use the saved interval, with a safe default.
  try{const {data}=await supabaseClient.from("site_settings").select("value").eq("key","active_theme").maybeSingle();window.__MAN_MODE_RAIL_INTERVAL=Number(data?.value?.railAutoSlideSeconds)||4.5;}catch{}
  $("[data-rail-prev]").addEventListener("click",()=>{pause();go(currentIndex()-1);});
  $("[data-rail-next]").addEventListener("click",()=>{pause();go(currentIndex()+1);});
  viewport.addEventListener("pointerdown",pause,{passive:true});
  viewport.addEventListener("touchstart",pause,{passive:true});
  viewport.addEventListener("wheel",pause,{passive:true});
  // Do not recalculate the active card during a drag. Updating focus only after
  // scrolling settles prevents the active/blur state from flickering between cards.
  viewport.addEventListener("scroll",settleFocus,{passive:true});
  viewport.addEventListener("scrollend",applyFocus,{passive:true});
  viewport.addEventListener("keydown",e=>{if(e.key==="ArrowRight"){pause();go(currentIndex()+1);}if(e.key==="ArrowLeft"){pause();go(currentIndex()-1);}});
  section.addEventListener("mouseenter",stop);section.addEventListener("mouseleave",start);
  document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
  start();
});
