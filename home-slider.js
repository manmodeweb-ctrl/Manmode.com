// MAN MODE Featured Look: clearly labelled demo products with automatic and manual sliding.
// This script changes only the existing Featured Look carousel.
document.addEventListener("DOMContentLoaded", () => {
  const root=document.querySelector("[data-theme-showcase]");
  if(!root||root.dataset.sliderReady==="1")return;
  root.dataset.sliderReady="1";
  const viewport=root.querySelector("[data-carousel-viewport]");
  const track=root.querySelector("[data-carousel-track]");
  const title=root.querySelector("[data-showcase-name]");
  const category=root.querySelector("[data-showcase-category]");
  const price=root.querySelector("[data-showcase-price]");
  const count=root.querySelector("[data-showcase-count]");
  const prev=root.querySelector("[data-showcase-prev]");
  const next=root.querySelector("[data-showcase-next]");
  if(!viewport||!track||!title||!category||!price||!count||!prev||!next)return;

  const demoItems=[
    {name:"Essential Overshirt",category:"SHIRTS",price:1850,model:"https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85",product:"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=700&q=85"},
    {name:"Classic Heavyweight Hoodie",category:"HOODIES",price:2200,model:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",product:"https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=85"},
    {name:"Everyday Essential Tee",category:"T-SHIRTS",price:950,model:"https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85",product:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=85"},
    {name:"Minimal Utility Jacket",category:"OUTERWEAR",price:2850,model:"https://images.unsplash.com/photo-1506629905607-d9a6d3a3c7d4?auto=format&fit=crop&w=900&q=85",product:"https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=700&q=85"},
    {name:"Relaxed Everyday Shirt",category:"SHIRTS",price:1650,model:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85",product:"https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=700&q=85"},
    {name:"Modern Streetwear Look",category:"COLLECTION",price:2450,model:"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=85",product:"https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=700&q=85"}
  ];
  demoItems.forEach((item,i)=>{
    const card=document.createElement("article");card.className="studio-carousel-card";
    const link=document.createElement("a");link.href="products.html";link.className="studio-carousel-photo";link.setAttribute("aria-label","Demo preview: "+item.name);
    const modelWrap=document.createElement("span");modelWrap.className="studio-model-shot";
    const model=document.createElement("img");model.src=item.model;model.alt="Studio model wearing a "+item.category.toLowerCase()+" look";model.loading=i===0?"eager":"lazy";model.decoding="async";modelWrap.append(model);
    const productWrap=document.createElement("span");productWrap.className="studio-product-shot";
    const product=document.createElement("img");product.src=item.product;product.alt="Sample product image: "+item.name;product.loading=i===0?"eager":"lazy";product.decoding="async";productWrap.append(product);
    link.append(modelWrap,productWrap);
    const name=document.createElement("p");name.className="studio-carousel-card-title";name.textContent=item.name;
    const amount=document.createElement("p");amount.className="studio-carousel-card-price";amount.textContent="৳ "+new Intl.NumberFormat("en-BD").format(item.price);
    const tag=document.createElement("span");tag.className="studio-demo-tag";tag.textContent="DEMO PREVIEW · NOT LIVE INVENTORY";
    card.append(link,name,amount,tag);track.append(card);
  });

  let index=0,timer=null,startX=0;
  const cards=()=>Array.from(track.children);
  const render=()=>{
    const list=cards(),active=list[index];if(!active)return;
    const x=viewport.clientWidth/2-active.offsetLeft-active.offsetWidth/2;
    track.style.transform="translate3d("+x+"px,0,0)";
    list.forEach((card,i)=>card.setAttribute("aria-current",i===index?"true":"false"));
    title.textContent=demoItems[index].name;
    category.textContent=demoItems[index].category+" · DEMO";
    price.textContent="৳ "+new Intl.NumberFormat("en-BD").format(demoItems[index].price)+" · SAMPLE PRICE";
    count.textContent=String(index+1).padStart(2,"0")+" / "+String(demoItems.length).padStart(2,"0");
  };
  const move=step=>{index=(index+step+demoItems.length)%demoItems.length;render();};
  prev.addEventListener("click",()=>move(-1));
  next.addEventListener("click",()=>move(1));
  viewport.addEventListener("touchstart",e=>{startX=e.touches[0].clientX;},{passive:true});
  viewport.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45)move(dx<0?1:-1);},{passive:true});
  window.addEventListener("resize",render);
  render();
  timer=window.setInterval(()=>{if(!document.hidden)move(1);},4200);
  root.addEventListener("mouseenter",()=>window.clearInterval(timer));
  root.addEventListener("mouseleave",()=>{window.clearInterval(timer);timer=window.setInterval(()=>{if(!document.hidden)move(1);},4200);});
});
