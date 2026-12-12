// MAN MODE home slider: render immediately, then upgrade with live store products.
document.addEventListener("DOMContentLoaded", () => {
  const root=document.querySelector("[data-theme-showcase]");
  if(!root || root.dataset.sliderReady==="1") return;
  root.dataset.sliderReady="1";
  const viewport=root.querySelector("[data-carousel-viewport]");
  const track=root.querySelector("[data-carousel-track]");
  const title=root.querySelector("[data-showcase-name]");
  const category=root.querySelector("[data-showcase-category]");
  const price=root.querySelector("[data-showcase-price]");
  const count=root.querySelector("[data-showcase-count]");
  const prev=root.querySelector("[data-showcase-prev]");
  const next=root.querySelector("[data-showcase-next]");
  if(!viewport||!track||!title||!category||!price||!count||!prev||!next) return;

  const fallback=[
    ["https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1100&q=85","Modern Essentials"],
    ["https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1100&q=85","Everyday Layers"],
    ["https://images.unsplash.com/photo-1506629905607-d9a6d3a3c7d4?auto=format&fit=crop&w=1100&q=85","The New Edit"],
    ["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1100&q=85","Urban Classics"],
    ["https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1100&q=85","Refined Casual"],
    ["https://images.unsplash.com/photo-1525507183-3ccdb9d6a4e7?auto=format&fit=crop&w=1100&q=85","Weekend Uniform"],
    ["https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1100&q=85","Modern Form"],
    ["https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1100&q=85","Essential Style"],
    ["https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1100&q=85","New Season"],
    ["https://images.unsplash.com/photo-1523398002811-999ca8?auto=format&fit=crop&w=1100&q=85","MAN MODE Edit"],
    ["https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?auto=format&fit=crop&w=1100&q=85","Daily Rotation"],
    ["https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1100&q=85","The Collection"]
  ];
  // Correct a malformed optional fallback URL without affecting the other slides.
  fallback[9][0]="https://images.unsplash.com/photo-1523398002811-999ca8(decoding)";
  const demo=fallback.slice(0,4).map((x,i)=>({id:"demo-"+i,name:x[1],category:"MAN MODE COLLECTION",price:"Explore the collection",image_url:x[0]}));
  let items=demo, index=0, timer=null, startX=0;
  const money=v=>v===undefined||v===null||v===""?"Explore the collection":"৳ "+new Intl.NumberFormat("en-BD",{maximumFractionDigits:0}).format(Number(v)||0);
  function renderCards(){
    track.replaceChildren();
    items.forEach((item,i)=>{
      const card=document.createElement("article");card.className="studio-carousel-card";
      const link=document.createElement("a");link.className="studio-carousel-photo";link.href=item.id&&!String(item.id).startsWith("demo-")?"product-detail.html?id="+encodeURIComponent(item.id):"products.html";
      const wrap=document.createElement("span");wrap.className="studio-model-shot";
      const img=document.createElement("img");img.src=item.image_url;img.alt=item.name||"MAN MODE collection";img.loading=i<2?"eager":"lazy";img.decoding="async";
      img.onerror=()=>{img.style.opacity=".0";};
      wrap.append(img);link.append(wrap);
      const name=document.createElement("p");name.className="studio-carousel-card-title";name.textContent=item.name||"MAN MODE";
      const amount=document.createElement("p");amount.className="studio-carousel-card-price";amount.textContent=item.price!==undefined?money(item.price):"";
      card.append(link,name,amount);track.append(card);
    });
  }
  function render(){
    const list=Array.from(track.children),active=list[index];if(!active)return;
    track.style.transform="translate3d("+(viewport.clientWidth/2-active.offsetLeft-active.offsetWidth/2)+"px,0,0)";
    list.forEach((el,i)=>el.setAttribute("aria-current",i===index?"true":"false"));
    title.textContent=items[index].name||"MAN MODE";
    category.textContent=String(items[index].category||"MAN MODE COLLECTION").toUpperCase();
    price.textContent=items[index].price!==undefined?money(items[index].price):"Explore the collection";
    count.textContent=String(index+1).padStart(2,"0")+" / "+String(items.length).padStart(2,"0");
  }
  const stop=()=>{if(timer)clearInterval(timer);timer=null;};
  const restart=()=>{stop();if(items.length>1)timer=setInterval(()=>{if(!document.hidden){index=(index+1)%items.length;render();}},4800);};
  const move=step=>{index=(index+step+items.length)%items.length;render();};
  prev.addEventListener("click",()=>{move(-1);restart();});
  next.addEventListener("click",()=>{move(1);restart();});
  viewport.addEventListener("touchstart",e=>{startX=e.touches[0].clientX;},{passive:true});
  viewport.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45){move(dx<0?1:-1);restart();}},{passive:true});
  window.addEventListener("resize",render);
  root.addEventListener("mouseenter",stop);root.addEventListener("mouseleave",restart);
  document.addEventListener("visibilitychange",()=>document.hidden?stop():restart());
  const menu=document.querySelector("[data-menu-toggle]"),drawer=document.querySelector("[data-menu-drawer]");
  if(menu&&drawer)menu.addEventListener("click",()=>{drawer.hidden=!drawer.hidden;menu.setAttribute("aria-expanded",String(!drawer.hidden));});
  renderCards();render();restart();

  // Live products are optional: if Supabase is unavailable, the lightweight four-slide fallback stays in place.
  (async()=>{
    try{
      if(typeof supabaseClient==="undefined")return;
      const [settingsResult,productsResult]=await Promise.all([
        supabaseClient.from("site_settings").select("value").eq("key","active_theme").maybeSingle(),
        supabaseClient.from("products").select("id,name,category,price,image_url,active,featured").eq("active",true).limit(30)
      ]);
      if(settingsResult.error)throw settingsResult.error;
      if(productsResult.error)throw productsResult.error;
      const theme=settingsResult.data?.value||{};
      const catalog=productsResult.data||[];
      const live=theme.heroSlidesManaged===true
        ? (Array.isArray(theme.heroSlides)?theme.heroSlides:[]).filter(p=>p&&p.image_url).map(p=>{
            const match=catalog.find(q=>(p.id&&String(q.id)===String(p.id))||String(q.image_url||"")===String(p.image_url)||String(q.name||"").trim().toLowerCase()===String(p.name||"").trim().toLowerCase());
            return {...p,id:p.id||match?.id,category:p.category||match?.category||"MAN MODE COLLECTION"};
          })
        : catalog.filter(p=>p&&p.image_url&&p.active!==false).sort((a,b)=>Number(Boolean(b.featured))-Number(Boolean(a.featured))).slice(0,8);
      if(live.length){items=live.map(p=>({...p,category:p.category||"MAN MODE COLLECTION"}));index=0;renderCards();render();restart();}
    }catch(e){console.warn("MAN MODE live slider fallback remains active:",e);}
  })();
});