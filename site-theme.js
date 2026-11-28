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
      [hidden]{display:none!important}:root{--bg:#fff;--surface:#fff;--surface-light:#f5f5f5;--text:#111;--muted:#666;--gold:#111;--border:rgba(0,0,0,.14)}
      html,body{background:#fff!important;color:#111!important}.announcement{background:#fff!important;color:#111!important;border-bottom:1px solid #ddd}
      .site-header{background:#fff!important;color:#111!important;border-bottom:1px solid #ddd}.brand-name,.main-nav a,.header-cart,.footer-brand,.site-footer,.footer-bottom,.footer-bottom a{color:#111!important}
      .hero{background-image:linear-gradient(90deg,rgba(255,255,255,.94),rgba(255,255,255,.62) 48%,rgba(255,255,255,.12)),var(--hero-image)!important}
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
      .rail-feature{display:grid;grid-template-columns:1fr 1fr;min-height:440px;background:#f4f4f4;color:#111}.rail-feature-copy{padding:clamp(35px,7vw,90px);display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
      .rail-feature-copy h2{font:800 clamp(38px,6vw,72px)/1.02 Manrope,sans-serif;letter-spacing:-3px;margin:0 0 18px;color:#111}.rail-feature-copy p:not(.eyebrow){max-width:420px;color:#555;font-size:14px;line-height:1.8}
      .rail-feature-link{display:inline-block;margin-top:25px;padding:14px 19px;background:#111;color:#fff;font-size:10px;font-weight:800;letter-spacing:1px}.rail-feature-image{min-height:340px;background:#ddd center/cover no-repeat}
      .customer-reviews{padding:90px 7%;background:#fff;color:#111}.reviews-heading{text-align:center;margin-bottom:35px}.reviews-heading h2{font:800 clamp(28px,4vw,46px) Manrope,sans-serif;letter-spacing:-1.5px}
      .reviews-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.review-card{padding:25px;border:1px solid #ddd;background:#fff}
      .review-card span{letter-spacing:2px;font-size:12px}.review-card p{margin:16px 0;color:#444;font-size:13px;line-height:1.8}.review-card strong{font-size:10px;letter-spacing:1px}
      @media(max-width:700px){.rail-feature{grid-template-columns:1fr}.rail-feature-image{min-height:260px;grid-row:1}.reviews-grid{grid-template-columns:1fr}.customer-reviews{padding:65px 5%}}
    `;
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
    const footer=document.querySelector(".site-footer");
    if(footer){let social=footer.querySelector(".footer-socials");if(!social){social=document.createElement("div");social.className="footer-socials";footer.appendChild(social);}social.replaceChildren();
      [["Instagram",contact.instagram],["Facebook",contact.facebook]].forEach(([label,url])=>{const a=document.createElement("a");a.textContent=url?label:"Add "+label+" URL in Admin";a.href=url||"admin.html";if(url){a.target="_blank";a.rel="noopener";}social.appendChild(a);});
      if(contact.address){const p=document.createElement("p");p.className="footer-address";p.textContent=contact.address;social.appendChild(p);}
    }
    const rail=document.querySelector("[data-theme-rail]");
    if(rail){const setText=(s,v)=>{const el=rail.querySelector(s);if(el&&v!==undefined)el.textContent=v;};setText("[data-rail-kicker]",t.railKicker||"THE MAN MODE EDIT");setText("[data-rail-title]",t.railTitle||"ON THE RAIL.");setText("[data-rail-copy]",t.railCopy||"Everyday essentials, selected with intention.");const photo=rail.querySelector(".rail-feature-image");if(photo&&t.railImageUrl)photo.style.backgroundImage="url("+JSON.stringify(t.railImageUrl)+")";}
    const reviews=document.querySelector("[data-theme-reviews]");
    if(reviews){const heading=reviews.querySelector("[data-reviews-title]");if(heading&&t.reviewsTitle)heading.textContent=t.reviewsTitle;const grid=reviews.querySelector("[data-reviews-grid]");if(grid&&Array.isArray(t.reviews)){grid.replaceChildren();t.reviews.slice(0,3).forEach(r=>{const card=document.createElement("article");card.className="review-card";const stars=document.createElement("span");stars.textContent="★★★★★";const quote=document.createElement("p");quote.textContent=r.text||"";const name=document.createElement("strong");name.textContent=r.name||"MAN MODE CUSTOMER";card.append(stars,quote,name);grid.append(card);});}}
    const hero=document.querySelector(".hero");
    if(hero&&t.eyebrow!==undefined){const e=hero.querySelector(".eyebrow");if(e)e.textContent=t.eyebrow;}
    if(hero&&t.heroTitle!==undefined){const h=hero.querySelector("h1");if(h){h.replaceChildren(document.createTextNode(t.heroTitle+" "));const em=document.createElement("em");em.textContent=t.heroHighlight||"";h.appendChild(document.createElement("br"));h.appendChild(em);}}
    if(hero&&t.heroCopy!==undefined){const p=hero.querySelector(".hero-copy");if(p)p.textContent=t.heroCopy;}
    if(hero&&t.buttonText!==undefined){const b=hero.querySelector(".primary-link");if(b)b.firstChild.textContent=t.buttonText+" ";}
    const hide=(selector,key)=>{if(sections[key]===false)document.querySelectorAll(selector).forEach(el=>el.hidden=true);};
    hide(".announcement","announcement");hide(".hero","hero");
    hide(".category-strip,.shop-home .section-heading:first-child","categories");
    hide(".product-section-heading,.products-status,.home-product-grid","products");
    hide("[data-theme-rail]","rail");hide("[data-theme-reviews]","reviews");
    hide(".brand-story","about");hide(".contact-strip","contact");hide(".site-footer","footer");
  }catch(e){console.warn("MAN MODE theme could not be loaded",e);}
});
