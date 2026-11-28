// MAN MODE — ON THE RAIL: one hanger/product per swipe with selected-item details.
document.addEventListener("DOMContentLoaded", () => {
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
  let timer=null,active=0,selectedSize="";
  const items=()=>Array.from(track.querySelectorAll(".rail-product"));
  const moneyText=el=>el?.textContent?.trim()||"";
  function select(index,scroll=true){
    const list=items(); if(!list.length)return;
    active=(index+list.length)%list.length;
    list.forEach((el,i)=>{el.classList.toggle("is-active",i===active);el.setAttribute("aria-current",i===active?"true":"false");});
    const item=list[active],name=moneyText(item.querySelector("h3")),price=moneyText(item.querySelector(".rail-product-price"));
    if(detailName)detailName.textContent=name;
    if(detailPrice)detailPrice.textContent=price;
    if(detailSizes){
      detailSizes.replaceChildren();selectedSize="";
      const source=item.querySelector(".rail-sizes");
      Array.from(source?.querySelectorAll(".rail-size")||[]).forEach(chip=>{
        const size=chip.textContent.trim(),button=document.createElement("button");
        button.type="button";button.className="rail-detail-size";button.textContent=size;button.setAttribute("aria-pressed","false");
        button.addEventListener("click",()=>{selectedSize=size;detailSizes.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));});
        detailSizes.append(button);
      });
    }
    if(availability)availability.href="products.html";
    count.textContent=String(active+1).padStart(2,"0")+" / "+String(list.length).padStart(2,"0");
    if(scroll){const target=list[active];track.scrollTo({left:target.offsetLeft,behavior:"smooth"});}
  }
  function move(dir){select(active+dir);}
  function stop(){if(timer)clearInterval(timer);timer=null;}
  function start(){stop();timer=setInterval(()=>{if(!document.hidden)move(1);},4200);}
  prev.addEventListener("click",()=>{move(-1);start();});
  next.addEventListener("click",()=>{move(1);start();});
  track.addEventListener("click",e=>{const item=e.target.closest(".rail-product");if(item){select(items().indexOf(item),false);start();}});
  let scrollTimer;
  track.addEventListener("scroll",()=>{
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(()=>{
      const list=items();if(!list.length)return;
      const center=track.scrollLeft+track.clientWidth/2;
      let best=0,dist=Infinity;
      list.forEach((el,i)=>{const d=Math.abs(el.offsetLeft+el.offsetWidth/2-center);if(d<dist){dist=d;best=i;}});
      if(best!==active)select(best,false);
    },90);
  },{passive:true});
  root.addEventListener("mouseenter",stop);
  root.addEventListener("mouseleave",start);
  root.addEventListener("touchstart",stop,{passive:true});
  root.addEventListener("touchend",start,{passive:true});
  document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
  const observer=new MutationObserver(()=>{if(items().length){select(0,false);start();}});
  observer.observe(track,{childList:true});
  if(items().length){select(0,false);start();}
});