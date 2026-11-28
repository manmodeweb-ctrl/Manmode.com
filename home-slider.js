// MAN MODE homepage showcase — uses the store's real active products.
document.addEventListener("DOMContentLoaded", async () => {
  const root=document.querySelector("[data-theme-showcase]");
  if(!root||root.dataset.sliderReady==="1")return;
  root.dataset.sliderReady="1";
  const viewport=root.querySelector("[data-carousel-viewport]"),track=root.querySelector("[data-carousel-track]");
  const title=root.querySelector("[data-showcase-name]"),category=root.querySelector("[data-showcase-category]");
  const price=root.querySelector("[data-showcase-price]"),count=root.querySelector("[data-showcase-count]");
  const prev=root.querySelector("[data-showcase-prev]"),next=root.querySelector("[data-showcase-next]");
  if(!viewport||!track||!title||!category||!price||!count||!prev||!next)return;
  const money=v=>"৳ "+new Intl.NumberFormat("en-BD",{maximumFractionDigits:0}).format(Number(v)||0);
  let items=[];
  try{
    if(typeof supabaseClient==="undefined")throw new Error("Store connection unavailable");
    const {data,error}=await supabaseClient.from("products")
      .select("id,name,price,category,image_url,active,featured,created_at")
      .eq("active",true).order("featured",{ascending:false}).order("created_at",{ascending:false}).limit(8);
    if(error)throw error;
    items=(data||[]).filter(p=>p.image_url).map(p=>({...p,model:p.image_url}));
  }catch(e){console.warn("MAN MODE showcase products unavailable",e);}
  if(!items.length){
    title.textContent="Explore MAN MODE";category.textContent="THE COLLECTION";
    price.textContent="New arrivals coming soon";count.textContent="";
    prev.disabled=next.disabled=true;return;
  }
  track.replaceChildren();
  items.forEach((item,i)=>{
    const card=document.createElement("article");card.className="studio-carousel-card";
    const link=document.createElement("a");link.className="studio-carousel-photo";link.href="product-detail.html?id="+encodeURIComponent(item.id);
    const wrap=document.createElement("span");wrap.className="studio-model-shot";
    const img=document.createElement("img");img.src=item.model;img.alt=item.name||"MAN MODE collection";img.loading=i===0?"eager":"lazy";img.decoding="async";wrap.append(img);link.append(wrap);
    const name=document.createElement("p");name.className="studio-carousel-card-title";name.textContent=item.name||"MAN MODE";
    const amount=document.createElement("p");amount.className="studio-carousel-card-price";amount.textContent=money(item.price);
    card.append(link,name,amount);track.append(card);
  });
  let index=0,timer=null,startX=0;
  const cards=()=>Array.from(track.children);
  function render(){
    const list=cards(),active=list[index];if(!active)return;
    track.style.transform="translate3d("+(viewport.clientWidth/2-active.offsetLeft-active.offsetWidth/2)+"px,0,0)";
    list.forEach((el,i)=>el.setAttribute("aria-current",i===index?"true":"false"));
    title.textContent=items[index].name||"MAN MODE";
    category.textContent=String(items[index].category||"MAN MODE").toUpperCase();
    price.textContent=money(items[index].price);
    count.textContent=String(index+1).padStart(2,"0")+" / "+String(items.length).padStart(2,"0");
  }
  const move=step=>{index=(index+step+items.length)%items.length;render();};
  prev.addEventListener("click",()=>{move(-1);restart();});
  next.addEventListener("click",()=>{move(1);restart();});
  viewport.addEventListener("touchstart",e=>{startX=e.touches[0].clientX;},{passive:true});
  viewport.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45){move(dx<0?1:-1);restart();}},{passive:true});
  window.addEventListener("resize",render);
  const stop=()=>{if(timer)clearInterval(timer);timer=null;};
  const restart=()=>{stop();if(items.length>1)timer=setInterval(()=>{if(!document.hidden)move(1);},4800);};
  root.addEventListener("mouseenter",stop);root.addEventListener("mouseleave",restart);
  document.addEventListener("visibilitychange",()=>document.hidden?stop():restart());
  const menu=root.closest("body")?.querySelector("[data-menu-toggle]");
  const drawer=document.querySelector("[data-menu-drawer]");
  if(menu&&drawer)menu.addEventListener("click",()=>{drawer.hidden=!drawer.hidden;menu.setAttribute("aria-expanded",String(!drawer.hidden));});
  render();restart();
});