// MAN MODE live theme loader. Public visitors can read only the active_theme row.
document.addEventListener("DOMContentLoaded",async()=>{
  try{
    if(typeof supabaseClient==="undefined")return;
    const {data,error}=await supabaseClient.from("site_settings").select("value").eq("key","active_theme").maybeSingle();
    if(error)console.warn("MAN MODE theme settings unavailable:",error.message);
    const t=data?.value||{},root=document.documentElement,sections=t.sections||{},contact=t.contact||{};
    const colors={bg:"#ffffff",surface:"#ffffff",text:"#111111",muted:"#666666",accent:"#111111"};
    const visibilityStyle=document.createElement("style");
    visibilityStyle.textContent=`
      .product-showcase{padding:0;background:#fff;border-bottom:1px solid #e8e8e8}
      .studio-slide{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(360px,.85fr);min-height:650px;max-width:1600px;margin:auto}
      .studio-model{min-height:650px;background:#eee;overflow:hidden}
      .studio-model img{display:block;width:100%;height:100%;min-height:650px;object-fit:cover;object-position:center 28%}
      .studio-product-panel{padding:65px clamp(24px,5vw,82px);display:flex;flex-direction:column;justify-content:center;min-width:0}
      .studio-kicker{font-size:10px;letter-spacing:3px;font-weight:800;color:#777;margin-bottom:22px}
      .studio-product-panel>h2{font:800 clamp(38px,5vw,68px)/.98 Manrope,sans-serif;letter-spacing:-3px;color:#111;margin-bottom:16px}
      .studio-product-panel>h2 span{font-weight:400}
      .studio-intro{font-size:13px;color:#666;margin-bottom:28px}
      .showcase-stage{display:grid;grid-template-columns:34px minmax(0,1fr) 34px;gap:9px;align-items:center}
      .showcase-image-link{display:block;height:clamp(220px,27vw,340px);min-height:220px;background:#f5f5f5;overflow:hidden}
      .showcase-image-link img{width:100%;height:100%;object-fit:contain;display:block}
      .showcase-arrow{width:32px;height:32px;border:1px solid #bbb;border-radius:50%;background:#fff;color:#111;font-size:18px;cursor:pointer}
      .showcase-caption{padding-top:13px;text-align:center}
      .showcase-caption p{font-size:9px;letter-spacing:2px;color:#777}
      .showcase-caption h3{font:700 15px Manrope,sans-serif;margin:4px 0;color:#111}
      .showcase-caption span{font-size:12px;color:#111}
      .studio-controls{display:flex;align-items:center;gap:9px;margin-top:25px;font-size:9px;letter-spacing:1.8px;font-weight:800;color:#555}
      .studio-live-dot{width:7px;height:7px;border-radius:50%;background:#111}
      .studio-count{margin-left:auto;font-variant-numeric:tabular-nums}
      @media(max-width:760px){.studio-slide{grid-template-columns:1fr;min-height:0}.studio-model{min-height:0;height:112vw;max-height:560px}.studio-model img{min-height:0;height:100%;object-position:center 25%}.studio-product-panel{padding:38px 6% 34px}.studio-product-panel>h2{font-size:clamp(38px,11vw,58px)}.showcase-image-link{height:76vw;min-height:230px;max-height:360px}.studio-controls{margin-top:19px}}

      [hidden]{display:none!important}:root{--bg:#fff;--surface:#fff;--surface-light:#f5f5f5;--text:#111;--muted:#666;--gold:#111;--border:rgba(0,0,0,.14)}
      html,body{background:#fff!important;color:#111!important}.announcement{background:#fff!important;color:#111!important;border-bottom:1px solid #ddd}
      .site-header{background:#fff!important;color:#111!important;border-bottom:1px solid #ddd}.brand-name,.main-nav a,.header-cart,.footer-brand,.site-footer,.footer-bottom,.footer-bottom a{color:#111!important}
      .hero{min-height:420px;position:relative;padding:65px 8%;display:grid;grid-template-columns:1fr 1fr;align-items:center;background:#f3f3f3!important;overflow:hidden}.hero::after{content:"";position:absolute;right:0;top:0;width:50%;height:100%;background:var(--hero-image) center/cover no-repeat}.hero-shade{display:none!important}.hero-content{z-index:2;max-width:500px}.hero-index{display:none!important}.hero h1{font-size:clamp(42px,6vw,76px);letter-spacing:-3px}.hero-copy{color:#555!important}.primary-link{background:#111!important;color:#fff!important}@media(max-width:700px){.hero{grid-template-columns:1fr;padding:300px 7% 48px;min-height:560px}.hero::after{width:100%;height:260px;right:0;top:0}.hero h1{font-size:clamp(38px,10vw,58px)}}
      .hero h1,.brand-story h2,.contact-strip h2,.section-heading h2,.product-section-heading h2{color:#111!important}.hero h1 em,.brand-story h2 em{color:#111!important}
      .eyebrow,.hero-index,.hero-copy,.section-note,.brand-story>p:not(.eyebrow){color:#555!important}
      .primary-link,.home-add-cart,.home-buy-now,.catalog-add,.detail-add,.checkout-form button,.cart-action{background:#111!important;color:#fff!important;border:1px solid #111!important}
      .category-tile,.shop-card,.catalog-card,.brand-story,.site-footer,.cart-summary,.empty-cart,.checkout-form,.checkout-summary{background:#fff!important;color:#111!important;border:1px solid #ddd!important}
      .category-tile span:last-child,.shop-card-details h3,.catalog-card h2,.detail-info h1,.detail-price,.catalog-card-price,.shop-card-price{color:#111!important}
      .shop-card-category,.catalog-card-category,.shop-tag,.text-link,.contact-detail,.footer-socials a{color:#111!important}.shop-tag{background:#fff!important;border:1px solid #111}
      .variant-label,.variant-option,.detail-option{color:#111!important}.variant-option,.detail-option{background:#fff!important;border:1px solid #aaa!important}
      .variant-option[aria-pressed=true],.detail-option[aria-pressed=true]{background:#111!important;color:#fff!important;border-color:#111!important}
      .detail-photo,.shop-card-image,.catalog-card-image{background:#f4f4f4!important}.detail-description,.catalog-intro,.catalog-status,.products-status{color:#666!important}
      .contact-link{background:#111!important;color:#fff!important;border-color:#111!important}.legal-footer-links{border-color:#ddd!important}.legal-footer-links a{color:#555!important}
      .cart-row{border-color:#ddd!important}.cart-row p{color:#111!important}.cart-qty,.checkout-form input,.checkout-form textarea{background:#fff!important;color:#111!important;border:1px solid #ccc!important}
      .product-showcase{padding:28px 5% 34px;background:#fff;text-align:center;border-bottom:1px solid #eee}
      .showcase-stage{display:grid;grid-template-columns:42px minmax(0,650px) 42px;gap:12px;align-items:center;justify-content:center}
      .showcase-image-link{display:block;height:min(58vw,560px);min-height:300px;background:#f5f5f5;overflow:hidden}.showcase-image-link img{width:100%;height:100%;object-fit:contain;display:block}
      .showcase-arrow{width:38px;height:38px;border:1px solid #aaa;border-radius:50%;background:#fff;color:#111;font-size:20px;cursor:pointer}
      .showcase-caption{padding-top:15px}.showcase-caption p{font-size:9px;letter-spacing:2px;color:#777}.showcase-caption h2{font:700 17px Manrope,sans-serif;margin:5px 0;color:#111}.showcase-caption span{font-size:12px;color:#111}
      .on-rail-section{padding:75px 6%;background:#fff;color:#111;overflow:hidden}.on-rail-heading{text-align:center;margin-bottom:30px}.on-rail-heading h2{font:800 clamp(30px,5vw,48px) Manrope,sans-serif;letter-spacing:-2px}.on-rail-heading>p:last-child{font-size:12px;color:#666;margin-top:8px}
      .rail-products{display:flex;gap:22px;overflow-x:auto;padding:10px 4px 22px;scroll-snap-type:x mandatory}.rail-product{flex:0 0 min(270px,72vw);scroll-snap-align:center;text-align:center}
      .rail-product-image{height:300px;background:#f4f4f4;display:block;overflow:hidden}.rail-product-image img{width:100%;height:100%;object-fit:contain;display:block}
      .rail-product h3{font:600 13px Manrope,sans-serif;margin:14px 0 5px;color:#111}.rail-product-price{font-size:12px;color:#555}
      .rail-sizes{display:flex;justify-content:center;gap:7px;flex-wrap:wrap;margin:13px 0}.rail-size{border:1px solid #bbb;padding:5px 8px;font-size:9px;color:#111}
      .rail-availability{display:inline-flex;align-items:center;gap:12px;border:1px solid #111;border-radius:24px;padding:7px 8px 7px 15px;background:#fff;color:#111;font-size:9px;font-weight:800;letter-spacing:.7px}
      .rail-availability span{display:inline-grid;place-items:center;width:25px;height:25px;background:#111;color:#fff;border-radius:50%;font-size:15px}
      .customer-reviews{padding:90px 7%;background:#fff;color:#111}.reviews-heading{text-align:center;margin-bottom:35px}.reviews-heading h2{font:800 clamp(28px,4vw,46px) Manrope,sans-serif;letter-spacing:-1.5px}
      .reviews-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.review-card{padding:25px;border:1px solid #ddd;background:#fff}
      .review-card span{letter-spacing:2px;font-size:12px}.review-card p{margin:16px 0;color:#444;font-size:13px;line-height:1.8}.review-card strong{font-size:10px;letter-spacing:1px}
      @media(max-width:700px){.showcase-stage{grid-template-columns:30px minmax(0,1fr) 30px;gap:6px}.showcase-image-link{min-height:290px;height:105vw}.showcase-arrow{width:29px;height:29px;font-size:16px}.on-rail-section{padding:60px 5%}.rail-product-image{height:260px}.reviews-grid{grid-template-columns:1fr}.customer-reviews{padding:65px 5%}}
    `;
    visibilityStyle.textContent += `
      /* Compact paired studio slider: no oversized standalone hero/model image. */
      .product-showcase{padding:12px 5% 16px!important;background:#fff!important;border-bottom:1px solid #eee}
      .studio-slider-top{max-width:1050px;margin:0 auto 8px;display:flex;justify-content:space-between;font:800 9px Manrope,sans-serif;letter-spacing:1.5px;color:#555}
      .studio-slide{display:grid!important;grid-template-columns:1fr 1fr!important;gap:10px;max-width:1050px!important;min-height:0!important;margin:0 auto}
      .studio-model,.showcase-image-link{position:relative;display:block!important;height:clamp(230px,39vw,470px)!important;min-height:0!important;max-height:470px;overflow:hidden;background:#f4f4f4}
      .studio-model img,.showcase-image-link img{display:block;width:100%;height:100%;min-height:0!important;object-fit:contain!important;object-position:center center}
      .studio-model img{object-fit:cover!important;object-position:center 25%}
      .studio-model span,.showcase-image-link span{position:absolute;left:10px;bottom:10px;background:rgba(255,255,255,.92);color:#111;padding:6px 8px;font:800 8px Manrope,sans-serif;letter-spacing:1px}
      .showcase-bottom{max-width:1050px;margin:10px auto 0;display:flex;align-items:center;justify-content:space-between;gap:10px}
      .showcase-caption{padding:0!important;text-align:left!important}.showcase-caption p{font-size:8px!important;letter-spacing:1.4px}.showcase-caption h2{font:800 15px Manrope,sans-serif!important;margin:2px 0!important;color:#111}.showcase-caption span{font-size:10px;color:#555}
      .showcase-controls{display:flex;align-items:center;gap:10px}.showcase-arrow{width:30px!important;height:30px!important;border:1px solid #bbb;border-radius:50%;background:#fff;color:#111;font-size:16px;cursor:pointer}
      .studio-count{font:700 9px Manrope,sans-serif;color:#555;white-space:nowrap}
      @media(max-width:700px){.product-showcase{padding:8px 10px 12px!important}.studio-slider-top{font-size:7px;margin-bottom:6px}.studio-slide{grid-template-columns:1fr 1fr!important;gap:6px}.studio-model,.showcase-image-link{height:clamp(205px,57vw,330px)!important;max-height:330px}.studio-model img{object-position:center 20%}.studio-model span,.showcase-image-link span{left:5px;bottom:5px;padding:5px;font-size:7px}.showcase-bottom{margin-top:8px}.showcase-caption p{font-size:7px!important}.showcase-caption h2{font-size:13px!important}.showcase-caption span{font-size:9px}.showcase-controls{gap:6px}.showcase-arrow{width:27px!important;height:27px!important}.studio-count{font-size:8px}}
      @media(prefers-reduced-motion:reduce){.product-showcase *{scroll-behavior:auto}}
`;
    visibilityStyle.textContent += `
      /* The old oversized standalone hero must not push the paired slider below the fold. */
      .hero{display:none!important;height:0!important;min-height:0!important;margin:0!important;padding:0!important}
      .product-showcase{display:block!important;margin:0!important}
      @media(max-width:700px){
        .product-showcase{padding:8px 10px 12px!important}
        .studio-slide{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:6px!important}
        .studio-model,.showcase-image-link{height:clamp(190px,55vw,300px)!important;min-height:0!important;max-height:300px!important}
      }
    `;
    visibilityStyle.textContent += "\n      /* ON THE RAIL — single source of truth, metallic rack and hanging garments */\n      .on-rail-section{position:relative!important;background:#fff!important;color:#111!important;padding:42px 0 38px!important;overflow:hidden!important}\n      .on-rail-heading{margin:0 0 58px!important;text-align:center!important}\n      .on-rail-heading h2{font:500 11px/1.2 Manrope,Arial,sans-serif!important;letter-spacing:.8px!important;color:#777!important}\n      .rail-products{position:relative!important;display:flex!important;align-items:flex-start!important;gap:0!important;width:100%!important;max-width:none!important;overflow-x:auto!important;overflow-y:visible!important;padding:0 0 12px!important;scroll-snap-type:x mandatory!important;scroll-behavior:smooth!important;scrollbar-width:none!important;-webkit-overflow-scrolling:touch!important}\n      .rail-products::-webkit-scrollbar{display:none!important}\n      .rail-products:before{content:\"\"!important;position:absolute!important;z-index:0!important;top:0!important;left:0!important;right:0!important;height:7px!important;border-radius:8px!important;background:linear-gradient(180deg,#fafafa 0%,#c5c8cc 22%,#65696e 54%,#b6b9bd 78%,#f5f5f5 100%)!important;box-shadow:0 3px 6px rgba(0,0,0,.18)!important}\n      .rail-product{position:relative!important;z-index:1!important;display:flex!important;flex:0 0 230px!important;width:230px!important;max-width:230px!important;min-width:0!important;flex-direction:column!important;align-items:center!important;padding:0 15px 8px!important;margin:0!important;text-align:center!important;scroll-snap-align:center!important;cursor:pointer!important;transform:none!important;opacity:1!important;transition:transform .35s ease!important}\n      .rail-product.is-active{transform:translateY(-2px)!important}\n      .rail-hanger-wrap{position:relative!important;z-index:2!important;display:flex!important;justify-content:center!important;align-items:flex-start!important;width:100%!important;height:44px!important;margin:0!important;padding:0!important}\n      .rail-hanger{display:block!important;width:104px!important;height:44px!important;max-width:104px!important;overflow:visible!important}\n      .rail-product-image{position:relative!important;display:flex!important;align-items:flex-start!important;justify-content:center!important;width:100%!important;height:270px!important;max-width:205px!important;margin:0 auto!important;padding:0!important;overflow:visible!important;background:transparent!important}\n      .rail-product-image img{display:block!important;width:100%!important;height:100%!important;object-fit:contain!important;object-position:center top!important;filter:drop-shadow(0 8px 8px rgba(0,0,0,.12))!important}\n      .rail-product h3{display:block!important;width:100%!important;margin:8px 0 0!important;padding:0!important;color:#333!important;font:500 10px/1.4 Manrope,Arial,sans-serif!important;letter-spacing:.2px!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important}\n      .rail-item-action{display:none!important}\n      .rail-carousel-controls{display:flex!important;align-items:center!important;justify-content:center!important;gap:17px!important;margin:10px auto 0!important;color:#555!important;font:500 9px Manrope,Arial,sans-serif!important;letter-spacing:1px!important}\n      .rail-carousel-controls button{display:grid!important;place-items:center!important;width:28px!important;height:28px!important;border:1px solid #bbb!important;border-radius:50%!important;background:#fff!important;color:#111!important;font-size:15px!important;cursor:pointer!important}\n      .rail-detail{display:none!important}\n      .rail-focus-panel{position:fixed;inset:0;z-index:9999;display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,.85fr);align-items:center;gap:30px;padding:50px clamp(18px,6vw,90px);background:#fff;color:#111;overflow:auto}\n      .rail-focus-panel[hidden]{display:none!important}\n      .rail-focus-close{position:absolute;top:22px;right:25px;border:0;background:none;color:#111;font:500 10px Manrope,sans-serif;letter-spacing:1.5px;cursor:pointer}\n      .rail-focus-image-wrap{display:flex;align-items:center;justify-content:center;min-height:360px;height:min(72vh,680px);background:#fafafa}\n      .rail-focus-image{display:block;width:100%;height:100%;object-fit:contain}\n      .rail-focus-info{max-width:430px}\n      .rail-focus-count{font:500 9px Manrope,sans-serif;letter-spacing:1.6px;color:#777}\n      .rail-focus-name{margin:16px 0 8px;color:#111;font:500 clamp(24px,3vw,38px)/1.15 Manrope,sans-serif}\n      .rail-focus-price{margin-bottom:22px;color:#555;font:400 13px Manrope,sans-serif}\n      .rail-focus-views{display:flex;gap:8px;margin:0 0 22px}\n      .rail-focus-views button{padding:8px 15px;border:1px solid #aaa;background:#fff;color:#111;font:500 9px Manrope,sans-serif;letter-spacing:.7px;cursor:pointer}\n      .rail-focus-views button[aria-pressed=true]{background:#111;border-color:#111;color:#fff}\n      .rail-focus-sizes{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 24px}\n      .rail-focus-size{min-width:38px;height:36px;padding:0 10px;border:1px solid #bbb;background:#fff;color:#111;font:500 10px Manrope,sans-serif;cursor:pointer}\n      .rail-focus-size[aria-pressed=true]{background:#111;border-color:#111;color:#fff}\n      .rail-focus-availability{display:flex;align-items:center;justify-content:space-between;gap:16px;width:min(330px,100%);padding:6px 7px 6px 16px;border:1px solid #888;border-radius:30px;background:#fff;color:#222;font:500 9px Manrope,sans-serif;letter-spacing:.8px;text-decoration:none}\n      .rail-focus-availability span{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#111;color:#fff;font-size:16px}\n      .rail-focus-back{display:inline-block;margin-top:24px;border:0;border-bottom:1px solid #aaa;padding:0 0 5px;background:none;color:#555;font:500 9px Manrope,sans-serif;letter-spacing:1px;cursor:pointer}\n      @media(max-width:650px){.on-rail-section{padding:35px 0 32px!important}.on-rail-heading{margin-bottom:48px!important}.rail-product{flex-basis:72vw!important;width:72vw!important;max-width:72vw!important;padding:0 12px 8px!important}.rail-product-image{height:clamp(210px,62vw,285px)!important;max-width:82%!important}.rail-hanger-wrap{height:39px!important}.rail-hanger{height:39px!important;width:95px!important}.rail-focus-panel{grid-template-columns:1fr;gap:18px;align-content:start;padding:65px 18px 28px}.rail-focus-image-wrap{height:48vh;min-height:250px}.rail-focus-info{max-width:none}.rail-focus-name{font-size:25px;margin:9px 0 5px}.rail-focus-price{margin-bottom:14px}.rail-focus-views{margin-bottom:14px}.rail-focus-sizes{margin-bottom:17px}.rail-focus-back{margin-top:16px}}\n      @media(prefers-reduced-motion:reduce){.rail-products{scroll-behavior:auto!important}.rail-product{transition:none!important}}\n";
    document.head.appendChild(visibilityStyle);
    const css=(name,value)=>{if(value)root.style.setProperty(name,value);};
    css("--bg",colors.bg);css("--surface",colors.surface);css("--text",colors.text);css("--muted",colors.muted);css("--gold",colors.accent);
    if(t.bannerUrl)css("--hero-image","url("+JSON.stringify(t.bannerUrl)+")");
    if(t.announcement!==undefined)document.querySelectorAll(".announcement").forEach(el=>el.textContent=t.announcement);
    document.querySelectorAll(".brand-mark").forEach(el=>{
      if(t.logoUrl){el.style.backgroundImage="url("+JSON.stringify(t.logoUrl)+")";el.style.backgroundSize="contain";el.style.backgroundRepeat="no-repeat";el.style.backgroundPosition="left center";}
      else{el.style.backgroundImage="none";}
    });
    document.querySelectorAll(".brand-name").forEach(el=>{el.textContent=t.logoText||"MAN MODE";});
    document.querySelectorAll(".footer-brand").forEach(el=>{
      if(t.logoUrl){const img=document.createElement("img");img.src=t.logoUrl;img.alt=t.logoText||"MAN MODE";img.style.cssText="max-width:150px;max-height:46px;object-fit:contain;vertical-align:middle";el.replaceChildren(img);}
      else if(t.logoText){el.textContent=t.logoText;}
    });
    const strip=document.querySelector(".contact-strip");
    if(strip){
      const link=strip.querySelector(".contact-link");
      const rows=[["WhatsApp",contact.whatsapp,contact.whatsapp?"https://wa.me/"+contact.whatsapp.replace(/[^0-9]/g,""):""],["Email",contact.email,contact.email?"mailto:"+contact.email:""],["Phone",contact.phone,contact.phone?"tel:"+contact.phone.replace(/[^0-9+]/g,""):""]];
      let list=strip.querySelector(".contact-details");if(!list){list=document.createElement("div");list.className="contact-details";strip.appendChild(list);}list.replaceChildren();
      rows.forEach(([label,value,url])=>{const a=document.createElement("a");a.className="contact-detail";a.textContent=label+": "+(value||"Add "+label+" in Admin");a.href=url||"admin.html";if(label==="WhatsApp"&&url)a.target="_blank";list.appendChild(a);});
      if(link){if(contact.email){link.href="mailto:"+contact.email;link.textContent="EMAIL THE STORE ↗";}else if(contact.whatsapp){link.href="https://wa.me/"+contact.whatsapp.replace(/[^0-9]/g,"");link.target="_blank";link.textContent="CHAT ON WHATSAPP ↗";}else{link.href="admin.html";link.textContent="ADD CONTACT DETAILS IN ADMIN ↗";}}
    }
    const footerContact=document.querySelector("[data-footer-contact]");
    if(footerContact){
      footerContact.replaceChildren();
      const entries=[
        ["Email",contact.email,contact.email?"mailto:"+contact.email:""],
        ["Phone",contact.phone,contact.phone?"tel:"+contact.phone.replace(/[^0-9+]/g,""):""],
        ["WhatsApp",contact.whatsapp,contact.whatsapp?"https://wa.me/"+contact.whatsapp.replace(/[^0-9]/g,""):""]
      ];
      entries.filter(([,value])=>String(value||"").trim()).forEach(([label,value,url])=>{
        const a=document.createElement("a");a.textContent=label+": "+value;a.href=url;
        if(label==="WhatsApp"){a.target="_blank";a.rel="noopener";}
        footerContact.append(a);
      });
      if(!footerContact.children.length){const p=document.createElement("p");p.textContent="Contact details will be updated soon.";footerContact.append(p);}
    }
    const footer=document.querySelector(".site-footer");
    if(footer){let social=footer.querySelector(".footer-socials");if(!social){social=document.createElement("div");social.className="footer-socials";footer.appendChild(social);}social.replaceChildren();
      [["Instagram",contact.instagram],["Facebook",contact.facebook]].forEach(([label,url])=>{const a=document.createElement("a");a.textContent=url?label:"Add "+label+" URL in Admin";a.href=url||"admin.html";if(url){a.target="_blank";a.rel="noopener";}social.appendChild(a);});
      if(contact.address){const p=document.createElement("p");p.className="footer-address";p.textContent=contact.address;social.appendChild(p);}
    }
    const rail=document.querySelector("[data-theme-rail]");
    if(rail){const setText=(s,v)=>{const el=rail.querySelector(s);if(el&&v!==undefined)el.textContent=v;};setText("[data-rail-kicker]",t.railKicker||"THE MAN MODE EDIT");setText("[data-rail-title]",t.railTitle||"ON THE RAIL.");setText("[data-rail-copy]",t.railCopy||"Everyday essentials, selected with intention.");}
    // ON THE RAIL is rendered only by rail-carousel.js to avoid competing DOM updates.

    const reviews=document.querySelector("[data-theme-reviews]");
    if(reviews){const heading=reviews.querySelector("[data-reviews-title]");if(heading&&t.reviewsTitle)heading.textContent=t.reviewsTitle;const grid=reviews.querySelector("[data-reviews-grid]");if(grid&&Array.isArray(t.reviews)){const valid=t.reviews.filter(r=>r&&String(r.text||"").trim()).slice(0,8);grid.replaceChildren();if(!valid.length){const empty=document.createElement("p");empty.className="review-empty";empty.textContent="Customer feedback will appear here.";grid.append(empty);}valid.forEach(r=>{const card=document.createElement("article");card.className="review-card";const stars=document.createElement("span");stars.textContent="★★★★★";const quote=document.createElement("p");quote.textContent=r.text;const name=document.createElement("strong");name.textContent=r.name||"MAN MODE CUSTOMER";card.append(stars,quote,name);grid.append(card);});}}
    const hero=document.querySelector(".hero");
    if(hero&&t.eyebrow!==undefined){const e=hero.querySelector(".eyebrow");if(e)e.textContent=t.eyebrow;}
    if(hero&&t.heroTitle!==undefined){const h=hero.querySelector("h1");if(h){h.replaceChildren(document.createTextNode(t.heroTitle+" "));const em=document.createElement("em");em.textContent=t.heroHighlight||"";h.appendChild(document.createElement("br"));h.appendChild(em);}}
    if(hero&&t.heroCopy!==undefined){const p=hero.querySelector(".hero-copy");if(p)p.textContent=t.heroCopy;}
    if(hero&&t.buttonText!==undefined){const b=hero.querySelector(".primary-link");if(b)b.firstChild.textContent=t.buttonText+" ";}
    const hide=(selector,key)=>{if(sections[key]===false)document.querySelectorAll(selector).forEach(el=>el.hidden=true);};
    hide(".announcement","announcement");hide(".hero","hero");
    hide(".category-strip,.shop-home .section-heading:first-child","categories");
    hide(".product-section-heading,.products-status,.home-product-grid","products");
    hide("[data-theme-showcase]","showcase");hide("[data-theme-rail]","rail");hide("[data-theme-reviews]","reviews");
    hide(".brand-story","about");hide(".contact-strip","contact");hide(".site-footer","footer");
  }catch(e){console.warn("MAN MODE theme could not be loaded",e);}
});
