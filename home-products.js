// MAN MODE editorial product grid — real inventory, progressive show-more.
document.addEventListener("DOMContentLoaded", async () => {
  const grid=document.querySelector("[data-home-products]");
  const status=document.querySelector("[data-products-status]");
  const count=document.querySelector("[data-products-count]");
  const more=document.querySelector("[data-show-more]");
  if(!grid)return;
  let products=[],shown=8;
  const render=()=>{
    grid.replaceChildren();
    products.slice(0,shown).forEach(p=>{
      const card=document.createElement("article");card.className="shop-card";
      const link=document.createElement("a");link.className="product-detail-link";link.href="product-detail.html?id="+encodeURIComponent(p.id);
      const media=document.createElement("div");media.className="shop-card-image";
      const img=document.createElement("img");img.loading="lazy";img.src=p.image_url||"https://placehold.co/700x800/f4f4f4/111?text=MAN+MODE";img.alt=p.name||"MAN MODE product";media.append(img);link.append(media);
      const details=document.createElement("div");details.className="shop-card-details";
      const name=document.createElement("h3");name.textContent=p.name||"MAN MODE";
      const price=document.createElement("p");price.className="shop-card-price";price.textContent="Tk "+new Intl.NumberFormat("en-BD",{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(p.price)||0);
      details.append(name,price);card.append(link,details);grid.append(card);
    });
    if(count)count.textContent="Showing "+Math.min(shown,products.length)+" of "+products.length+" Products";
    if(more){more.hidden=shown>=products.length;more.textContent="Show more  +";}
  };
  if(more)more.addEventListener("click",()=>{shown+=8;render();});
  try{
    if(typeof supabaseClient==="undefined")throw new Error("Store connection unavailable");
    const {data,error}=await supabaseClient.from("products")
      .select("id,name,price,image_url,active,created_at")
      .eq("active",true).order("created_at",{ascending:false});
    if(error)throw error;
    products=Array.isArray(data)?data.filter(p=>p.image_url):[];
    if(status)status.textContent=products.length?"":"Products will appear here when added through the MAN MODE admin panel.";
    render();
  }catch(e){
    console.error("MAN MODE product grid:",e);
    if(status)status.textContent="Products are temporarily unavailable.";
    if(count)count.textContent="";
  }
});