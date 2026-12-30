(() => {
  const V = window.PANZEHIR;
  const K = V.konseptler;
  const $ = (s, el = document) => el.querySelector(s);
  const tl = n => n.toLocaleString("tr-TR");
  const fiyat = (n, on = "") => `<b class="fiyat">${on}${tl(n)} TL</b>`;
  const sakin = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const wpLink = metin => `https://wa.me/${V.whatsapp}?text=${encodeURIComponent(metin)}`;
  const liste = [...K.filter(k => k.grup === "kampanya"), ...K.filter(k => k.grup !== "kampanya").sort((a, b) => a.fiyat - b.fiyat)];
  
  /* üst çubuk */
  const ust = $(".ust");
  const ustGuncelle = () => ust.classList.toggle("dolu", scrollY > 40);
  addEventListener("scroll", ustGuncelle, { passive: true }); ustGuncelle();

  /* açılış videosu: telefonda dikey dalga, geniş ekranda yatay kar */
  const hv = $("#heroVideo"), genisEkran = matchMedia("(min-width:900px)");
  function heroSec() {
    const ad = genisEkran.matches ? "hero_d" : "hero_m";
    hv.poster = `v/${ad}.jpg`;
    if (!sakin) { hv.src = `v/${ad}.mp4`; hv.play().catch(() => {}); }
  }
  heroSec(); genisEkran.addEventListener("change", heroSec);
  new IntersectionObserver(([e]) => { if (sakin) return; e.isIntersecting ? hv.play().catch(() => {}) : hv.pause(); }).observe(hv);

  /* kart */
  const OY = { petrol: 72, kumsal: 68, duman: 70, drift: 55, bulut: 80, dron: 85, noel: 66, manken: 40, polis: 70, tunel: 75, orman: 70, ormandetay: 74 };
  function kart(k) {
    const et = k.ornek ? '<span class="etiket o">Örnek görsel</span>' : k.yeni ? '<span class="etiket">Yeni</span>' : "";
    return `<a class="kart${k.vitrin ? " vitrin" : ""}" href="#k/${k.id}" data-id="${k.id}" data-renk="${k.renk}">
      <span class="kare" style="--oy:${OY[k.id] || 62}%"><video muted loop playsinline preload="none" poster="v/${k.id}.jpg" data-oto data-src="v/${k.id}_k.mp4" aria-hidden="true" tabindex="-1"></video>${et}</span>
      <h3>${k.ad}</h3>${k.vitrin ? `<p>${k.kisa}</p>` : ""}${fiyat(k.fiyat)}</a>`;
  }
  $("#kampanya").innerHTML = K.filter(k => k.grup === "kampanya").sort((a, b) => (b.vitrin ? 1 : 0) - (a.vitrin ? 1 : 0)).map(kart).join("");

  const filtreler = [["hepsi", "Tümü"], ["yeni", "Yeni"], ["suren", "Sürüş"], ["duran", "Manzara"], ["ozel", "Özel efekt"]];
  $("#filtre").innerHTML = filtreler.map(([id, ad], i) => `<button type="button" data-f="${id}" aria-pressed="${i === 0}">${ad}</button>`).join("");
  let aktifFiltre = "hepsi";
  const gorunen = () => liste.filter(k => k.grup !== "kampanya" &&
    (aktifFiltre === "hepsi" || (aktifFiltre === "yeni" ? k.yeni : k.tur === aktifFiltre)));
  function izgaraCiz() { 
    $("#izgara").innerHTML = gorunen().map(kart).join("") + (aktifFiltre !== "hepsi" ? "" :
      `<div class="oneri"><h3>Karar veremedin mi?</h3><p>Aracının fotoğrafını gönder, ona yakışan konsepti biz önerelim.</p><a href="${wpLink("Merhaba Panzehir AI! 👋 Aracıma hangi konsept yakışır? Fotoğrafını gönderiyorum.")}" target="_blank" rel="noopener">WhatsApp'tan sor</a></div>`);
    otoBagla();
  }
  $("#filtre").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    aktifFiltre = b.dataset.f;
    document.querySelectorAll("#filtre button").forEach(x => x.setAttribute("aria-pressed", x === b));
    izgaraCiz();
  });
  $("#eklenti").innerHTML = `<div><h3>4 farklı açı ekle</h3><p>İstediğin pakete ekstra 4 farklı açıdan çekim.</p></div>${fiyat(V.eklenti.fiyat, "+")}`;

  /* müşteri araçları */
  $("#ray").innerHTML = [["vosvos", "Volkswagen Vosvos"], ["civic", "Honda Civic"], ["tir", "Ford F-Max"], ["e30", "BMW E30"], ["passat", "Volkswagen Passat"],
    ["f30", "BMW 3 Serisi"], ["megane", "Renault Megane"], ["leon", "Seat Leon"], ["austral", "Renault Austral"], ["civicfc", "Honda Civic, beyaz"]]
    .map(([id, ad]) => `<figure><video muted loop playsinline preload="none" poster="v/r_${id}.jpg" data-oto data-src="v/r_${id}.mp4" aria-hidden="true" tabindex="-1"></video><figcaption>${ad}</figcaption></figure>`).join("");

  /* önce / sonra */
  const kiyas = $("#kiyas"), ayar = $("#kiyasAyar");
  ayar.addEventListener("input", () => kiyas.style.setProperty("--x", ayar.value + "%"));
  document.querySelectorAll("[data-ornek]").forEach(b => b.addEventListener("click", () => {
    const bir = b.dataset.ornek === "1";
    document.querySelectorAll("[data-ornek]").forEach(x => x.setAttribute("aria-pressed", x === b));
    $("#onceResim").src = bir ? "v/once1.jpg" : "v/once2.jpg";
    $("#sonraVideo").hidden = !bir; $("#sonraResim").hidden = bir;
    ayar.value = 50; kiyas.style.setProperty("--x", "50%");
  }));

  /* arka ışık: ekranın ortasındaki kartın rengi */
  const ortam = $("#ortam");
  const isik = r => r && ortam.style.setProperty("--c1", r);
  const isikGozcu = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) isik(e.target.dataset.renk); }), { rootMargin: "-45% 0px -45% 0px" });
  document.addEventListener("pointerover", e => { const a = e.target.closest?.("a.kart"); if (a && e.pointerType === "mouse") isik(a.dataset.renk); });

  /* görünen videoları oynat */
  const oto = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !sakin) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      v.play().catch(() => {});
    } else v.pause();
  }), { threshold: 0.35 });
  // ekrandan iyice uzaklaşan önizleme boşaltılır: kart çok, telefonun belleği dolmasın
  const uzak = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (!e.isIntersecting && v.dataset.src && v.getAttribute("src")) { v.removeAttribute("src"); v.load(); }
  }), { rootMargin: "120% 0px 120% 0px" });
  function otoBagla() { document.querySelectorAll("video[data-oto]:not([data-bagli])").forEach(v => { v.dataset.bagli = 1; oto.observe(v); uzak.observe(v); });
    document.querySelectorAll("a.kart:not([data-isik])").forEach(a => { a.dataset.isik = 1; isikGozcu.observe(a); }); }
  izgaraCiz(); otoBagla();

  /* izleme ekranı */
  const izle = $("#izle"), akis = $("#izleAkis"), sesBtn = $("#izleSes");
  // sesTercih: kullanıcı düğmeyle sesi kapattıysa false, o ziyarette sessiz kalır
  let sonOdak = null;
  let sesAcik = false, sesTercih = null, izleListe = [], aktifSlayt = null;
  const sesGoster = () => {
    sesBtn.textContent = sesAcik ? "Sesi kapat" : "Sesi aç";
    sesBtn.classList.toggle("kapali", !sesAcik);
  };
  // sesli oynatmayı dener; tarayıcı izin vermezse sessiz oynatır ve düğmeyi "Sesi aç"a çevirir
  function oynat(v) {
    v.muted = !sesAcik;
    v.play().catch(err => {
      if (err.name !== "NotAllowedError") return; // kaydırırken kesilen oynatma: ses tercihi değişmesin
      v.muted = true; sesAcik = false; sesGoster(); v.play().catch(() => {});
    });
  }

  function slayt(k, i) {
    return `<section class="slayt" data-i="${i}" data-id="${k.id}">
      <div class="slayt-zemin" style="background-image:url(v/${k.id}.jpg)"></div>
      <div class="slayt-video" data-tam>
        <video playsinline loop muted preload="none" poster="v/${k.id}.jpg" data-src="v/${k.id}.mp4"></video>
        ${k.ornek ? '<span class="ornek">Örnek görsel, videosu yakında</span>' : ""}
        <span class="ilerleme"><i></i></span>
      </div>
      <div class="slayt-bilgi"><h3>${k.ad}</h3><p>${k.kisa}</p>
        <div class="slayt-alt">${fiyat(k.fiyat)}<button class="btn" data-istiyorum="${k.id}">Bunu istiyorum</button></div>
      </div></section>`;
  }

  const slaytGozcu = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) aktifYap(e.target); }), { root: akis, threshold: 0.6 });

  function yukle(el) { const v = el && $("video", el); if (v && !v.src) { v.src = v.dataset.src; v.preload = "auto"; } }
  function aktifYap(el) {
    if (aktifSlayt === el) return;
    aktifSlayt?.classList.remove("etkin"); aktifSlayt = el; el.classList.add("etkin");
    const yakin = [el, el.nextElementSibling, el.previousElementSibling];
    akis.querySelectorAll("video").forEach(v => {
      if (el.contains(v)) return;
      v.pause();
      if (v.getAttribute("src") && !yakin.some(y => y && y.contains(v))) { v.removeAttribute("src"); v.load(); }
    });
    yukle(el); yukle(el.nextElementSibling); yukle(el.previousElementSibling);
    const v = $("video", el); if (!v.dataset.basladi) v.currentTime = 0; delete v.dataset.basladi; oynat(v);
    history.replaceState(null, "", "#k/" + el.dataset.id);
  }

  function izleAc(id, gecmis = true, dokunus = false) {
    const k = K.find(x => x.id === id); if (!k) return;
    if (dokunus && sesTercih !== false) sesAcik = true;
    izleListe = liste;
    akis.innerHTML = izleListe.map(slayt).join("");
    akis.querySelectorAll(".slayt").forEach(s => {
      slaytGozcu.observe(s);
      const v = $("video", s), bar = $(".ilerleme i", s);
      v.addEventListener("timeupdate", () => { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + "%"; });
    });
    sonOdak = document.activeElement;
    izle.hidden = false; document.body.classList.add("kilit"); hv.pause(); $("#izleKapat").focus({ preventScroll: true });
    document.querySelectorAll("video[data-oto]").forEach(v => v.pause());
    const hedef = akis.children[izleListe.indexOf(k)];
    aktifSlayt = null;
    sesGoster();
    if (dokunus) { // dokunuşun içinde başlat ki tarayıcı sese izin versin
      yukle(hedef); const hv = $("video", hedef); hv.dataset.basladi = "1"; oynat(hv);
    }
    requestAnimationFrame(() => { akis.scrollTop = hedef.offsetTop; aktifYap(hedef); });
    if (gecmis) history.pushState({ izle: 1 }, "", "#k/" + id);
    sesGoster();
  }
  function izleKapat(gecmis = true) {
    if (izle.hidden) return;
    akis.querySelectorAll("video").forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); });
    akis.innerHTML = ""; aktifSlayt = null;
    izle.hidden = true; document.body.classList.remove("kilit"); if (!sakin && scrollY < innerHeight) hv.play().catch(() => {}); sonOdak?.focus?.({ preventScroll: true });
    if (gecmis) { if (history.state && history.state.izle) history.back(); else history.replaceState(null, "", location.pathname); }
    otoBagla(); document.querySelectorAll("video[data-oto]").forEach(v => { oto.unobserve(v); oto.observe(v); });
  }
  $("#izleKapat").addEventListener("click", () => izleKapat());
  function komsu(yon) {
    if (!aktifSlayt) return;
    const h = yon > 0 ? aktifSlayt.nextElementSibling : aktifSlayt.previousElementSibling;
    if (h) akis.scrollTo({ top: h.offsetTop, behavior: "smooth" });
  }
  $("#izleYukari").addEventListener("click", () => komsu(-1));
  $("#izleAsagi").addEventListener("click", () => komsu(1));
  let tekerKilit = 0;
  akis.addEventListener("wheel", e => {
    if (Math.abs(e.deltaY) < 8) return;
    e.preventDefault();
    const simdi = Date.now(); if (simdi < tekerKilit) return;
    tekerKilit = simdi + 650; komsu(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  sesBtn.addEventListener("click", () => {
    sesAcik = !sesAcik; sesTercih = sesAcik; sesGoster();
    if (aktifSlayt) oynat($("video", aktifSlayt));
  });

  akis.addEventListener("click", e => {
    const ist = e.target.closest("[data-istiyorum]");
    if (ist) { panelAc(ist.dataset.istiyorum); return; }
    const kutu = e.target.closest("[data-tam]"); if (!kutu) return;
    const v = $("video", kutu); if (!v.src) yukle(kutu.parentElement);
    v.paused ? oynat(v) : v.pause();
  });

  /* kartlara tıklama */
  document.addEventListener("click", e => {
    const a = e.target.closest("a.kart"); if (!a) return;
    e.preventDefault(); izleAc(a.dataset.id, true, true);
  });

  /* geçmiş ve reklam bağlantıları: site/#petrol veya #k/petrol */
  function hashOku() {
    const h = decodeURIComponent(location.hash.replace(/^#(k\/)?/, ""));
    if (K.some(k => k.id === h)) izleAc(h, false);
    else izleKapat(false);
  }
  addEventListener("popstate", () => { panelKapat(); hashOku(); });
  if (location.hash) hashOku();

  /* sipariş paneli */
  const panel = $("#panel"), arka = $("#panelArka"), ekSec = $("#ekSec");
  let secili = null;
  function mesaj() {
    const ek = ekSec.checked && !secili.eklentiDahil, top = secili.fiyat + (ek ? V.eklenti.fiyat : 0);
    return { top, metin:
      `Merhaba Panzehir AI! 👋\n\n*${secili.ad}* konseptini istiyorum.\n` +
      `Fiyat: ${tl(top)} TL${ek ? " (eklenti dahil: ekstra 4 farklı açıdan çekim)" : secili.eklentiDahil ? " (4 farklı açıdan çekim dahil)" : ""}\n\n` +
      (secili.id === "manzara" ? "İstediğim manzara: \n\n" : secili.id === "film" ? "İstediğim sahne: \n\n" : "") +
      (secili.id === "edit" ? "Aracımın videolarını ve" : "Aracımın") + ` fotoğraflarını bu mesajın ardından gönderiyorum:\n📸 Önden\n📸 Yandan\n📸 Çapraz açıdan\n💡 Farlar açık (varsa)` };
  }
  function panelGuncelle() {
    const m = mesaj();
    $("#panelFiyat").textContent = tl(m.top) + " TL";
    $("#wpGonder").href = wpLink(m.metin);
  }
  function panelAc(id) {
    secili = K.find(k => k.id === id); if (!secili) return;
    $("#panelBaslik").textContent = secili.ad;
    $("#panelKapak").src = `v/${secili.id}.jpg`;
    $("#panelMadde").innerHTML = secili.maddeler.map(x => `<li>${x}</li>`).join("");
    ekSec.checked = false; $("#ekKutu").hidden = !!secili.eklentiDahil;
    panelGuncelle();
    arka.hidden = false; panel.hidden = false; panel.scrollTop = 0; $("#panelKapat").focus({ preventScroll: true });
  }
  function panelKapat() { if (panel.hidden) return; panel.hidden = true; arka.hidden = true; if (aktifSlayt) $("[data-istiyorum]", aktifSlayt).focus({ preventScroll: true }); }
  $("#panelKapat").addEventListener("click", panelKapat);
  ekSec.addEventListener("change", panelGuncelle);
  arka.addEventListener("click", panelKapat);
  addEventListener("keydown", e => {
    if (e.key === "Escape") { if (!panel.hidden) panelKapat(); else izleKapat(); }
    if (!izle.hidden && panel.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); komsu(e.key === "ArrowDown" ? 1 : -1); }
  });
  let dokunY = null;
  panel.addEventListener("touchstart", e => { if (panel.scrollTop <= 0) dokunY = e.touches[0].clientY; }, { passive: true });
  panel.addEventListener("touchend", e => { if (dokunY !== null && e.changedTouches[0].clientY - dokunY > 90) panelKapat(); dokunY = null; });

  /* odak açık pencerenin içinde kalsın */
  addEventListener("keydown", e => {
    if (e.key !== "Tab") return;
    const kap = !panel.hidden ? panel : !izle.hidden ? izle : null; if (!kap) return;
    const o = [...kap.querySelectorAll("button,a[href],input")].filter(x => x.offsetParent && (kap === panel || !x.closest(".slayt") || x.closest(".slayt") === aktifSlayt));
    if (!o.length) return;
    const son = o[o.length - 1];
    if (!kap.contains(document.activeElement)) { e.preventDefault(); o[0].focus(); }
    else if (e.shiftKey && document.activeElement === o[0]) { e.preventDefault(); son.focus(); }
    else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); o[0].focus(); }
  });

  /* genel WhatsApp bağlantıları */
  const WP = {
    genel: "Merhaba Panzehir AI! 👋 Video konseptleri hakkında bilgi almak istiyorum.",
    ozel: "Merhaba Panzehir AI! 👋\n\nGördüğüm bir videonun aynısını kendi aracımla istiyorum. Videoyu ve aracımın fotoğraflarını (önden, yandan, çapraz, varsa farlar açık) gönderiyorum."
  };
  document.querySelectorAll("[data-wp]").forEach(a => { a.href = wpLink(WP[a.dataset.wp]); a.target = "_blank"; a.rel = "noopener"; });
})();
