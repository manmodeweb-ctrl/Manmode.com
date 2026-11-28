// MAN MODE homepage visual demo fallback. These are clearly labelled sample items, not live inventory.
document.addEventListener("DOMContentLoaded", () => {
  const money = n => "৳ " + new Intl.NumberFormat("en-BD").format(n);
  const demoItems = [
    {id:"demo-overshirt",name:"Essential Overshirt",category:"SHIRTS",price:1850,image:"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85",sizes:["M","L","XL","XXL"]},
    {id:"demo-hoodie",name:"Classic Heavyweight Hoodie",category:"HOODIES",price:2200,image:"https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85",sizes:["M","L","XL"]},
    {id:"demo-tee",name:"Everyday Essential Tee",category:"T-SHIRTS",price:950,image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",sizes:["S","M","L","XL"]},
    {id:"demo-jacket",name:"Minimal Utility Jacket",category:"OUTERWEAR",price:2850,image:"https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85",sizes:["M","L","XL"]}
  ];
  const grid=document.querySelector("[data-home-products]");
  if(grid && !grid.children.length){
    const status=document.querySelector("[data-products-status]");
    if(status) status.textContent="DEMO PREVIEW · Sample products only — replace with your real products later in Admin.";
    demoItems.forEach(p=>{
      const card=document.createElement("article");card.className="shop-card demo-card";
      card.innerHTML='<div class="shop-card-image"><img loading="lazy" alt=""></div><div class="shop-card-details"><p class="shop-card-category"></p><h3></h3><p class="shop-card-price"></p><span class="demo-label">DEMO ITEM · NOT FOR SALE</span><div class="demo-size-row"></div><a class="shop-card-view" href="products.html">VIEW COLLECTION ↗</a></div>';
      card.querySelector("img").src=p.image;card.querySelector("img").alt=p.name;
      card.querySelector(".shop-card-category").textContent=p.category;
      card.querySelector("h3").textContent=p.name;card.querySelector(".shop-card-price").textContent=money(p.price);
      p.sizes.forEach(s=>{const chip=document.createElement("span");chip.className="demo-size";chip.textContent=s;card.querySelector(".demo-size-row").append(chip);});
      grid.append(card);
    });
  }
  const showcase=document.querySelector("[data-theme-showcase]");
  if(showcase){
    let current=0;
    const image=showcase.querySelector("[data-showcase-image]"),link=showcase.querySelector("[data-showcase-link]");
    const category=showcase.querySelector("[data-showcase-category]"),name=showcase.querySelector("[data-showcase-name]"),price=showcase.querySelector("[data-showcase-price]");
    const render=()=>{const p=demoItems[current];image.src=p.image;image.alt=p.name+" demo product";link.href="products.html";category.textContent="DEMO FEATURED · "+p.category;name.textContent=p.name;price.textContent=money(p.price)+" · SAMPLE PRICE";};
    showcase.hidden=false;
    showcase.querySelector("[data-showcase-prev]").onclick=()=>{current=(current+demoItems.length-1)%demoItems.length;render();};
    showcase.querySelector("[data-showcase-next]").onclick=()=>{current=(current+1)%demoItems.length;render();};
    render();

    // Auto-advance every 5 seconds; pause while the visitor interacts or leaves the tab.
    let autoSlideTimer = null;
    const startAutoSlide = () => {
      if (autoSlideTimer !== null || document.hidden) return;
      autoSlideTimer = window.setInterval(() => {
        current = (current + 1) % demoItems.length;
        render();
      }, 5000);
    };
    const stopAutoSlide = () => {
      if (autoSlideTimer !== null) {
        window.clearInterval(autoSlideTimer);
        autoSlideTimer = null;
      }
    };
    showcase.addEventListener("mouseenter", stopAutoSlide);
    showcase.addEventListener("mouseleave", startAutoSlide);
    showcase.addEventListener("focusin", stopAutoSlide);
    showcase.addEventListener("focusout", startAutoSlide);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAutoSlide();
      else startAutoSlide();
    });
    startAutoSlide();
  }
  const rail=document.querySelector("[data-rail-products]");
  if(rail && !rail.children.length){
    rail.replaceChildren();
    demoItems.forEach(p=>{
      const item=document.createElement("article");item.className="rail-product";
      item.innerHTML='<a class="rail-product-image" href="products.html"><img loading="lazy" alt=""></a><h3></h3><p class="rail-product-price"></p><div class="rail-sizes"></div><span class="demo-label">DEMO · SAMPLE AVAILABILITY</span><a class="rail-availability" href="products.html">SEE AVAILABILITY <span>→</span></a>';
      item.querySelector("img").src=p.image;item.querySelector("img").alt=p.name;
      item.querySelector("h3").textContent=p.name;item.querySelector(".rail-product-price").textContent=money(p.price)+" · SAMPLE";
      p.sizes.forEach(s=>{const chip=document.createElement("span");chip.className="rail-size";chip.textContent=s;item.querySelector(".rail-sizes").append(chip);});
      rail.append(item);
    });
  }
  const reviewGrid=document.querySelector("[data-reviews-grid]");
  if(reviewGrid && (!reviewGrid.children.length || reviewGrid.querySelector(".review-empty"))){
    reviewGrid.replaceChildren();
    ["A clean look, simple details and an easy everyday style.","The collection layout makes it easy to explore different pieces.","A minimal wardrobe edit with a confident point of view."].forEach((quote,i)=>{
      const card=document.createElement("article");card.className="review-card demo-review";
      const label=document.createElement("span");label.className="demo-label";label.textContent="SAMPLE REVIEW";
      const p=document.createElement("p");p.textContent=quote;
      const name=document.createElement("strong");name.textContent="DEMO CUSTOMER "+(i+1);
      card.append(label,p,name);reviewGrid.append(card);
    });
  }
});
