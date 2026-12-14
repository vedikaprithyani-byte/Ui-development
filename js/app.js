(() => {
  'use strict';

  const { SIZES, STAGES, STAGE_ICONS, SHOES, TESTIMONIALS } = window.STEPZY_DATA;

  const fmtRs = n => '₹' + n.toLocaleString('en-IN');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);

  let activeRoute = 'home';
  let cur = 3;
  let busy = false;
  let queued = null;
  let nameToken = 0;
  let productIntroRun = false;
  let introDone = false;
  let autoplayTimer = null;
  let selectedSize = 'UK 9';
  let refEm = 0;
  let currentUser = null;

  let bag = [];
  let wished = new Set();
  let orders = [];
  let couponApplied = false;

  const preloader = $('preloader');
  const navbar = $('navbar');
  const stage = $('view-product');
  const giantEl = $('giant');
  const shadowEl = $('shadow');
  const shoeWrap = $('shoeWrap');
  const shoeFloat = $('shoeFloat');
  const pNum = $('pNum');
  const pName = $('pName');
  const pSub = $('pSub');
  const prodPrice = $('prodPrice');
  const rail = $('rail');
  const track = $('track');
  const pill = $('pill');
  const prevBtn = $('prevBtn');
  const nextBtn = $('nextBtn');
  const bagBtn = $('bagBtn');
  const bagKey = $('bagKey');
  const bagBadge = $('bagBadge');
  const sizeBtn = $('sizeBtn');
  const sizeBtnLbl = $('sizeBtnLbl');
  const sizeModal = $('sizeModal');
  const closeModal = $('closeModal');
  const sizeGrid = $('sizeGrid');
  const loginModal = $('loginModal');
  const closeLoginModal = $('closeLoginModal');
  const measureEl = $('measure');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const navWishCnt = $('navWishCnt');
  const navBagCnt = $('navBagCnt');
  const navOrderCnt = $('navOrderCnt');
  const landHeroImg = $('landHeroImg');
  const landSwatches = $('landSwatches');
  const dropsGrid = $('dropsGrid');
  const bagContent = $('bagContent');
  const wishContent = $('wishContent');
  const ordersContent = $('ordersContent');
  const toastEl = $('toast');

  const shoeEls = [];
  const thumbEls = [];
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  function isMobile() { return window.innerWidth <= 820 || window.innerWidth <= window.innerHeight; }
  function getU() {
    if (isMobile()) return Math.min(window.innerWidth / 430, window.innerHeight / 860);
    return Math.min(window.innerWidth / 1440, window.innerHeight / 900);
  }

  function applyTheme(t, instant = false) {
    if (instant) document.documentElement.classList.add('notr');
    for (const [k, v] of Object.entries(t)) document.documentElement.style.setProperty('--' + k, v);
    if (themeMeta) themeMeta.setAttribute('content', t.bgA);
    if (instant) { void document.documentElement.offsetHeight; document.documentElement.classList.remove('notr'); }
  }

  function navigate(route, shoeIdx = null) {
    activeRoute = route;
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    $('view-' + route).classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.nav === route));

    const isProd = route === 'product';
    document.body.classList.toggle('lock-scroll', isProd && !isMobile());
    navbar.classList.toggle('scrolled', !isProd && window.scrollY > 16);

    if (isProd) {
      if (shoeIdx !== null && shoeIdx !== cur) { cur = shoeIdx; syncProductInstant(); }
      if (!productIntroRun) { productIntroRun = true; runProductIntro(); }
      else requestAnimationFrame(() => { updateGiantScale(SHOES[cur].name); positionPillAndRail(cur, false); });
      document.title = `${SHOES[cur].name} — STEPZY`;
    } else {
      stopAutoplay();
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (route === 'bag') renderBag();
      if (route === 'checkout') renderCheckoutSummary();
      if (route === 'wishlist') renderWishlist();
      if (route === 'orders') renderOrders();
      if (route === 'home') { renderDrops(); document.title = 'STEPZY — Step Up Your Vibe'; }
      else if (route === 'bag') document.title = 'Bag — STEPZY';
      else if (route === 'checkout') document.title = 'Checkout — STEPZY';
      else if (route === 'wishlist') document.title = 'Wishlist — STEPZY';
      else if (route === 'orders') document.title = 'Track Orders — STEPZY';
    }
  }

  document.querySelectorAll('[data-nav]').forEach(el => el.addEventListener('click', () => navigate(el.dataset.nav)));
  window.addEventListener('scroll', () => {
    if (activeRoute !== 'product') navbar.classList.toggle('scrolled', window.scrollY > 16);
  }, { passive: true });
  $('scrollDropsBtn').addEventListener('click', () => $('dropsSection').scrollIntoView({ behavior: 'smooth' }));

  function updateCounts() {
    const totalBag = bag.reduce((s, item) => s + item.qty, 0);
    navBagCnt.textContent = totalBag;
    navBagCnt.classList.toggle('empty', totalBag === 0);
    bagBadge.textContent = totalBag;
    bagBadge.style.transform = totalBag > 0 ? 'scale(1)' : 'scale(0)';
    navWishCnt.textContent = wished.size;
    navWishCnt.classList.toggle('empty', wished.size === 0);
    navOrderCnt.textContent = orders.length;
    navOrderCnt.classList.toggle('empty', orders.length === 0);
  }

  function renderLandingSwatches() {
    landSwatches.innerHTML = '';
    SHOES.forEach((s, idx) => {
      const b = document.createElement('button');
      b.className = 'swatch-dot' + (idx === cur ? ' on' : '');
      b.style.background = s.theme.bgA;
      b.title = `${s.name} (${s.colourway})`;
      b.addEventListener('click', () => {
        cur = idx;
        applyTheme(s.theme, false);
        landHeroImg.style.opacity = '0';
        setTimeout(() => { landHeroImg.src = s.src; landHeroImg.alt = `STEPZY ${s.name}`; landHeroImg.style.opacity = '1'; }, 160);
        landSwatches.querySelectorAll('.swatch-dot').forEach((d, i) => d.classList.toggle('on', i === idx));
      });
      landSwatches.appendChild(b);
    });
  }

  function renderDrops() {
    // Editorial vibe cards wired directly
  }

  // WHAT'RE THEY SAYING? Auto-Scrolling Carousel
  
  let sayIdx = 0, sayTimer = null;
  function initTestimonials() {
    const sayTrack = $('sayTrack');
    if (!sayTrack) return;
    sayTrack.innerHTML = TESTIMONIALS.map(t => `
      <div class="say-slide">
        <div class="say-photo" style="background:radial-gradient(circle at 50% 45%, rgba(255,255,255,0.16), ${t.bg} 78%);">
          <img src="${SHOES[t.shoeIdx].src}" alt="${SHOES[t.shoeIdx].name}">
        </div>
        <div class="say-body">
          <div class="say-stars">★★★★★</div>
          <div class="say-quote">${t.quote}</div>
          <p class="say-text">${t.text}</p>
          <div class="say-author">${t.author} ✓</div>
          <div class="say-arrows">
            <button class="say-arr say-prev" aria-label="Previous review">‹</button>
            <button class="say-arr say-next" aria-label="Next review">›</button>
          </div>
        </div>
      </div>
    `).join('');

    const stepSay = dir => {
      sayIdx = (sayIdx + dir + TESTIMONIALS.length) % TESTIMONIALS.length;
      sayTrack.style.transform = `translateX(calc(-${sayIdx * 100}% - ${sayIdx * 24}px))`;
    };
    sayTrack.querySelectorAll('.say-prev').forEach(b => b.addEventListener('click', () => { stepSay(-1); resetSayTimer(); }));
    sayTrack.querySelectorAll('.say-next').forEach(b => b.addEventListener('click', () => { stepSay(1); resetSayTimer(); }));
    const resetSayTimer = () => {
      clearInterval(sayTimer);
      if (!reduceMotion) sayTimer = setInterval(() => stepSay(1), 4500);
    };
    resetSayTimer();
  }

  $('vibeCard1')?.addEventListener('click', () => navigate('product', 3));
  $('vibeCard2')?.addEventListener('click', () => navigate('product', 4));

  function updatePriceDisplays(price) {
    prodPrice.textContent = fmtRs(price);
    const bp = $('bigPrice'), dp = $('discPrice'), pd = $('prodDesc');
    if (bp) bp.textContent = fmtRs(price);
    if (dp) dp.textContent = fmtRs(Math.max(0, price - 400));
    if (pd && SHOES[cur].desc) pd.innerHTML = SHOES[cur].desc;
  }

  // Details Drawer
  const detailsDrawer = $('detailsDrawer');
  function openDetailsDrawer() {
    stopAutoplay();
    const s = SHOES[cur];
    $('drawerTitle').textContent = `${s.name} — ${s.colourway}`;
    $('drawerCouponPrice').textContent = `Get it at: ${fmtRs(Math.max(0, s.price - 400))}.00`;
    detailsDrawer.classList.add('open');
  }
  $('openDetailsBtn')?.addEventListener('click', openDetailsDrawer);
  $('openDetailsFromPrice')?.addEventListener('click', openDetailsDrawer);
  $('closeDrawer')?.addEventListener('click', () => detailsDrawer.classList.remove('open'));
  detailsDrawer?.addEventListener('click', e => { if (e.target === detailsDrawer) detailsDrawer.classList.remove('open'); });
  document.querySelectorAll('.acc-head').forEach(btn => {
    btn.addEventListener('click', () => btn.parentElement.classList.toggle('open'));
  });
  $('applyCouponBtn')?.addEventListener('click', () => {
    couponApplied = true;
    showToast('FLAT400 applied! ₹400 off at checkout.');
    $('applyCouponBtn').textContent = 'APPLIED ✓';
  });
  $('drawerAddBtn')?.addEventListener('click', () => {
    detailsDrawer.classList.remove('open');
    addToBag(cur, selectedSize, true);
  });
  $('drawerBuyBtn')?.addEventListener('click', () => {
    detailsDrawer.classList.remove('open');
    pushToBag(cur, selectedSize);
    navigate('bag');
  });

  // Product Studio logic (unchanged)
  function measureNameEm(name) {
    const parts = name.split(' ');
    measureEl.innerHTML = '';
    parts.forEach((word, wi) => {
      if (wi > 0) { const sp = document.createElement('span'); sp.className = 'sp'; measureEl.appendChild(sp); }
      const w = document.createElement('span'); w.textContent = word; measureEl.appendChild(w);
    });
    return measureEl.getBoundingClientRect().width / 100;
  }
  function updateGiantScale(name) {
    if (!refEm) refEm = measureNameEm('Ruby Pulse');
    const curEm = measureNameEm(name);
    document.documentElement.style.setProperty('--gk', (curEm > 0 ? Math.min(1, refEm / curEm) : 1).toFixed(4));
  }
  function buildGiantWords(name, pushedDown = false) {
    giantEl.innerHTML = '';
    const chars = [];
    name.split(' ').forEach((word, wi) => {
      if (wi > 0) { const sp = document.createElement('span'); sp.className = 'sp'; giantEl.appendChild(sp); }
      const w = document.createElement('span'); w.className = 'w';
      for (const ch of word) {
        const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch;
        if (pushedDown) s.style.transform = 'translateY(105%)';
        w.appendChild(s); chars.push(s);
      }
      giantEl.appendChild(w);
    });
    return chars;
  }
  function buildProductDOM() {
    SHOES.forEach((shoe, idx) => {
      const layer = document.createElement('div');
      layer.className = 'shoe' + (idx === cur ? ' cur' : '');
      const img = document.createElement('img'); img.src = shoe.src; img.alt = `STEPZY ${shoe.name}`; img.decoding = 'async';
      layer.appendChild(img); shoeFloat.appendChild(layer); shoeEls.push(layer);

      const btn = document.createElement('button');
      btn.className = 'thumb' + (idx === cur ? ' on' : '');
      btn.setAttribute('aria-label', `${shoe.name} — ${shoe.colourway}`);
      const disc = document.createElement('div'); disc.className = 'disc';
      const timg = document.createElement('img'); timg.src = shoe.src; timg.alt = ''; timg.decoding = 'async';
      disc.appendChild(timg); btn.appendChild(disc);
      if (shoe.isNew) { const dot = document.createElement('span'); dot.className = 'dot'; btn.appendChild(dot); }
      btn.addEventListener('click', () => { stopAutoplay(); go(idx); });
      track.appendChild(btn); thumbEls.push(btn);
    });
    SIZES.forEach(sz => {
      const b = document.createElement('button');
      b.className = 'size-btn' + (sz === selectedSize ? ' sel-sz' : '');
      b.textContent = sz;
      b.addEventListener('click', () => {
        selectedSize = sz; sizeBtnLbl.textContent = `Size: ${sz}`;
        sizeGrid.querySelectorAll('.size-btn').forEach(el => el.classList.toggle('sel-sz', el === b));
        sizeModal.classList.remove('open'); showToast(`Selected ${sz}`);
      });
      sizeGrid.appendChild(b);
    });
  }
  function syncProductInstant() {
    const s = SHOES[cur]; applyTheme(s.theme, false);
    shoeEls.forEach((el, i) => { el.classList.toggle('cur', i === cur); el.style.opacity = i === cur ? '1' : '0'; });
    thumbEls.forEach((el, i) => el.classList.toggle('on', i === cur));
    pNum.textContent = s.num; pName.textContent = s.name; pSub.textContent = `STEPZY · ${s.colourway.toUpperCase()}`;
    updatePriceDisplays(s.price); updateGiantScale(s.name); buildGiantWords(s.name, false);
    updateArrows(); positionPillAndRail(cur, false);
  }
  function positionPillAndRail(idx, animate = true) {
    const thumb = thumbEls[idx]; if (!thumb) return;
    const tc = thumb.offsetLeft + thumb.offsetWidth / 2;
    const pillX = tc - pill.offsetWidth / 2;
    if (animate && !reduceMotion) pill.animate([{ transform: getComputedStyle(pill).transform }, { transform: `translateX(${pillX}px)` }], { duration: 750, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    else pill.style.transform = `translateX(${pillX}px)`;
    const viewW = rail.clientWidth - parseFloat(getComputedStyle(rail).paddingLeft) * 2;
    const off = Math.max(0, Math.min(tc - viewW / 2, Math.max(0, track.scrollWidth - viewW)));
    track.style.transform = `translateX(${-off}px)`;
  }
  function updateArrows() { prevBtn.disabled = cur === 0; nextBtn.disabled = cur === SHOES.length - 1; }
  function slideText(el, nextText) {
    if (reduceMotion) { el.textContent = nextText; return; }
    el.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
      el.textContent = nextText;
      el.animate([{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    };
  }
  function swapGiantName(nextName) {
    const token = ++nameToken;
    if (reduceMotion) { updateGiantScale(nextName); buildGiantWords(nextName, false); return; }
    const oldChars = Array.from(giantEl.querySelectorAll('.ch'));
    let lastAnim = null;
    oldChars.forEach((ch, k) => { lastAnim = ch.animate([{ transform: getComputedStyle(ch).transform }, { transform: 'translateY(105%)' }], { duration: 320, delay: k * 16, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }); });
    const runIn = () => {
      if (token !== nameToken) return;
      updateGiantScale(nextName);
      buildGiantWords(nextName, true).forEach((ch, k) => ch.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: 820, delay: k * 34, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }));
    };
    if (lastAnim) lastAnim.onfinish = runIn; else runIn();
  }
  function go(nextIdx) {
    if (nextIdx < 0 || nextIdx >= SHOES.length || nextIdx === cur) return;
    if (busy) { queued = nextIdx; return; }
    const prevIdx = cur, dir = nextIdx > prevIdx ? 1 : -1;
    cur = nextIdx; const shoe = SHOES[cur];
    thumbEls[prevIdx].classList.remove('on'); thumbEls[cur].classList.add('on');
    updateArrows(); positionPillAndRail(cur, true);
    document.title = `${shoe.name} — STEPZY`; updatePriceDisplays(shoe.price);
    applyTheme(shoe.theme, reduceMotion); swapGiantName(shoe.name);
    slideText(pNum, shoe.num); slideText(pName, shoe.name); slideText(pSub, `STEPZY · ${shoe.colourway.toUpperCase()}`);
    const oldEl = shoeEls[prevIdx], newEl = shoeEls[cur];
    if (reduceMotion) { oldEl.classList.remove('cur'); oldEl.style.opacity = '0'; newEl.classList.add('cur'); newEl.style.opacity = '1'; return; }
    busy = true;
    shadowEl.animate([{ opacity: 1 }, { opacity: 0.35, offset: 0.4 }, { opacity: 1 }], { duration: 1100, easing: 'ease-in-out' });
    const outAnim = oldEl.animate([{ transform: 'translateX(0) rotate(0deg)', opacity: 1 }, { transform: `translateX(${-dir * 34}%) rotate(${-dir * 7}deg)`, opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
    outAnim.onfinish = () => { oldEl.classList.remove('cur'); oldEl.style.opacity = '0'; outAnim.cancel(); };
    newEl.classList.add('cur'); newEl.style.opacity = '0';
    newEl.animate([{ transform: `translateX(${dir * 34}%) rotate(${dir * 7}deg)`, opacity: 0 }, { transform: 'translateX(0) rotate(0deg)', opacity: 1 }], { duration: 820, delay: 380, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }).onfinish = () => {
      newEl.style.opacity = '1'; busy = false;
      if (queued !== null) { const q = queued; queued = null; go(q); }
    };
  }
  function startAutoplay() { if (reduceMotion || activeRoute !== 'product') return; stopAutoplay(); autoplayTimer = setInterval(() => go((cur + 1) % SHOES.length), 4200); }
  function stopAutoplay() { if (autoplayTimer) { clearInterval(autoplayTimer); autoplayTimer = null; } }

  let wLastTime = 0, wLastDir = 0, wLastVal = 0, wArmed = true, wHist = [], wLastStep = 0, wQueueDir = 0, wTimer = null;
  function requestStep(dir) {
    const now = performance.now(), wait = 1200 - (now - wLastStep);
    if (wait <= 0) { wLastStep = now; go(Math.max(0, Math.min(SHOES.length - 1, cur + dir))); }
    else { wQueueDir = dir; if (!wTimer) wTimer = setTimeout(() => { wTimer = null; if (wQueueDir) { const d = wQueueDir; wQueueDir = 0; wLastStep = performance.now(); go(Math.max(0, Math.min(SHOES.length - 1, cur + d))); } }, wait); }
  }
  window.addEventListener('wheel', e => {
    if (activeRoute !== 'product' || isMobile() || sizeModal.classList.contains('open')) return;
    e.preventDefault(); stopAutoplay();
    const mult = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1;
    const raw = Math.abs(e.deltaY * mult) >= Math.abs(e.deltaX * mult) ? e.deltaY * mult : e.deltaX * mult;
    const a = Math.abs(raw); if (a < 0.5) return;
    const dir = raw > 0 ? 1 : -1, now = performance.now();
    if (now - wLastTime > 180 || dir !== wLastDir) { wHist = []; wArmed = true; } else if (a < wLastVal * 0.97) wArmed = true;
    const avg = wHist.length ? wHist.reduce((s, v) => s + v, 0) / wHist.length : 0;
    if (wArmed && (wHist.length === 0 || a > avg * 1.35 + 2)) { wArmed = false; requestStep(dir); }
    else if (wHist.length >= 2 && a >= avg * 0.98 && a >= 8 && (now - wLastStep >= 1200)) requestStep(dir);
    wHist.push(a); if (wHist.length > 4) wHist.shift();
    wLastTime = now; wLastDir = dir; wLastVal = a;
  }, { passive: false });

  prevBtn.addEventListener('click', () => { stopAutoplay(); go(cur - 1); });
  nextBtn.addEventListener('click', () => { stopAutoplay(); go(cur + 1); });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') { sizeModal.classList.remove('open'); loginModal.classList.remove('open'); return; }
    if (activeRoute !== 'product' || sizeModal.classList.contains('open') || loginModal.classList.contains('open')) return;
    if (e.key === 'ArrowRight') { stopAutoplay(); go(cur + 1); }
    else if (e.key === 'ArrowLeft') { stopAutoplay(); go(cur - 1); }
    else if (e.key.toLowerCase() === 'b') { stopAutoplay(); addToBag(cur, selectedSize, true); }
    else if (e.key.toLowerCase() === 'x') { stopAutoplay(); sizeModal.classList.add('open'); }
  });

  let touchX = 0, touchY = 0;
  stage.addEventListener('touchstart', e => { if (e.touches.length === 1) { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; } }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (!e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { stopAutoplay(); go(cur + (dx < 0 ? 1 : -1)); }
  }, { passive: true });

  sizeBtn.addEventListener('click', () => { stopAutoplay(); sizeModal.classList.add('open'); });
  closeModal.addEventListener('click', () => sizeModal.classList.remove('open'));
  sizeModal.addEventListener('click', e => { if (e.target === sizeModal) sizeModal.classList.remove('open'); });

  function pushToBag(shoeIdx, size) {
    const ex = bag.find(it => it.shoeIdx === shoeIdx && it.size === size);
    if (ex) ex.qty++; else bag.push({ id: Date.now() + Math.random(), shoeIdx, size, qty: 1 });
    updateCounts();
  }
  function addToBag(shoeIdx, size, animateFly = false) {
    const shoe = SHOES[shoeIdx];
    const onLand = () => {
      pushToBag(shoeIdx, size);
      showToast(`Added ${shoe.name} (${size}) to bag`);
      if (!reduceMotion && animateFly) {
        bagBadge.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.35)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 480, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
        bagKey.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.28,0.8)', offset: 0.35 }, { transform: 'scale(0.9,1.1)', offset: 0.7 }, { transform: 'scale(1,1)' }], { duration: 520, easing: 'ease-out' });
      }
    };
    if (!animateFly || reduceMotion) { onLand(); return; }
    const rect = shoeWrap.getBoundingClientRect(), kRect = bagKey.getBoundingClientRect();
    const flyer = document.createElement('div'); flyer.className = 'flyer';
    flyer.style.left = `${rect.left}px`; flyer.style.top = `${rect.top}px`; flyer.style.width = `${rect.width}px`; flyer.style.height = `${rect.height}px`;
    const fImg = document.createElement('img'); fImg.src = shoe.src; flyer.appendChild(fImg); document.body.appendChild(flyer);
    const sx = rect.left, sy = rect.top, ex = kRect.left + kRect.width / 2 - rect.width / 2, ey = kRect.top + kRect.height / 2 - rect.height / 2;
    const cx = (sx + ex) / 2 + (ex - sx) * 0.1, cy = Math.min(sy, ey) - 160;
    const frames = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, mt = 1 - t;
      frames.push({ transform: `translate3d(${mt*mt*sx + 2*mt*t*cx + t*t*ex - sx}px, ${mt*mt*sy + 2*mt*t*cy + t*t*ey - sy}px, 0) scale(${1 - 0.9*t}) rotate(${-18*t}deg)`, opacity: t > 0.92 ? Math.max(0, 1 - (t - 0.92) / 0.08) : 1 });
    }
    flyer.animate(frames, { duration: 950, easing: 'cubic-bezier(.45,0,.35,1)', fill: 'forwards' }).onfinish = () => { flyer.remove(); onLand(); };
  }
  bagBtn.addEventListener('click', () => { stopAutoplay(); addToBag(cur, selectedSize, true); });

  function toggleWish(idx) {
    if (wished.has(idx)) { wished.delete(idx); showToast(`Removed ${SHOES[idx].name} from wishlist`); }
    else { wished.add(idx); showToast(`Saved ${SHOES[idx].name} to wishlist`); }
    updateCounts();
  }

  // ================= CHECKOUT & NIKE-STYLE LOGIN MODAL =================
  let addrType = 'Home';
  let payType = 'UPI / GPay';
  $('addrTypePills')?.querySelectorAll('.chk-pill').forEach(b => {
    b.addEventListener('click', () => {
      addrType = b.dataset.val;
      $('addrTypePills').querySelectorAll('.chk-pill').forEach(x => x.classList.toggle('on', x === b));
    });
  });
  $('payTypePills')?.querySelectorAll('.chk-pill').forEach(b => {
    b.addEventListener('click', () => {
      payType = b.dataset.val;
      $('payTypePills').querySelectorAll('.chk-pill').forEach(x => x.classList.toggle('on', x === b));
    });
  });

  function renderCheckoutSummary() {
    if (currentUser && $('chkPhone') && !$('chkPhone').value) $('chkPhone').value = '+91 ' + currentUser.phone;
    const subtotal = bag.reduce((sum, it) => sum + SHOES[it.shoeIdx].price * it.qty, 0);
    const discount = couponApplied ? 400 : 0;
    const total = Math.max(0, subtotal - discount);
    const list = bag.map(it => {
      const s = SHOES[it.shoeIdx];
      return `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="${s.src}" alt="${s.name}" style="width:56px;height:44px;object-fit:contain;background:#fff;border-radius:8px;padding:4px;">
          <div><strong style="font-size:14px;">${s.name}</strong><div style="font-size:12px;color:#707072;">${it.size} · Qty ${it.qty}</div></div>
        </div>
        <strong style="font-size:14px;">${fmtRs(s.price * it.qty)}</strong>
      </div>`;
    }).join('');
    $('checkoutSummary').innerHTML = `
      <h3 style="font-size:18px;font-weight:800;margin-bottom:18px;">Order Summary</h3>
      ${list}
      <div style="border-top:1px solid #e2e2e2;padding-top:14px;margin-top:14px;">
        <div class="nike-sum-row"><span>Bag Total</span><span>${fmtRs(subtotal)}</span></div>
        ${discount ? `<div class="nike-sum-row green"><span>Promo (FLAT400)</span><span>−${fmtRs(discount)}</span></div>` : ''}
        <div class="nike-sum-row green"><span>Shipping Charges</span><span>Free</span></div>
        <div class="nike-sum-row pay" style="margin-bottom:0;border-bottom:0;padding-bottom:0;"><span>You Pay</span><span>${fmtRs(total)}</span></div>
      </div>`;
  }

  $('checkoutForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('chkName').value.trim();
    const phone = $('chkPhone').value.trim();
    const addr = `${$('chkLine1').value.trim()}, ${$('chkLine2').value.trim()}, ${$('chkCity').value.trim()} - ${$('chkPin').value.trim()} (${addrType})`;
    const subtotal = bag.reduce((sum, it) => sum + SHOES[it.shoeIdx].price * it.qty, 0);
    const discount = couponApplied ? 400 : 0;
    const newOrder = {
      id: 'STZ-' + Math.floor(10000 + Math.random() * 89999),
      awb: 'BD' + Math.floor(100000000 + Math.random() * 899999999),
      items: bag.map(it => ({ ...it })),
      total: Math.max(0, subtotal - discount),
      name, phone, address: addr, payment: payType,
      stage: 0,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    orders.unshift(newOrder);
    bag = [];
    updateCounts();
    showToast(`Order #${newOrder.id} confirmed!`);
    navigate('orders');
  });

  function openCheckoutLogin() {
    $('loginStep1').style.display = 'block';
    $('loginStep2').style.display = 'none';
    loginModal.classList.add('open');
  }
  closeLoginModal.addEventListener('click', () => loginModal.classList.remove('open'));
  loginModal.addEventListener('click', e => { if (e.target === loginModal) loginModal.classList.remove('open'); });

  $('sendOtpBtn').addEventListener('click', () => {
    const phone = $('loginContact').value.trim();
    if (phone.length < 10) { showToast('Enter a valid 10-digit mobile number'); return; }
    $('otpTarget').textContent = phone;
    $('loginStep1').style.display = 'none';
    $('loginStep2').style.display = 'block';
  });

  $('cometLoginForm').addEventListener('submit', e => {
    e.preventDefault();
    currentUser = { phone: $('loginContact').value.trim() };
    loginModal.classList.remove('open');
    showToast('Logged in! Enter delivery details.');
    navigate('checkout');
  });

  // ================= RENDER NIKE-STYLE BAG =================
  function renderBag() {
    if (!bag.length) {
      bagContent.innerHTML = `
        <div class="empty-state" style="padding:80px 20px;">
          <h3>Your Bag is empty</h3>
          <p>Explore our 7 STEPZY colourways and pick your favourite pair.</p>
          <button class="nike-black-btn" style="max-width:260px;" id="emptyShopBtn">Explore Colourways</button>
        </div>`;
      $('emptyShopBtn').addEventListener('click', () => navigate('product'));
      return;
    }
    const subtotal = bag.reduce((sum, it) => sum + SHOES[it.shoeIdx].price * it.qty, 0);
    const discount = couponApplied ? 400 : 0;
    const total = Math.max(0, subtotal - discount);

    const itemsHtml = bag.map(it => {
      const s = SHOES[it.shoeIdx];
      const isW = wished.has(it.shoeIdx);
      const opts = SIZES.map(sz => `<option value="${sz}" ${sz === it.size ? 'selected' : ''}>Size ${sz}</option>`).join('');
      return `
        <div class="nike-item" data-id="${it.id}">
          <div class="nike-thumb"><img src="${s.src}" alt="${s.name}"></div>
          <div class="nike-meta">
            <h3>STEPZY ${s.name}</h3>
            <p>Shoes (${it.size})<br>${s.colourway}<br>7 Day Return</p>
            <select class="nike-size-inline" aria-label="Change shoe size">${opts}</select>
            <div class="nike-actions-bar">
              <div class="nike-qty">
                <button class="q-dec" aria-label="Decrease or remove">${it.qty === 1 ? '🗑' : '−'}</button>
                <span>${it.qty}</span>
                <button class="q-inc" aria-label="Increase">+</button>
              </div>
              <button class="nike-heart ${isW ? 'saved' : ''}" data-w="${it.shoeIdx}" aria-label="Wishlist">♡</button>
            </div>
          </div>
          <div class="nike-price">${fmtRs(s.price * it.qty)}</div>
        </div>`;
    }).join('');

    bagContent.innerHTML = `
      <div class="nike-bag-grid">
        <div>
          <h1 class="nike-h">Bag</h1>
          ${itemsHtml}
        </div>
        <div>
          <h2 class="nike-h">Summary</h2>
          <div class="nike-sum-row"><span>Bag Total</span><span>${fmtRs(subtotal)}</span></div>
          <div class="nike-sum-row"><span>Sub Total</span><span>${fmtRs(subtotal)}</span></div>
          ${discount ? `<div class="nike-sum-row green"><span>Promo (FLAT400)</span><span>−${fmtRs(discount)}</span></div>` : ''}
          <div class="nike-sum-row green"><span>Shipping Charges</span><span>Free</span></div>
          <div class="nike-sum-row pay"><span>You Pay</span><span>${fmtRs(total)}</span></div>
          <button id="bagApplyCoupon" class="nike-promo-row">
            <div>
              <strong>${couponApplied ? 'FLAT400 Applied (−₹400)' : 'Apply promo code FLAT400'}</strong>
              <small>Get instant ₹400 savings on your order</small>
            </div>
            <span>›</span>
          </button>
          <button id="placeOrderBtn" class="nike-black-btn">Proceed to Buy</button>
        </div>
      </div>`;

    bagContent.querySelectorAll('.nike-item').forEach(row => {
      const id = parseFloat(row.dataset.id), item = bag.find(x => x.id === id);
      row.querySelector('.nike-size-inline').addEventListener('change', e => { item.size = e.target.value; showToast(`Updated size to ${item.size}`); renderBag(); });
      row.querySelector('.q-inc').addEventListener('click', () => { item.qty++; updateCounts(); renderBag(); });
      row.querySelector('.q-dec').addEventListener('click', () => { if (item.qty > 1) item.qty--; else bag = bag.filter(x => x.id !== id); updateCounts(); renderBag(); });
      row.querySelector('.nike-heart').addEventListener('click', () => { toggleWish(item.shoeIdx); renderBag(); });
    });

    $('bagApplyCoupon')?.addEventListener('click', () => {
      couponApplied = !couponApplied;
      showToast(couponApplied ? 'FLAT400 applied! ₹400 off.' : 'Coupon removed.');
      renderBag();
    });

    $('placeOrderBtn').addEventListener('click', () => {
      if (!currentUser) openCheckoutLogin();
      else navigate('checkout');
    });
  }

  // ================= RENDER WISHLIST =================
  function renderWishlist() {
    if (!wished.size) {
      wishContent.innerHTML = `<div class="glass-panel empty-state"><h3>No saved sneakers yet</h3><p>Tap the heart icon on any STEPZY drop to save it here.</p><button class="btn-primary" id="wishShopBtn">Browse Drops</button></div>`;
      $('wishShopBtn').addEventListener('click', () => navigate('home'));
      return;
    }
    wishContent.innerHTML = `<div class="drops-grid">${Array.from(wished).map(idx => {
      const s = SHOES[idx];
      return `<article class="drop-card">
        <div class="drop-top"><span class="drop-num">${s.num} · ${s.colourway.toUpperCase()}</span><button class="drop-wish saved" data-rm="${idx}">✕</button></div>
        <div class="drop-img-wrap" data-open="${idx}"><img src="${s.src}" alt="${s.name}"></div>
        <div class="drop-info"><div><h3>${s.name}</h3><small>${fmtRs(s.price)}</small></div><button class="btn-primary" style="padding:9px 16px;font-size:13px;" data-add="${idx}">Add to Bag</button></div>
      </article>`;
    }).join('')}</div>`;
    wishContent.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { toggleWish(parseInt(b.dataset.rm, 10)); renderWishlist(); }));
    wishContent.querySelectorAll('[data-open]').forEach(el => el.addEventListener('click', () => navigate('product', parseInt(el.dataset.open, 10))));
    wishContent.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => addToBag(parseInt(b.dataset.add, 10), selectedSize, false)));
  }

  // ================= RENDER VERTICAL GREEN ORDER TRACKING =================
  function renderOrders() {
    if (!orders.length) {
      ordersContent.innerHTML = `
        <div class="empty-state" style="padding:70px 20px;">
          <h3>No active orders yet</h3>
          <p>Place an order from your Bag to track it live from Order Confirmed → Order Delivered.</p>
          <button class="nike-black-btn" style="max-width:260px;" id="ordShopBtn">Shop Colourways</button>
        </div>`;
      $('ordShopBtn').addEventListener('click', () => navigate('product'));
      return;
    }

    ordersContent.innerHTML = orders.map((ord, oi) => {
      const stepsHtml = STAGES.map((lbl, si) => {
        const isDone = si <= ord.stage;
        return `<div class="v-step ${isDone ? 'done' : ''}">
          <div class="v-circle">${isDone ? '✓' : ''}</div>
          ${STAGE_ICONS[si]}
          <div>
            <div class="v-lbl">${lbl}</div>
            <div class="v-sub">${isDone ? (si === 0 ? `Confirmed at ${ord.createdAt}` : 'Completed') : 'Pending'}</div>
          </div>
        </div>`;
      }).join('');

      const itemsSummary = ord.items.map(it => `${SHOES[it.shoeIdx].name} (${it.size}) × ${it.qty}`).join(' · ');
      const canAdvance = ord.stage < STAGES.length - 1;

      return `
        <div class="order-card">
          <div class="order-head">
            <div>
              <div class="order-id">Order #${ord.id}</div>
              <div style="font-size:13.5px;color:#707072;margin-top:3px;">${itemsSummary}</div>
            </div>
            <span class="order-badge">${STAGES[ord.stage]}</span>
          </div>
          <div class="v-track">${stepsHtml}</div>
          <div class="order-meta-bar">
            <div><strong>${ord.name || 'Customer'}</strong> · ${ord.address} · <strong>${ord.payment || 'UPI'}</strong> · <strong>AWB:</strong> ${ord.awb} · <strong>Total:</strong> ${fmtRs(ord.total)}</div>
            ${canAdvance ? `<button class="nike-black-btn" style="width:auto;padding:10px 20px;font-size:13px;" data-adv="${oi}">Simulate Next Stage →</button>` : `<span style="font-weight:800;color:#16a34a;">✓ Order Delivered</span>`}
          </div>
        </div>`;
    }).join('');

    ordersContent.querySelectorAll('[data-adv]').forEach(b => {
      b.addEventListener('click', () => {
        const oi = parseInt(b.dataset.adv, 10);
        if (orders[oi].stage < STAGES.length - 1) {
          orders[oi].stage++;
          showToast(`Order #${orders[oi].id}: ${STAGES[orders[oi].stage]}`);
          renderOrders();
        }
      });
    });
  }

  // Idle float only (no cursor parallax)
  function tick(t) {
    if (!reduceMotion && activeRoute === 'product') {
      const u = getU();
      const bob = introDone ? Math.sin((t * 2 * Math.PI) / 4200) : 0;
      shoeFloat.style.transform = `translate3d(0, ${(bob * -7 * u).toFixed(2)}px, 0)`;
      shadowEl.style.scale = `${(1 + bob * 0.05).toFixed(4)} 1`;
    }
    requestAnimationFrame(tick);
  }

  function runProductIntro() {
    const s = SHOES[cur]; applyTheme(s.theme, true);
    pNum.textContent = s.num; pName.textContent = s.name; pSub.textContent = `STEPZY · ${s.colourway.toUpperCase()}`; updatePriceDisplays(s.price);
    updateGiantScale(s.name); const chars = buildGiantWords(s.name, !reduceMotion); updateArrows(); positionPillAndRail(cur, false);
    stage.classList.remove('pre');
    if (reduceMotion) { introDone = true; return; }
    const u = getU(), lift = isMobile() ? -17 * u : -31 * u;
    chars.forEach((ch, k) => { ch.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: 1000, delay: 120 + k * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }).onfinish = () => { ch.style.transform = ''; }; });
    shoeWrap.animate([{ opacity: 0, transform: 'translate(-50%, -50%) translateY(-14%) scale(.94) rotate(-4deg)' }, { opacity: 1, offset: 0.35 }, { transform: 'translate(-50%, -50%) translateY(1.2%) scale(1.005) rotate(.4deg)', offset: 0.72 }, { opacity: 1, transform: 'translate(-50%, -50%) translateY(0) scale(1) rotate(0deg)' }], { duration: 1500, delay: 380, easing: 'cubic-bezier(.33,1,.68,1)', fill: 'backwards' });
    shadowEl.animate([{ opacity: 0, transform: 'translate(-50%, -50%) scale(.5, .6)' }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1, 1)' }], { duration: 1300, delay: 520, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    const fadeUp = (el, delay, dy = 14) => el.animate([{ opacity: 0, transform: `translateY(${dy * u}px)` }, { opacity: 1, transform: 'translateY(0)' }], { duration: 800, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    document.querySelectorAll('.prod-row').forEach((r, k) => fadeUp(r, 740 + k * 90, 12));
    fadeUp(document.querySelector('.desc'), 940, 14);
    document.querySelectorAll('.act').forEach((a, k) => fadeUp(a, 1020 + k * 70, 10));
    [prevBtn, ...thumbEls, nextBtn].forEach((el, k) => {
      const isOn = el.classList.contains('on');
      el.animate([{ opacity: 0, transform: isOn ? `translateY(${lift}px) scale(.55)` : 'scale(.55)' }, { opacity: 1, transform: isOn ? `translateY(${lift}px) scale(1)` : 'scale(1)' }], { duration: 700, delay: 720 + k * 55, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' });
    });
    pill.animate([{ clipPath: 'inset(60% 0 0 0 round 999px)' }, { clipPath: 'inset(0 round 999px)' }], { duration: 700, delay: 940, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    setTimeout(() => { introDone = true; startAutoplay(); }, 1850);
  }

  // Init & Preloader dismiss
  applyTheme(SHOES[cur].theme, true);
  buildProductDOM();
  renderLandingSwatches();
  initTestimonials();
  updateCounts();
  requestAnimationFrame(tick);

  window.addEventListener('load', () => {
    setTimeout(() => preloader.classList.add('done'), reduceMotion ? 0 : 1150);
  });
  setTimeout(() => preloader.classList.add('done'), 2200);

  window.addEventListener('resize', () => {
    if (activeRoute === 'product') {
      document.body.classList.toggle('lock-scroll', !isMobile());
      updateGiantScale(SHOES[cur].name);
      positionPillAndRail(cur, false);
    }
  });
})();
