// Variables globales
let isPlaying = false;
let currentSlide = 0;
let totalSlides = 0;

// Animación de entrada del título "Primero nos casamos" en la portada
function revealHeroTitle() {
    document.body.classList.remove('hero-revealed');
    void document.body.offsetWidth; // reinicia la animación si se llama de nuevo
    document.body.classList.add('hero-revealed');
}

// Intro: sobre de dos puertas. El toque (en cualquier parte) abre el sobre
// y en ese mismo gesto arranca la música (así lo exigen iPhone y Android).
// Mientras las puertas se abren ya se ve la invitación detrás.
// Medidas de la imagen del sobre (cada puerta mide 501 x 1570 px).
// El sello está en x≈499, y≈771 y el botón "Toca para abrir" en y≈1165.
const SOBRE = { w: 501, h: 1570, selloY: 771, selloX: -2.5, selloW: 312, hintY: 1160 };

function placeSeal(overlay) {
    const vw = window.innerWidth, vh = window.innerHeight;
    const scale = Math.max((vw / 2) / SOBRE.w, vh / SOBRE.h);
    const top = (vh - SOBRE.h * scale) / 2;
    overlay.style.setProperty('--sy', (top + SOBRE.selloY * scale).toFixed(1) + 'px');
    overlay.style.setProperty('--sx', (SOBRE.selloX * scale).toFixed(1) + 'px');
    overlay.style.setProperty('--ss', (SOBRE.selloW * scale).toFixed(1) + 'px');
    overlay.style.setProperty('--hy', Math.min(top + SOBRE.hintY * scale, vh - 170).toFixed(1) + 'px');
}

// Gota de tinta (como el video de referencia): aparece un punto, se abre
// como tinta en agua con hilos que se esparcen, la nube se recoge en la forma
// del sello, el centro se aclara mostrando el monograma y queda el sello.
function inkDrop(overlay, done) {
    const $ = function (id) { return document.getElementById(id); };
    const core = $('tintaCoreC'), halo = $('tintaHaloC'), disp = $('tintaD'), turb = $('tintaT');
    const rayos = $('tintaRayos'), mancha = $('tintaMancha');
    const tinta = overlay.querySelector('.tinta');
    const silueta = overlay.querySelector('.sello-tinta');
    const sellos = overlay.querySelectorAll('.sello');
    // hilos de tinta que salen del centro
    let paths = '';
    for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2 + (Math.random() - .5) * .3;
        const L = 38 + Math.random() * 30, bend = (Math.random() - .5) * 22;
        const x2 = 100 + Math.cos(a) * L, y2 = 100 + Math.sin(a) * L;
        const cx = 100 + Math.cos(a) * L * .55 - Math.sin(a) * bend, cy = 100 + Math.sin(a) * L * .55 + Math.cos(a) * bend;
        paths += '<path d="M100 100 Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke="#2A4A84" stroke-width="' + (1.2 + Math.random() * 1.8).toFixed(1) + '" stroke-linecap="round" fill="none" opacity="' + (.5 + Math.random() * .5).toFixed(2) + '"/>';
        paths += '<circle cx="' + x2.toFixed(1) + '" cy="' + y2.toFixed(1) + '" r="' + (1.5 + Math.random() * 3).toFixed(1) + '" fill="#2A4A84" opacity=".7"/>';
    }
    rayos.innerHTML = paths;
    const gota = overlay.querySelector('.gota-cae'), sombra = overlay.querySelector('.gota-sombra');
    const FALL = 1000;             // la gota cae durante 1 s antes de tocar el papel
    const T = 2700 + FALL, t0 = performance.now();
    const ease = function (x) { return 1 - Math.pow(1 - x, 3); };
    const inout = function (x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
    const seg = function (t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); };
    function frame(now) {
        const tt = now - t0;
        // Caída: la gota se acerca (crece y acelera) y su sombra se junta con ella
        const pf = Math.min(1, tt / FALL), pfe = pf * pf;
        if (pf < 1) {
            const sc = 0.08 + 0.92 * pfe;
            gota.style.opacity = Math.min(1, pf * 5).toFixed(3);
            gota.style.transform = 'scale(' + sc.toFixed(3) + ')';
            const off = (1 - pfe) * 1.6;
            sombra.style.opacity = (0.25 + 0.6 * pfe).toFixed(3);
            sombra.style.transform = 'translate(' + (off * 60).toFixed(1) + '%, ' + (off * 90).toFixed(1) + '%) scale(' + (2.2 - 1.2 * pfe).toFixed(3) + ')';
            sombra.style.filter = 'blur(' + (6 * (1 - pfe)).toFixed(1) + 'px)';
        } else {
            // impacto: la gota se aplasta contra el papel y desaparece en la tinta
            const pi = Math.min(1, (tt - FALL) / 140);
            gota.style.transform = 'scale(' + (1 + 0.5 * pi).toFixed(3) + ', ' + (1 - 0.55 * pi).toFixed(3) + ')';
            gota.style.opacity = (1 - pi).toFixed(3);
            sombra.style.opacity = (0.85 * (1 - pi)).toFixed(3);
        }
        const t = tt - FALL;
        if (t < 0) { requestAnimationFrame(frame); return; }
        // punto (se queda un instante) · crece · anillo de tinta con borde claro · estalla en hilos
        const pDot = ease(seg(t, 0, 90)), pGrow = ease(seg(t, 160, 330)), pRing = ease(seg(t, 330, 520)), pBloom = ease(seg(t, 520, 640)),
              pCloud = inout(seg(t, 600, 1200)), pGather = inout(seg(t, 1050, 1500));
        core.setAttribute('r', (8 * pDot + 7 * pGrow + 2 * pRing - 3 * pBloom + 11 * pCloud).toFixed(2));
        halo.setAttribute('r', (4 * pGrow + 18 * pRing + 16 * pBloom + 22 * pCloud - 8 * pGather).toFixed(2));
        disp.setAttribute('scale', (3 + 4 * pGrow + 9 * pRing + 18 * pBloom + 12 * pCloud * (1 - pGather) - 10 * pGather).toFixed(1));
        turb.setAttribute('baseFrequency', (0.05 + 0.012 * Math.sin(t / 260)).toFixed(4));
        // hilos: salen rápido y se disuelven en la nube
        const pRay = ease(seg(t, 520, 860));
        rayos.setAttribute('transform', 'translate(100 100) scale(' + (0.25 + 0.95 * pRay).toFixed(3) + ' ' + (0.25 + 0.95 * pRay).toFixed(3) + ') rotate(' + (8 * pCloud).toFixed(1) + ') translate(-100 -100)');
        rayos.setAttribute('opacity', (Math.min(1, seg(t, 520, 600) * 1.2) * (1 - seg(t, 820, 1200))).toFixed(3));
        // zonas claras dentro de la nube (efecto acuarela)
        mancha.setAttribute('r', (60 * pCloud).toFixed(1));
        mancha.setAttribute('opacity', (0.85 * seg(t, 640, 900) * (1 - seg(t, 1250, 1600))).toFixed(3));
        // la nube toma la forma del sello
        silueta.style.opacity = (inout(seg(t, 950, 1450)) * (1 - seg(t, 2050, 2600))).toFixed(3);
        silueta.style.transform = 'scale(' + (1.12 - 0.12 * pGather).toFixed(3) + ') rotate(' + (6 * (1 - pGather)).toFixed(2) + 'deg)';
        tinta.style.opacity = (1 - seg(t, 1250, 1650)).toFixed(3);
        // el centro se aclara y aparece el sello desde adentro hacia afuera
        const rv = 85 * inout(seg(t, 1300, 2250));
        const mk = 'radial-gradient(circle at 50% 50%, #000 ' + rv.toFixed(1) + '%, transparent ' + (rv + 14).toFixed(1) + '%)';
        const so = seg(t, 1300, 1450);
        sellos.forEach(function (el) {
            el.style.opacity = so.toFixed(3);
            el.style.webkitMaskImage = mk; el.style.maskImage = mk;
        });
        if (tt < T) requestAnimationFrame(frame);
        else {
            gota.style.display = sombra.style.display = 'none';
            sellos.forEach(function (el) { el.style.opacity = '1'; el.style.webkitMaskImage = 'none'; el.style.maskImage = 'none'; });
            silueta.style.opacity = '0';
            done();
        }
    }
    requestAnimationFrame(frame);
}

// Intro: cae la gota, se forma el sello y luego se puede abrir.
// Al tocar, el sello se agrieta, se parte en dos y las puertas se abren.
// En ese mismo toque arranca la música (así lo exigen iPhone y Android).
function setupIntroEnvelope() {
    const overlay = document.getElementById('introOverlay');
    if (!overlay) { enterInvitation(); return; }
    let opened = false, ready = false;
    document.documentElement.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    placeSeal(overlay);
    window.addEventListener('resize', function () { placeSeal(overlay); });

    function setReady() { ready = true; overlay.classList.add('is-ready'); }
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
        overlay.querySelectorAll('.sello').forEach(function (el) { el.style.opacity = '1'; });
        setReady();
    } else {
        setTimeout(function () { inkDrop(overlay, setReady); }, 500);
    }

    function open() {
        if (opened || !ready) return;
        opened = true;
        startMusic();
        overlay.classList.remove('is-ready');
        overlay.classList.add('is-breaking');
        setTimeout(function () {
            enterInvitation();
            overlay.classList.add('is-opening');
        }, 650);
        setTimeout(function () {
            overlay.classList.add('is-hidden');
            document.documentElement.style.overflow = '';
            overlay.remove();
        }, 2700);
    }
    overlay.addEventListener('click', open);
    overlay.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') open(); });
    overlay.tabIndex = 0;
}

function enterInvitation() {
    document.body.classList.add('invite-enter');
    revealHeroTitle();
    const mp = document.getElementById('musicPlayer');
    if (mp) mp.style.display = 'block';
}

// Música de fondo (archivo propio)
function startMusic() {
    const music = document.getElementById('bgMusic');
    if (!music) return;
    music.volume = 0.85;
    const p = music.play();
    if (p && p.then) {
        p.then(function() { isPlaying = true; updateMusicIcon(); })
         .catch(function() { isPlaying = false; updateMusicIcon(); });
    }
}

function setupMusic() {
    const music = document.getElementById('bgMusic');
    const toggle = document.getElementById('musicToggle');
    if (!music) return;
    music.addEventListener('play', function() { isPlaying = true; updateMusicIcon(); });
    music.addEventListener('pause', function() { isPlaying = false; updateMusicIcon(); });
    if (toggle) toggle.addEventListener('click', toggleMusic);
    // Pausar al salir de la pestaña y retomar al volver
    let wasPlaying = false;
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) { wasPlaying = !music.paused; music.pause(); }
        else if (wasPlaying) { music.play().catch(function() {}); }
    });
}

// Efecto elegante al hacer scroll: el contenido de cada sección aparece
// subiendo suavemente y enfocándose.
function setupScrollReveal() {
    if (!('IntersectionObserver' in window)) return;
    const items = document.querySelectorAll('.content section > *:not(.section-divider):not(.fl:not(.fl-centro)), .content .countdown-section > *:not(.fl:not(.fl-centro)), .content .bienvenida-section > *, .content .footer-verso, .content .footer-content');
    const io = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function(el) {
        const idx = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = Math.min(idx, 4) * 0.12 + 's';
        el.classList.add('reveal');
        io.observe(el);
    });
}

// Inicializar cuando el DOM esté listo
// Calendario del mes de la boda con el día marcado (semana de lunes a domingo).
// Para otra boda, basta con cambiar WEDDING_DATE.
const WEDDING_DATE = { anio: 2027, mes: 0, dia: 31 }; // mes: 0 = enero
function renderCalendar() {
    const grid = document.getElementById('calGrid');
    const titulo = document.getElementById('calMes');
    if (!grid) return;
    const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const { anio, mes, dia } = WEDDING_DATE;
    if (titulo) titulo.textContent = MESES[mes] + ' ' + anio;
    let html = ['L','M','M','J','V','S','D'].map(d => '<span class="cal-h">' + d + '</span>').join('');
    const offset = (new Date(anio, mes, 1).getDay() + 6) % 7;
    const total = new Date(anio, mes + 1, 0).getDate();
    for (let i = 0; i < offset; i++) html += '<span></span>';
    for (let d = 1; d <= total; d++) {
        html += d === dia
            ? '<span class="cal-d on" aria-current="date"><i>' + d + '</i></span>'
            : '<span class="cal-d">' + d + '</span>';
    }
    grid.innerHTML = html;
}

document.addEventListener('DOMContentLoaded', function() {
    renderCalendar();
    initializeCountdown();
    initializeCarousel();
    initializeGuestGreeting();
    initializeCantidadFija();
    setupIntroEnvelope();

    setupMusic();
    setupScrollReveal();
});



function toggleMusic() {
    const music = document.getElementById('bgMusic');
    if (!music) return;
    if (music.paused) { music.play().catch(function() {}); }
    else { music.pause(); }
}

function updateMusicIcon() {
    const volumeIcon = document.getElementById('volumeIcon');

    if (volumeIcon) {
        if (isPlaying) {
            volumeIcon.innerHTML = `
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#3E6C9E" stroke="#FFFFFF" stroke-width="1"></polygon>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.08" stroke="#3E6C9E" stroke-width="2"></path>
                <circle cx="6.5" cy="12" r="1" fill="#9CC0E6"/>
            `;
        } else {
            volumeIcon.innerHTML = `
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#3E6C9E" stroke="#FFFFFF" stroke-width="1"></polygon>
                <line x1="19" y1="9" x2="17" y2="11" stroke="#9CC0E6" stroke-width="2"></line>
                <line x1="17" y1="9" x2="19" y2="11" stroke="#9CC0E6" stroke-width="2"></line>
                <circle cx="6.5" cy="12" r="1" fill="#9CC0E6"/>
            `;
        }
    }
}

// Countdown
function initializeCountdown() {
    const targetDate = new Date('2027-01-31T14:00:00-04:00').getTime();
    
    function updateCountdown() {
        const now = new Date().getTime();
        const difference = targetDate - now;
        
        if (difference > 0) {
            const days = Math.floor(difference / (1000 * 60 * 60 * 24));
            const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((difference % (1000 * 60)) / 1000);
            
            document.getElementById('days').textContent = days.toString().padStart(2, '0');
            document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
            document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
            document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');
        } else {
            document.getElementById('days').textContent = '00';
            document.getElementById('hours').textContent = '00';
            document.getElementById('minutes').textContent = '00';
            document.getElementById('seconds').textContent = '00';
        }
    }
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// Carrusel
function initializeCarousel() {
    const track = document.getElementById('carouselTrack');
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');

    if (!track) return;

    // calcular total dinámicamente
    const items = track.querySelectorAll('.carousel-item');
    totalSlides = items.length;
    const totalSlidesElement = document.getElementById('totalSlides');
    if (totalSlidesElement) totalSlidesElement.textContent = totalSlides;

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentSlide = (currentSlide + 1) % totalSlides;
            updateCarousel();
        });
    }
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
            updateCarousel();
        });
    }

    // Ajuste inicial para asegurar cálculo correcto tras el render
    updateCarousel();
    requestAnimationFrame(updateCarousel);
    setTimeout(updateCarousel, 200);

    // Auto-play del carrusel
    setInterval(() => {
        nextSlide();
    }, 2500);
}

function updateCarousel() {
    const track = document.getElementById('carouselTrack');
    if (track) {
        const items = track.querySelectorAll('.carousel-item');
        if (!items.length) return;
        const container = track.parentElement;

        // Temporarily reset transform to measure actual positions
        const previousTransform = track.style.transform;
        track.style.transform = 'none';

        const firstRect = items[0].getBoundingClientRect();
        const secondRect = items[1] ? items[1].getBoundingClientRect() : null;
        const stepWidth = Math.max(1, secondRect ? Math.round(secondRect.left - firstRect.left) : Math.round(firstRect.width));

        const containerWidth = Math.round(container.getBoundingClientRect().width);
        const visibleCount = Math.max(1, Math.floor((containerWidth + 1) / stepWidth));
        const maxIndex = Math.max(0, totalSlides - visibleCount);

        // Detecta si hay que dar la vuelta (de la última foto a la 1, o viceversa)
        let wrapped = false;
        if (currentSlide > maxIndex) { currentSlide = 0; wrapped = true; }
        if (currentSlide < 0) { currentSlide = maxIndex; wrapped = true; }

        const trackRect = track.getBoundingClientRect();
        const baseLeft = Math.round(firstRect.left - trackRect.left);
        const translateXpx = -Math.round(baseLeft + (currentSlide * stepWidth));

        if (wrapped) {
            // Al dar la vuelta, salta directo a la foto 1 sin animar el regreso
            // (evita el efecto de "devolverse" deslizando hacia atrás por todas las fotos)
            const prevTransition = track.style.transition;
            track.style.transition = 'none';
            track.style.transform = `translateX(${translateXpx}px)`;
            void track.offsetWidth; // fuerza reflow para aplicar el salto sin animación
            track.style.transition = prevTransition || '';
        } else {
            // Apply transform
            track.style.transform = `translateX(${translateXpx}px)`;
        }
        // console.log('Carousel moved to slide:', { currentSlide, visibleCount, maxIndex, translateXpx, stepWidth, baseLeft });
    }
    updateSlideCounter();
    markCenterCarouselItem();
}

function nextSlide() {
    currentSlide++;
    updateCarousel();
}

function previousSlide() {
    currentSlide--;
    updateCarousel();
}

function updateSlideCounter() {
    const currentSlideElement = document.getElementById('currentSlide');
    const totalSlidesElement = document.getElementById('totalSlides');
    if (currentSlideElement) currentSlideElement.textContent = (currentSlide + 1);
    if (totalSlidesElement) totalSlidesElement.textContent = totalSlides;
}

// Mark center carousel item on desktop
function markCenterCarouselItem() {
    const track = document.getElementById('carouselTrack');
    if (!track) return;
    const items = Array.from(track.querySelectorAll('.carousel-item'));
    if (!items.length) return;
    items.forEach(it => it.classList.remove('is-center'));

    const firstItem = items[0];
    const container = track.parentElement;
    const itemWidth = firstItem.getBoundingClientRect().width;
    const containerWidth = container.getBoundingClientRect().width;
    const visibleCount = Math.max(1, Math.floor(containerWidth / itemWidth));

    const centerIndex = (currentSlide + Math.floor(visibleCount / 2)) % items.length;
    items[centerIndex].classList.add('is-center');
}

// Hook into carousel updates
const _origUpdateCarousel = typeof updateCarousel === 'function' ? updateCarousel : null;
if (_origUpdateCarousel) {
    window.updateCarousel = function() {
        _origUpdateCarousel();
        markCenterCarouselItem();
    };
}

window.addEventListener('resize', markCenterCarouselItem);

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(markCenterCarouselItem, 200);
});

// Funciones de los botones
function openLocation(location) {
    const urls = {
        // PENDIENTE: poner los enlaces de Google Maps de los lugares reales
        ceremony: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Vacacional La Gran Bendición'),
        reception: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Vacacional La Gran Bendición')
    };
    const url = urls[location];
    if (url) {
        window.open(url, '_blank', 'noopener');
    }
}

// Álbum compartido de Google Fotos de Carlos y Valeria
const PHOTO_ALBUM_URL = 'https://photos.app.goo.gl/EkysbgxKoxByJSGq7';

function sharePhotos() {
    window.open(PHOTO_ALBUM_URL, '_blank', 'noopener');
}

// Código de vestimenta: imagen flotante (vive en regalo-modal.js)
function showDressCode() {
    if (window.openDressCodeModal) window.openDressCodeModal();
}

function showTips() {
    const modal = document.getElementById('tipsModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function closeTipsModal() {
    const modal = document.getElementById('tipsModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Regalos: el modal (datos bancarios / mesa de regalos) vive en regalo-modal.js
function showGifts() {
    if (window.openGiftModal) window.openGiftModal();
}

// Sistema de Toast
function showToast(title, message) {
    const toast = document.getElementById('toast');
    const toastContent = document.getElementById('toastContent');
    
    toastContent.innerHTML = `
        <h4 style="font-weight: 700; color: #FFFFFF; margin-bottom: 0.35rem; letter-spacing: 0.2px;">${title}</h4>
        <p style="color: #DDDDDD;">${message}</p>
    `;
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

// Nota: el efecto de portada ahora se logra 100% con CSS (hero fijo detrás
// del contenido, ver .hero-section y .content en CCSB.css), igual que en
// boda100L. Ya no hace falta mover nada por JS en el scroll.

// Saludo personalizado por invitado/familia, leído desde la URL.
// Formatos soportados:
//   ?invitados=Juan Arias,Yerianny Arias,Valery Arias
//   ?familia=Arias
//   &g=f       (para escribir "¡Bienvenida!" cuando es una sola mujer)
//   &pases=2   (cupos de la invitación, de 1 a 4; si no se indica, se usan los nombres)
// Enlaces del panel de Invitavale: ?i=CODIGO
// El nombre y los pases se leen de Supabase (panel de invitados) y se pintan
// en el ticket con la misma lógica de ?invitados= / ?pases=.
const IV_SB_URL = 'https://nsujtmfmyoeibbvwkzez.supabase.co';
const IV_SB_KEY = 'sb_publishable_vngm39TRXt50jchjL2_gGQ_kZIl_n_P';
const IV_EVENTO = 'boda-de-carlos-valeria';

function ivRpc(fn, args) {
    return fetch(IV_SB_URL + '/rest/v1/rpc/' + fn, {
        method: 'POST',
        headers: { apikey: IV_SB_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify(args)
    }).then(r => r.ok ? r.json() : null);
}

function ivNombreBonito(n) {
    return String(n || '').trim().toLowerCase().replace(/(^|[\s.-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
}

function ivPintarTicket(inv) {
    if (!inv || !inv.nombre) return;
    const miembros = (inv.miembros || []).map(m => m.nombre).filter(Boolean);
    const nombres = (miembros.length ? miembros : String(inv.nombre).split(/\s*(?:,|\sy\s|&)\s*/i))
        .map(ivNombreBonito).filter(Boolean);
    const p = new URLSearchParams();
    p.set('invitados', nombres.join(','));
    if (inv.pases) p.set('pases', inv.pases);
    initializeGuestGreetingDesde(p);
}

function initializeGuestGreeting() {
    const codigo = new URLSearchParams(window.location.search).get('i');
    if (!codigo) return initializeGuestGreetingDesde(new URLSearchParams(window.location.search));
    // El script compartido (invitavale-rsvp.js) ya lee el invitado y registra
    // "quién vio la invitación"; aquí solo se pinta el ticket con sus datos.
    if (window.InvitavaleRSVP && window.InvitavaleRSVP.listo) {
        window.InvitavaleRSVP.listo.then(ivPintarTicket).catch(() => {});
    } else {
        ivRpc('rsvp_get_invitado', { p_event: IV_EVENTO, p_codigo: codigo }).then(ivPintarTicket).catch(() => {});
    }
}

// Confirmación: el invitado con enlace personal ya trae su cantidad de pases,
// así que no se le pregunta cuántos van; solo "Confirmar" / "No podré asistir"
// y el mensaje. Se fija la cantidad a sus pases y se oculta el selector.
function initializeCantidadFija() {
    const caja = document.getElementById('iv-rsvp');
    if (!caja || !window.InvitavaleRSVP) return;
    const fijar = () => {
        const g = window.InvitavaleRSVP.invitado;
        const individual = g && !(g.miembros && g.miembros.length) && g.pases > 1;
        caja.classList.toggle('iv-cant-fija', !!individual);
        if (!individual) return;
        const out = caja.querySelector('.iv-step output');
        const mas = caja.querySelector('.iv-step [data-x="mas"]');
        if (out && mas && parseInt(out.textContent, 10) < g.pases) mas.click();
    };
    new MutationObserver(fijar).observe(caja, { childList: true, subtree: true, characterData: true });
    window.InvitavaleRSVP.listo.then(fijar).catch(() => {});
}

function initializeGuestGreetingDesde(params) {
    const invitadosParam = params.get('invitados');
    const familiaParam = params.get('familia');

    const section = document.getElementById('guestSection');
    const badge = document.getElementById('guestBadge');
    const subtitle = document.getElementById('guestSubtitle');
    const greeting = document.getElementById('guestGreeting');
    if (!section || !badge || !subtitle || !greeting) return;

    let names = [];

    if (invitadosParam) {
        names = invitadosParam.split(',').map(n => decodeURIComponent(n.trim())).filter(Boolean);
    } else if (familiaParam) {
        names = [`Familia ${familiaParam.trim()}`];
    }

    if (names.length === 0) return;

    // Badge con el total de invitados
    badge.textContent = names.length;

    // Subtítulo de acompañantes: solo tiene sentido cuando hay más de un
    // nombre individual (no aplica al formato "Familia X")
    const companions = invitadosParam ? names.length - 1 : 0;
    if (companions > 0) {
        subtitle.textContent = `(${companions} acompañante${companions > 1 ? 's' : ''})`;
        subtitle.style.display = 'block';
    } else {
        subtitle.style.display = 'none';
    }

    // Limpiar contenido previo
    greeting.innerHTML = '';

    names.forEach((name, index) => {
        const nameSpan = document.createElement('span');
        const colorIndex = (index % 4) + 1;
        nameSpan.className = `guest-name color-${colorIndex}`;
        nameSpan.textContent = name;
        greeting.appendChild(nameSpan);
    });

    // Cupos: "Esta invitación es válida para N persona(s)" (máximo 4)
    const pasesEl = document.getElementById('guestPases');
    if (pasesEl) {
        let pases = parseInt(params.get('pases'), 10);
        if (!pases || pases < 1) pases = invitadosParam ? names.length : 1;
        pases = Math.min(4, pases);
        badge.textContent = pases;
        pasesEl.textContent = 'Esta invitación es válida para ' + pases + ' ' + (pases === 1 ? 'persona' : 'personas');
        pasesEl.style.display = 'block';
        const num = document.getElementById('pasesNum'), txt = document.getElementById('pasesTxt');
        if (num) num.textContent = pases;
        if (txt) txt.textContent = pases === 1 ? 'lugar reservado' : 'lugares reservados';
        const seats = document.getElementById('pasesSeats');
        if (seats) seats.innerHTML = [1, 2, 3, 4]
            .map(i => '<i class="' + (i <= pases ? 'on' : '') + '"></i>').join('');
        // Título: plural para varias personas o familia; &g=f para "Bienvenida"
        const title = document.getElementById('guestTitle');
        if (title) {
            const g = (params.get('g') || '').toLowerCase();
            title.textContent = (names.length > 1 || familiaParam || pases > 1) ? '¡Bienvenidos!' : (g === 'f' ? '¡Bienvenida!' : '¡Bienvenido!');
        }
    }

    section.style.display = 'block';
}

// Forzar limpieza de caches en clientes antiguos
(function() {
  function clearCaches() {
    if ('caches' in window) {
      caches.keys().then(keys => keys.forEach(k => caches.delete(k))).catch(() => {});
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(regs => {
        regs.forEach(reg => reg.unregister());
      }).catch(() => {});
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', clearCaches);
  } else {
    clearCaches();
  }
})();
