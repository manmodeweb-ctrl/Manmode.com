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
        supabaseClient.from("products").select("*").eq("active",true).order("created_at",{ascending:false})
      ]);
      const theme=settings?.value||{};
      if(theme.sections?.rail===false){section.hidden=true;return;}
      if(theme.railTitle) $("[data-rail-title]").textContent=theme.railTitle;
      if(theme.railKicker) $("[data-rail-kicker]").textContent=theme.railKicker;
      if(theme.railCopy) $("[data-rail-copy]").textContent=theme.railCopy;
      activeProducts=Array.isArray(products)?products.filter(p=>p&&p.image_url):[];
      items=theme.railItemsManaged===true
        ? (Array.isArray(theme.railItems)?theme.railItems:[]).filter(p=>p&&p.image).map(p=>{
            const match=activeProducts.find(q=>(p.id&&String(q.id)===String(p.id))||String(q.image_url||"")===String(p.image_url||"")||String(q.name||"").trim().toLowerCase()===String(p.name||"").trim().toLowerCase());
            const productId=p.id||match?.id;
            return {...p,id:productId,url:productId?"product-detail.html?id="+encodeURIComponent(productId):"products.html"};
          })
        : activeProducts.map(p=>({...p,image:p.rail_image_url||p.image_url,url:"product-detail.html?id="+encodeURIComponent(p.id)}));
    }
  }catch(e){console.warn("ON THE RAIL could not load saved products",e);}
  if(!items.length){
    // Keep the rail visibly populated in Preview when Supabase has no active products.
    // Real active catalogue products always take priority when available.
    items=[
      {id:"demo-rail-1",name:"Classic Beige Shirt",price:2390,sizes:["M","L","XL","XXL"],image:"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=700&q=85",url:"products.html"},
      {id:"demo-rail-2",name:"White Casual Shirt",price:2190,sizes:["M","L","XL"],image:"https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=700&q=85",url:"products.html"},
      {id:"demo-rail-3",name:"Navy Classic Shirt",price:2490,sizes:["M","L","XL","XXL"],image:"https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=700&q=85",url:"products.html"},
      {id:"demo-rail-4",name:"Striped Knit Polo",price:1890,sizes:["M","L","XL"],image:"https://images.unsplash.com/photo-1627225924765-552d49cf47ad?auto=format&fit=crop&w=700&q=85",url:"products.html"}
    ];
  }
  const render=()=>{
    track.replaceChildren();
    if(!items.length){
      const empty=document.createElement("p");empty.className="rail-empty";empty.textContent="Products added to the MAN MODE catalogue will appear here.";
      track.append(empty);updateCount();return;
    }
    items.forEach((p,i)=>{
      const card=document.createElement("article");card.className="rail-item";
      const hanger=document.createElement("div");hanger.className="rail-hanger";hanger.setAttribute("aria-hidden","true");
      const hangerSvg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      hangerSvg.setAttribute("viewBox","0 0 240 190");hangerSvg.setAttribute("role","presentation");hangerSvg.setAttribute("focusable","false");
      hangerSvg.innerHTML='<defs><linearGradient id="velvetBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#343434"/><stop offset=".24" stop-color="#111"/><stop offset=".72" stop-color="#030303"/><stop offset="1" stop-color="#252525"/></linearGradient><linearGradient id="chromeHook" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#555"/><stop offset=".16" stop-color="#f7f7f7"/><stop offset=".34" stop-color="#858585"/><stop offset=".52" stop-color="#fff"/><stop offset=".72" stop-color="#aaa"/><stop offset="1" stop-color="#555"/></linearGradient></defs><path d="M120 108 C120 94 120 78 120 59 C120 43 128 31 140 31 C151 31 158 40 157 51 C156 62 150 68 143 75 C138 80 137 86 130 108" fill="none" stroke="#555" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M120 108 C120 94 120 78 120 59 C120 43 128 31 140 31 C151 31 158 40 157 51 C156 62 150 68 143 75 C138 80 137 86 130 108" fill="none" stroke="url(#chromeHook)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M120 108 C108 108 99 113 85 123 L30 157 Q20 164 31 172 Q34 175 42 175 L198 175 Q206 175 209 172 Q220 164 210 157 L155 123 C141 113 132 108 120 108 Z M120 124 L54 158 L186 158 Z" fill="url(#velvetBody)" fill-rule="evenodd"/><path d="M43 166 Q80 174 113 166 M127 166 Q160 174 197 166" fill="none" stroke="#777" stroke-opacity=".35" stroke-width="2"/>';
      hanger.append(hangerSvg);
      const garment=document.createElement("a");garment.className="rail-garment";garment.href=p.url||"products.html";
      const img=document.createElement("img");img.loading=i<3?"eager":"lazy";img.src=p.image;img.alt=p.name||"Hanging garment";img.onerror=()=>{img.onerror=null;img.src=p.image_url||"https://placehold.co/700x900/f4f4f4/111?text=MAN+MODE";};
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
  try{const {data}=await supabaseClient.from("site_settings").select("value").eq("key","active_theme").maybeSingle();window.__MAN_MODE_RAIL_INTERVAL=Number(data?.value?.railAutoSlideSeconds)||4.5;}catch{}
  $("[data-rail-prev]").addEventListener("click",()=>{pause();go(currentIndex()-1);});
  $("[data-rail-next]").addEventListener("click",()=>{pause();go(currentIndex()+1);});
  viewport.addEventListener("pointerdown",pause,{passive:true});
  viewport.addEventListener("touchstart",pause,{passive:true});
  viewport.addEventListener("wheel",pause,{passive:true});
  viewport.addEventListener("scroll",settleFocus,{passive:true});
  viewport.addEventListener("scrollend",applyFocus,{passive:true});
  viewport.addEventListener("keydown",e=>{if(e.key==="ArrowRight"){pause();go(currentIndex()+1);}if(e.key==="ArrowLeft"){pause();go(currentIndex()-1);}});
  section.addEventListener("mouseenter",stop);section.addEventListener("mouseleave",start);
  document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
  start();
});
