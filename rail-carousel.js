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
    {name:"The Velle Signature Shirt",price:"৳ 1,600",image:"demo:garment-1",sizes:["M","L","XL"]},
    {name:"The Checkered Shirt",price:"৳ 2,000",image:"demo:garment-2",sizes:["M","L","XL"]},
    {name:"Evyan | Embroidered Shirt",price:"৳ 2,000",image:"demo:garment-3",sizes:["M","L","XL"]},
    {name:"Ornate | Shacket",price:"৳ 1,500",image:"demo:garment-4",sizes:["S","M","L","XL"]},
    {name:"Amaya | Embroidered Shacket",price:"৳ 1,900",image:"demo:garment-5",sizes:["S","M","L","XL"]},
    {name:"Bellagio | Knit Polo",price:"৳ 1,500",image:"demo:garment-6",sizes:["S","M","L","XL"]},
    {name:"Azure | Embroidered Shirt",price:"৳ 2,000",image:"demo:garment-7",sizes:["M","L","XL"]}
  ];
  let theme={};
  try{
    if(typeof supabaseClient!=="undefined"){
      const {data}=await supabaseClient.from("site_settings").select("value").eq("key","active_theme").maybeSingle();
      theme=data?.value||{};
    }
  }catch(e){console.warn("ON THE RAIL settings unavailable",e);}
  let products=Array.isArray(theme.railItems)&&theme.railItems.some(p=>p&&p.image&&!String(p.image).startsWith("demo:"))?theme.railItems.filter(p=>p&&p.image&&!String(p.image).startsWith("demo:")):null;
  // Prefer actual products already managed in the MAN MODE admin panel.
  if(!products && typeof supabaseClient!=="undefined"){
    try{
      const {data,error}=await supabaseClient.from("products")
        .select("id,name,price,image_url,sizes,active,stock,created_at")
        .eq("active",true).order("featured",{ascending:false}).order("created_at",{ascending:false}).limit(8);
      if(!error && Array.isArray(data) && data.length){
        products=data.filter(p=>p.image_url).map(p=>({
          id:p.id,name:p.name,price:p.price,image:p.image_url,
          sizes:Array.isArray(p.sizes)&&p.sizes.length?p.sizes:["S","M","L","XL"],
          url:"product-detail.html?id="+encodeURIComponent(p.id)
        }));
      }
    }catch(e){console.warn("ON THE RAIL product feed unavailable",e);}
  }
  products=(products||defaults).filter(p=>p&&p.image&&p.name)
    .map(p=>({...p,sizes:Array.isArray(p.sizes)?p.sizes:["S","M","L","XL"]}));
  if(!products.length) products=defaults;
  const seconds=Math.max(2,Math.min(20,Number(theme.railAutoSlideSeconds)||4.2));
  const money=p=>p.price!==undefined&&p.price!==null&&String(p.price).trim()?String(p.price):"";
  const hanger='<svg class="rail-hanger" viewBox="0 0 160 54" aria-hidden="true"><path d="M80 1c-8 0-10 8-5 12 2 2 5 2 7 0 3-3 1-7-2-8" fill="none" stroke="#777" stroke-width="1.7" stroke-linecap="round"/><path d="M80 13v5" fill="none" stroke="#777" stroke-width="1.7"/><path d="M80 18 12 49h136L80 18Z" fill="none" stroke="#777" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  function demoGarment(seed){
    const palettes=[["#d8d1c5","#b9ad9c"],["#242424","#555"],["#b7c5ce","#7d929f"],["#8b6d57","#634a3a"],["#e6e0d4","#c9c0b2"],["#59665b","#37473d"],["#d0c6b8","#a99b89"]];
    const [fabric,shade]=palettes[(Number(String(seed).match(/\d+/)?.[0]||1)-1)%palettes.length];
    const pattern=Number(String(seed).match(/\d+/)?.[0]||1)%3===0?'<path d="M54 92h52M54 108h52M54 124h52M54 140h52" stroke="#ffffff" stroke-opacity=".48" stroke-width="3"/>':'';
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 220"><path d="M80 0 18 25l20 33 17-9v119h50V49l17 9 20-33L80 0Z" fill="'+fabric+'" stroke="'+shade+'" stroke-width="2.5" stroke-linejoin="round"/><path d="m62 5 18 20 18-20M80 25v167" fill="none" stroke="'+shade+'" stroke-width="2.2"/><path d="M80 25 68 5M80 25 92 5" fill="none" stroke="'+shade+'" stroke-width="2"/>'+pattern+'<g fill="'+shade+'"><circle cx="80" cy="75" r="2.2"/><circle cx="80" cy="94" r="2.2"/><circle cx="80" cy="113" r="2.2"/><circle cx="80" cy="132" r="2.2"/></g></svg>';
    return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg);
  }
  track.replaceChildren();
  products.forEach((p,i)=>{
    const item=document.createElement("article");
    item.className="rail-product";
    item.tabIndex=0;
    item.setAttribute("role","button");
    item.setAttribute("aria-label","Select "+p.name);
    const hangerWrap=document.createElement("div");hangerWrap.className="rail-hanger-wrap";hangerWrap.innerHTML=hanger;
    const imageWrap=document.createElement("div");imageWrap.className="rail-product-image";
    const img=document.createElement("img");img.src=String(p.image).startsWith("demo:")?demoGarment("demo:garment-"+(i+1)):p.image;img.alt=p.name;img.loading=i<4?"eager":"lazy";img.decoding="async";
    img.onerror=()=>{if(!img.dataset.fallback){img.dataset.fallback="1";img.src=demoGarment("demo:garment-"+(i+1));}};
    imageWrap.append(img);
    const name=document.createElement("h3");name.textContent=p.name;
    const price=document.createElement("p");price.className="rail-product-price";price.textContent=money(p);
    const sizes=document.createElement("div");sizes.className="rail-sizes";
    p.sizes.forEach(s=>{const chip=document.createElement("span");chip.className="rail-size";chip.textContent=s;sizes.append(chip);});
    const railAction=document.createElement("div");railAction.className="rail-item-action";
    const actionLabel=document.createElement("span");actionLabel.className="rail-item-action-label";actionLabel.textContent="SEE AVAILABILITY";
    const sizeChoices=document.createElement("div");sizeChoices.className="rail-item-sizes";
    p.sizes.forEach(size=>{const chip=document.createElement("button");chip.type="button";chip.className="rail-item-size";chip.textContent=size;chip.addEventListener("click",e=>{e.stopPropagation();sizeChoices.querySelectorAll("button").forEach(x=>x.classList.toggle("is-selected",x===chip));});sizeChoices.append(chip);});
    const actionArrow=document.createElement("a");actionArrow.className="rail-item-arrow";actionArrow.href=p.url||"products.html";actionArrow.setAttribute("aria-label","View "+p.name);actionArrow.textContent="→";
    railAction.append(actionLabel,sizeChoices,actionArrow);
    item.append(hangerWrap,imageWrap,name,price,sizes,railAction);track.append(item);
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
