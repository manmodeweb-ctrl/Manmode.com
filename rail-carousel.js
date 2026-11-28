// MAN MODE ON THE RAIL: paint the section immediately; live catalogue data enhances it later.
document.addEventListener("DOMContentLoaded",()=>{
  const root=document.querySelector("[data-theme-rail]");
  if(!root||root.dataset.railCarouselReady==="1")return;
  root.dataset.railCarouselReady="1";
  const track=root.querySelector("[data-rail-products]");
  const prev=root.querySelector("[data-rail-prev]");
  const next=root.querySelector("[data-rail-next]");
  const count=root.querySelector("[data-rail-count]");
  const detailName=root.querySelector("[data-rail-detail-name]");
  const detailPrice=root.querySelector("[data-rail-detail-price]");
  const detailSizes=root.querySelector("[data-rail-detail-sizes]");
  const availability=root.querySelector("[data-rail-availability]");
  if(!track)return;
  const palette=[["#d9d2c7","#b9ad9e"],["#252525","#555"],["#b8c7ce","#81949e"],["#8a6b55","#634b3a"],["#e8e1d6","#c8bdad"],["#59665b","#35443a"],["#cfc4b5","#a89987"]];
  function garment(i){
    const [fabric,edge]=palette[i%palette.length];
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 230"><path d="M90 7 29 31 9 68l30 18 14-19v151h74V67l14 19 30-18-20-37L90 7Z" fill="'+fabric+'" stroke="'+edge+'" stroke-width="2.5" stroke-linejoin="round"/><path d="m70 12 20 21 20-21M90 33v185" fill="none" stroke="'+edge+'" stroke-width="2"/><path d="M90 33 76 12M90 33l14-21" fill="none" stroke="'+edge+'" stroke-width="2"/><g fill="'+edge+'"><circle cx="90" cy="85" r="2.4"/><circle cx="90" cy="105" r="2.4"/><circle cx="90" cy="125" r="2.4"/><circle cx="90" cy="145" r="2.4"/></g></svg>';
    return "data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(svg);
  }
  const sampleNames=["Everyday Oxford Shirt","Classic Overshirt","Textured Casual Shirt","Relaxed Fit Shacket","Essential Knit Polo","Signature Casual Shirt"];
  const fallback=sampleNames.map((name,i)=>({id:"sample-"+i,name,price:"",image:garment(i),sizes:["M","L","XL"],url:"products.html"}));
  let products=fallback,active=0,timer=null;
  const hanger='<svg class="rail-hanger" viewBox="0 0 160 54" aria-hidden="true"><path d="M80 1c-8 0-10 8-5 12 2 2 5 2 7 0 3-3 1-7-2-8M80 13v5M80 18 12 49h136L80 18Z" fill="none" stroke="#777" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function draw(){
    track.replaceChildren();
    products.forEach((p,i)=>{
      const item=document.createElement("article");item.className="rail-product";item.tabIndex=0;item.setAttribute("role","button");item.setAttribute("aria-label","Select "+p.name);
      const hangerBox=document.createElement("div");hangerBox.className="rail-hanger-wrap";hangerBox.innerHTML=hanger;
      const imageBox=document.createElement("div");imageBox.className="rail-product-image";
      const img=document.createElement("img");img.src=p.image;img.alt=p.name||"MAN MODE garment";img.loading=i<3?"eager":"lazy";img.decoding="async";
      img.onerror=()=>{if(!img.dataset.fallback){img.dataset.fallback="1";img.src=garment(i);}};
      imageBox.append(img);
      const name=document.createElement("h3");name.textContent=p.name||"MAN MODE";
      const action=document.createElement("div");action.className="rail-item-action";
      const label=document.createElement("span");label.className="rail-item-action-label";label.textContent="SEE AVAILABILITY";
      const sizes=document.createElement("div");sizes.className="rail-item-sizes";
      (Array.isArray(p.sizes)&&p.sizes.length?p.sizes:["M","L","XL"]).forEach(s=>{
        const b=document.createElement("button");b.type="button";b.className="rail-item-size";b.textContent=s;
        b.addEventListener("click",e=>{e.stopPropagation();sizes.querySelectorAll("button").forEach(x=>x.classList.toggle("is-selected",x===b));});sizes.append(b);
      });
      const arrow=document.createElement("a");arrow.className="rail-item-arrow";arrow.href=p.url||"products.html";arrow.textContent="→";arrow.setAttribute("aria-label","View "+p.name);
      action.append(label,sizes,arrow);item.append(hangerBox,imageBox,name,action);track.append(item);
    });
    select(0,false);
  }
  function select(i,scroll){
    const list=Array.from(track.querySelectorAll(".rail-product"));if(!list.length)return;
    active=(i+products.length)%products.length;
    list.forEach((el,n)=>{el.classList.toggle("is-active",n===active);el.setAttribute("aria-current",n===active?"true":"false");});
    const p=products[active];if(detailName)detailName.textContent=p.name||"MAN MODE";
    if(detailPrice)detailPrice.textContent=p.price?"৳ "+p.price:"";
    if(detailSizes){detailSizes.replaceChildren();(p.sizes||["M","L","XL"]).forEach(s=>{const b=document.createElement("button");b.type="button";b.className="rail-detail-size";b.textContent=s;b.addEventListener("click",()=>{detailSizes.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));b.setAttribute("aria-pressed","true");});detailSizes.append(b);});}
    if(availability)availability.href=p.url||"products.html";
    if(count)count.textContent=String(active+1).padStart(2,"0")+" / "+String(products.length).padStart(2,"0");
    if(scroll){const el=list[active];track.scrollTo({left:el.offsetLeft+el.offsetWidth/2-track.clientWidth/2,behavior:"smooth"});}
  }
  const stop=()=>{if(timer)clearInterval(timer);timer=null;};
  const start=()=>{stop();if(products.length>1)timer=setInterval(()=>{if(!document.hidden)select(active+1,true);},4500);};
  if(prev)prev.addEventListener("click",()=>{select(active-1,true);start();});
  if(next)next.addEventListener("click",()=>{select(active+1,true);start();});
  track.addEventListener("click",e=>{const item=e.target.closest(".rail-product");if(item){select(Array.from(track.children).indexOf(item),true);start();}});
  track.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){const item=e.target.closest(".rail-product");if(item){e.preventDefault();select(Array.from(track.children).indexOf(item),true);start();}}});
  root.addEventListener("mouseenter",stop);root.addEventListener("mouseleave",start);
  root.addEventListener("touchstart",stop,{passive:true});root.addEventListener("touchend",start,{passive:true});
  document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
  draw();start();

  // Replace sample garments only after the live catalogue request has returned successfully.
  (async()=>{
    try{
      if(typeof supabaseClient==="undefined")return;
      const result=await Promise.race([
        supabaseClient.from("products").select("*").limit(80),
        new Promise((_,reject)=>setTimeout(()=>reject(new Error("catalogue query timed out")),5000))
      ]);
      if(result.error)throw result.error;
      const live=(result.data||[]).filter(p=>p&&p.image_url&&p.active!==false)
        .sort((a,b)=>Number(Boolean(b.featured))-Number(Boolean(a.featured)))
        .slice(0,8).map(p=>({id:p.id,name:p.name,price:p.price,image:p.image_url,sizes:Array.isArray(p.sizes)&&p.sizes.length?p.sizes:["S","M","L","XL"],url:"product-detail.html?id="+encodeURIComponent(p.id)}));
      if(live.length){products=live;active=0;draw();start();}
    }catch(e){console.warn("MAN MODE rail fallback remains visible:",e);}
  })();
});