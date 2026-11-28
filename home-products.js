// MAN MODE homepage product grid: render demo cards immediately, then replace with admin inventory.
document.addEventListener("DOMContentLoaded",()=>{
  const grid=document.querySelector("[data-home-products]");
  const status=document.querySelector("[data-products-status]");
  const count=document.querySelector("[data-products-count]");
  const more=document.querySelector("[data-show-more]");
  if(!grid)return;

  const demo=[
    {id:"demo-01",name:"Classic Textured Polo Shirt",price:590,old:1490,discount:60,image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85"},
    {id:"demo-02",name:"Everyday Relaxed Fit Shirt",price:650,old:1590,discount:59,image:"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85"},
    {id:"demo-03",name:"Cable Knit Polo Brown",price:550,old:1450,discount:62,image:"https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=85"},
    {id:"demo-04",name:"Classic Half Sleeve Green",price:590,old:1490,discount:60,image:"https://images.unsplash.com/photo-1627225924765-552d49cf47ad?auto=format&fit=crop&w=900&q=85"},
    {id:"demo-05",name:"Premium Waffle T-Shirt",price:490,old:1290,discount:62,image:"https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=85"},
    {id:"demo-06",name:"Essential Black Polo",price:620,old:1590,discount:61,image:"https://images.unsplash.com/photo-1618354691229-88d47f285158?auto=format&fit=crop&w=900&q=85"},
    {id:"demo-07",name:"Minimal Casual Overshirt",price:790,old:1890,discount:58,image:"https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85"},
    {id:"demo-08",name:"Daily Classic White Shirt",price:590,old:1490,discount:60,image:"https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=85"},
    {id:"demo-09",name:"Modern Fit Casual Tee",price:450,old:1190,discount:62,image:"https://images.unsplash.com/photo-1523398002811-999ca8?auto=format&fit=crop&w=900&q=85"},
    {id:"demo-10",name:"Signature Everyday Shirt",price:690,old:1690,discount:59,image:"https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85"}
  ];
  let products=demo.slice(),shown=8,isDemo=true;
  const money=v=>"৳"+new Intl.NumberFormat("en-BD",{maximumFractionDigits:0}).format(Number(v)||0);
  function render(){
    grid.replaceChildren();
    products.slice(0,shown).forEach((p,i)=>{
      const card=document.createElement("article");card.className="shop-card reference-product-card";
      const link=document.createElement("a");link.className="product-detail-link";link.href=String(p.id).startsWith("demo-")?"products.html":"product-detail.html?id="+encodeURIComponent(p.id);
      const media=document.createElement("div");media.className="shop-card-image reference-product-image";
      const img=document.createElement("img");img.loading=i<4?"eager":"lazy";img.decoding="async";img.src=p.image_url||p.image||"https://placehold.co/700x800/f4f4f4/111?text=MAN+MODE";img.alt=p.name||"MAN MODE product";
      img.onerror=()=>{img.onerror=null;img.src="https://placehold.co/700x800/f4f4f4/111?text=MAN+MODE";};
      media.append(img);
      const discount=Number(p.discount||((Number(p.old_price||p.old)>Number(p.price))?Math.round((1-Number(p.price)/Number(p.old_price||p.old))*100):0));
      if(discount){const badge=document.createElement("span");badge.className="reference-discount";badge.textContent="-"+discount+"%";media.append(badge);}
      link.append(media);
      const details=document.createElement("div");details.className="shop-card-details reference-product-details";
      const name=document.createElement("h3");name.textContent=p.name||"MAN MODE";
      const prices=document.createElement("div");prices.className="reference-product-prices";
      const old=Number(p.old_price||p.old||0);
      if(old>Number(p.price)){const was=document.createElement("del");was.textContent=money(old);prices.append(was);}
      const now=document.createElement("strong");now.textContent=money(p.price);prices.append(now);
      const order=document.createElement("a");order.className="reference-order-button";order.href=link.href;order.textContent="ORDER NOW";
      details.append(name,prices,order);card.append(link,details);grid.append(card);
    });
    if(count)count.textContent="Showing "+Math.min(shown,products.length)+" of "+products.length+" Products";
    if(more){more.hidden=shown>=products.length;more.textContent="Show more  +";}
  }
  if(more)more.addEventListener("click",()=>{shown+=8;render();});
  // Demo cards appear immediately, so the collection is never an empty block while loading.
  render();
  if(status)status.textContent="DEMO PRODUCTS · YOU CAN REPLACE THESE FROM THE ADMIN DASHBOARD";
  (async()=>{
    try{
      if(typeof supabaseClient==="undefined")return;
      const {data,error}=await Promise.race([
        supabaseClient.from("products").select("*").eq("active",true).order("created_at",{ascending:false}),
        new Promise((_,reject)=>setTimeout(()=>reject(new Error("product query timed out")),6000))
      ]);
      if(error)throw error;
      const live=Array.isArray(data)?data.filter(p=>p&&p.image_url):[];
      if(live.length){products=live;shown=8;isDemo=false;render();if(status)status.textContent="";}
    }catch(e){console.warn("MAN MODE demo product grid remains visible:",e);}
  })();
});