// MAN MODE white-background studio model carousel. This controls only the first homepage section.
document.addEventListener("DOMContentLoaded", async () => {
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
  const models=[
    "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=90",
    "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1000&q=90",
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=90",
    "https://images.unsplash.com/photo-1506629905607-d9a6d3a3c7d4?auto=format&fit=crop&w=1000&q=90"
  ];
  let products=[];
  try{
    if(typeof supabaseClient!=="undefined"){
      const {data,error}=await supabaseClient.from("products").select("id,name,price,category,active,featured,created_at").eq("active",true).order("featured",{ascending:false}).order("created_at",{ascending:false}).limit(8);
      if(error)throw error;
      products=data||[];
    }
  }catch(error){console.warn("Studio carousel could not load live product labels:",error);}
  if(!products.length)products=[
    {id:"demo-1",name:"The Alps Knit",category:"KNITWEAR",price:2000},
    {id:"demo-2",name:"Alpine Knit",category:"KNITWEAR",price:2000},
    {id:"demo-3",name:"Office Hours Sweatshirt",category:"SWEATSHIRTS",price:1200},
    {id:"demo-4",name:"Essential Studio Look",category:"COLLECTION",price:1850}
  ];
  const items=products.slice(0,models.length);
  items.forEach((item,i)=>{
    const card=document.createElement("article");card.className="studio-carousel-card";
    const link=document.createElement("a");link.href=item.id&&String(item.id).startsWith("demo-")?"products.html":"product-detail.html?id="+encodeURIComponent(item.id);
    link.className="studio-carousel-photo";
    const img=document.createElement("img");img.src=models[i%models.length];img.alt=(item.name||"MAN MODE collection")+" model";img.loading=i===0?"eager":"lazy";img.decoding="async";
    link.append(img);
    const name=document.createElement("p");name.className="studio-carousel-card-title";name.textContent=item.name||"MAN MODE";
    const amount=document.createElement("p");amount.className="studio-carousel-card-price";amount.textContent="Tk "+new Intl.NumberFormat("en-BD",{maximumFractionDigits:0}).format(Number(item.price)||0)+".00";
    card.append(link,name,amount);track.append(card);
  });
  let index=0,timer=null,startX=0;
  const cards=()=>Array.from(track.children);
  const render=()=>{
    const list=cards(),active=list[index];if(!active)return;
    const x=viewport.clientWidth/2-active.offsetLeft-active.offsetWidth/2;
    track.style.transform="translate3d("+x+"px,0,0)";
    list.forEach((card,i)=>{card.setAttribute("aria-current",i===index?"true":"false");});
    title.textContent=items[index].name||"MAN MODE";
    category.textContent=items[index].category||"MAN MODE COLLECTION";
    price.textContent="Tk "+new Intl.NumberFormat("en-BD",{maximumFractionDigits:0}).format(Number(items[index].price)||0)+".00";
    count.textContent=String(index+1).padStart(2,"0")+" / "+String(items.length).padStart(2,"0");
  };
  const move=step=>{index=(index+step+items.length)%items.length;render();};
  prev.addEventListener("click",()=>move(-1));next.addEventListener("click",()=>move(1));
  viewport.addEventListener("touchstart",e=>{startX=e.touches[0].clientX;},{passive:true});
  viewport.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45)move(dx<0?1:-1);},{passive:true});
  window.addEventListener("resize",render);
  render();
  timer=window.setInterval(()=>{if(!document.hidden)move(1);},4200);
});
