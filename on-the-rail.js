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
      const hangerSvg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      hangerSvg.setAttribute("viewBox","0 0 240 190");hangerSvg.setAttribute("role","presentation");hangerSvg.setAttribute("focusable","false");
      hangerSvg.innerHTML='<defs><linearGradient id="velvetBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#555"/><stop offset=".2" stop-color="#171717"/><stop offset=".68" stop-color="#050505"/><stop offset="1" stop-color="#292929"/></linearGradient><linearGradient id="chromeHook" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#555"/><stop offset=".18" stop-color="#f8f8f8"/><stop offset=".38" stop-color="#777"/><stop offset=".58" stop-color="#fff"/><stop offset=".82" stop-color="#999"/><stop offset="1" stop-color="#444"/></linearGradient></defs><path d="M120 101 L120 61 C120 44 129 34 141 34 C153 34 160 43 159 54 C158 64 151 69 145 73" fill="none" stroke="#333" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M120 101 L120 61 C120 44 129 34 141 34 C153 34 160 43 159 54 C158 64 151 69 145 73" fill="none" stroke="url(#chromeHook)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M116 101 C104 101 94 107 81 117 L29 150 Q19 157 30 166 Q33 169 40 169 L108 169 Q116 169 116 159 Z" fill="#050505"/><path d="M124 101 C136 101 146 107 159 117 L211 150 Q221 157 210 166 Q207 169 200 169 L132 169 Q124 169 124 159 Z" fill="#050505"/><path d="M116 107 C104 107 96 112 84 121 L37 151 Q30 157 38 163 L106 163 Q113 163 116 155 Z" fill="url(#velvetBody)"/><path d="M124 107 C136 107 144 112 156 121 L203 151 Q210 157 202 163 L134 163 Q127 163 124 155 Z" fill="url(#velvetBody)"/><path d="M40 161 Q78 169 111 160 M129 160 Q162 169 200 161" fill="none" stroke="#777" stroke-opacity=".42" stroke-width="2"/>';;
      hanger.append(hangerSvg);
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
