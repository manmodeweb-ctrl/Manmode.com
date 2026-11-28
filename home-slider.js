// Single owner for the MAN MODE paired studio slider.
document.addEventListener("DOMContentLoaded", async () => {
  const root = document.querySelector("[data-theme-showcase]");
  if (!root || root.dataset.sliderReady === "1") return;
  root.dataset.sliderReady = "1";
  const modelImages = [
    "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=85",
    "https://images.unsplash.com/photo-1506629905607-d9a6d3a3c7d4?auto=format&fit=crop&w=900&q=85",
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85",
    "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=85"
  ];
  const fallback = [
    {id:"demo-1",name:"Essential Overshirt",category:"SHIRTS",price:1850,image_url:"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85"},
    {id:"demo-2",name:"Classic Hoodie",category:"HOODIES",price:2200,image_url:"https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85"},
    {id:"demo-3",name:"Everyday Tee",category:"T-SHIRTS",price:950,image_url:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85"},
    {id:"demo-4",name:"Utility Jacket",category:"OUTERWEAR",price:2850,image_url:"https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85"}
  ];
  let items = [];
  try {
    if (typeof supabaseClient !== "undefined") {
      const {data,error}=await supabaseClient.from("products").select("id,name,price,category,image_url,featured,active,created_at").eq("active",true).order("featured",{ascending:false}).order("created_at",{ascending:false}).limit(8);
      if (error) throw error;
      items = data || [];
    }
  } catch (e) { console.warn("Slider product fetch failed; using preview products.",e); }
  if (!items.length) items = fallback;
  const model=root.querySelector("[data-showcase-model]");
  const modelLink=root.querySelector("[data-showcase-model-link]");
  const product=root.querySelector("[data-showcase-image]");
  const productLink=root.querySelector("[data-showcase-link]");
  const category=root.querySelector("[data-showcase-category]");
  const name=root.querySelector("[data-showcase-name]");
  const price=root.querySelector("[data-showcase-price]");
  const count=root.querySelector("[data-showcase-count]");
  const prev=root.querySelector("[data-showcase-prev]");
  const next=root.querySelector("[data-showcase-next]");
  let index=0;
  const render=()=>{
    const p=items[index];
    model.src=modelImages[index%modelImages.length];
    model.alt="Studio model wearing a MAN MODE inspired look";
    product.src=p.image_url||"https://placehold.co/900x1100/f4f4f4/111?text=MAN+MODE";
    product.alt=p.name||"MAN MODE product";
    const href=String(p.id||"").startsWith("demo-")?"products.html":"product-detail.html?id="+encodeURIComponent(p.id);
    productLink.href=href;modelLink.href=href;
    category.textContent=p.category||"FEATURED COLLECTION";
    name.textContent=p.name||"MAN MODE";
    price.textContent="৳ "+new Intl.NumberFormat("en-BD",{maximumFractionDigits:0}).format(Number(p.price)||0);
    count.textContent=String(index+1).padStart(2,"0")+" / "+String(items.length).padStart(2,"0");
  };
  const move=step=>{index=(index+step+items.length)%items.length;render();};
  prev.addEventListener("click",()=>move(-1));
  next.addEventListener("click",()=>move(1));
  render();
  // Autoplay is independent of hover/touch and never gets cancelled by manual controls.
  window.setInterval(()=>{if(!document.hidden)move(1);},4500);
});
