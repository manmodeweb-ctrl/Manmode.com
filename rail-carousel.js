// MAN MODE — ON THE RAIL. One continuous rack; garments hang individually and the centered item is selected.
document.addEventListener("DOMContentLoaded", async () => {
  const root=document.querySelector("[data-theme-rail]");
  if(!root || root.dataset.railCarouselReady==="1") return;
  root.dataset.railCarouselReady="1";
  const track=root.querySelector("[data-rail-products]");
  const prev=root.querySelector("[data-rail-prev]");
  const next=root.querySelector("[data-rail-next]");
  const count=root.querySelector("[data-rail-count]");
  const detailName=root.querySelector("[data-rail-detail-name]");
  const detailPrice=root.querySelector("[data-rail-detail-price]");
  const detailSizes=root.querySelector("[data-rail-detail-sizes]");
  const availability=root.querySelector("[data-rail-availability]");
  if(!track||!prev||!next||!count) return;

  const defaults=[
    {name:"The Velle Signature Shirt",price:"৳ 1,600",image:"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=700&q=85",sizes:["M","L","XL"]},
    {name:"The Checkered Shirt",price:"৳ 2,000",image:"https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=700&q=85",sizes:["M","L","XL"]},
    {name:"Evyan | Embroidered Shirt",price:"৳ 2,000",image:"https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=700&q=85",sizes:["M","L","XL"]},
    {name:"Ornate | Shacket",price:"৳ 1,500",image:"https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=700&q=85",sizes:["S","M","L","XL"]},
    {name:"Amaya | Embroidered Shacket",price:"৳ 1,900",image:"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=700&q=85",sizes:["S","M","L","XL"]},
    {name:"Bellagio | Knit Polo",price:"৳ 1,500",image:"https://images.unsplash.com/photo-1586790170083-2f9ce952e865?auto=format&fit=crop&w=700&q=85",sizes:["S","M","L","XL"]},
    {name:"Azure | Embroidered Shirt",price:"৳ 2,000",image:"https://images.unsplash.com/photo-1620012253295-c15a3e2c5c3e?auto=format&fit=crop&w=700&q=85",sizes:["M","L","XL"]}
  ];
  let theme={};
  try{
    if(typeof supabaseClient!=="undefined"){
      const {data}=await supabaseClient.from("site_settings").select("value").eq("key","active_theme").maybeSingle();
      theme=data?.value||{};
    }
  }catch(e){console.warn("ON THE RAIL settings unavailable",e);}
  let products=Array.isArray(theme.railItems)&&theme.railItems.length?theme.railItems:defaults;
  products=products.filter(p=>p&&p.image&&p.name).map(p=>({...p,sizes:Array.isArray(p.sizes)?p.sizes:["S","M","L","XL"]}));
  if(!products.length) products=defaults;
  const seconds=Math.max(2,Math.min(20,Number(theme.railAutoSlideSeconds)||4.2));
  const money=p=>p.price!==undefined&&p.price!==null&&String(p.price).trim()?String(p.price):"";
  const hanger='<svg class="rail-hanger" viewBox="0 0 160 46" aria-hidden="true"><path d="M80 5c-7 0-9 8-4 12 2 2 5 2 7 0 3-3 1-7-2-8" fill="none" stroke="#777" stroke-width="2" stroke-linecap="round"/><path d="M80 17 15 42h130L80 17Z" fill="none" stroke="#777" stroke-width="2" stroke-linejoin="round"/></svg>';
  track.replaceChildren();
  products.forEach((p,i)=>{
    const item=document.createElement("article");
    item.className="rail-product";
    item.tabIndex=0;
    item.setAttribute("role","button");
    item.setAttribute("aria-label","Select "+p.name);
    const hangerWrap=document.createElement("div");hangerWrap.className="rail-hanger-wrap";hangerWrap.innerHTML=hanger;
    const imageWrap=document.createElement("div");imageWrap.className="rail-product-image";
    const img=document.createElement("img");img.src=p.image;img.alt=p.name;img.loading=i<4?"eager":"lazy";img.decoding="async";
    imageWrap.append(img);
    const name=document.createElement("h3");name.textContent=p.name;
    const price=document.createElement("p");price.className="rail-product-price";price.textContent=money(p);
    const sizes=document.createElement("div");sizes.className="rail-sizes";
    p.sizes.forEach(s=>{const chip=document.createElement("span");chip.className="rail-size";chip.textContent=s;sizes.append(chip);});
    item.append(hangerWrap,imageWrap,name,price,sizes);track.append(item);
  });

  let active=0,timer=null,selectedSize="";
  const items=()=>Array.from(track.querySelectorAll(".rail-product"));
  function select(index,scroll=true){
    const list=items();if(!list.length)return;
    active=(index+list.length)%list.length;
    list.forEach((el,i)=>{el.classList.toggle("is-active",i===active);el.setAttribute("aria-current",i===active?"true":"false");});
    const chosen=products[active];
    if(detailName)detailName.textContent=chosen.name;
    if(detailPrice)detailPrice.textContent=money(chosen);
    if(detailSizes){
      detailSizes.replaceChildren();selectedSize="";
      chosen.sizes.forEach(size=>{
        const b=document.createElement("button");b.type="button";b.className="rail-detail-size";b.textContent=size;b.setAttribute("aria-pressed","false");
        b.addEventListener("click",()=>{selectedSize=size;detailSizes.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));});
        detailSizes.append(b);
      });
    }
    if(availability)availability.href=chosen.url||"products.html";
    count.textContent=String(active+1).padStart(2,"0")+" / "+String(list.length).padStart(2,"0");
    if(scroll){
      const target=list[active];
      track.scrollTo({left:target.offsetLeft+target.offsetWidth/2-track.clientWidth/2,behavior:"smooth"});
    }
  }
  const move=step=>select(active+step);
  const stop=()=>{if(timer)clearInterval(timer);timer=null;};
  const start=()=>{stop();timer=setInterval(()=>{if(!document.hidden)move(1);},seconds*1000);};
  prev.addEventListener("click",()=>{move(-1);start();});
  next.addEventListener("click",()=>{move(1);start();});
  track.addEventListener("click",e=>{const item=e.target.closest(".rail-product");if(item){select(items().indexOf(item));start();}});
  track.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){const item=e.target.closest(".rail-product");if(item){e.preventDefault();select(items().indexOf(item));start();}}});
  let scrollTimer;
  track.addEventListener("scroll",()=>{
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(()=>{
      const list=items();if(!list.length)return;
      const center=track.scrollLeft+track.clientWidth/2;
      let best=0,dist=Infinity;
      list.forEach((el,i)=>{const d=Math.abs(el.offsetLeft+el.offsetWidth/2-center);if(d<dist){dist=d;best=i;}});
      if(best!==active)select(best,false);
    },100);
  },{passive:true});
  root.addEventListener("mouseenter",stop);
  root.addEventListener("mouseleave",start);
  root.addEventListener("touchstart",stop,{passive:true});
  root.addEventListener("touchend",start,{passive:true});
  document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
  window.addEventListener("resize",()=>select(active,false));
  select(0,true);start();
});
