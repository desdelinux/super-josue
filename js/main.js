/* ========================================
   SUPER JOSUÉ - JavaScript Principal
   ======================================== */

document.addEventListener('DOMContentLoaded', function() {
    // Ocultar loader después de cargar
    const loader = document.getElementById('loader');
    setTimeout(() => {
        loader.classList.add('hidden');
    }, 1500);

    // Inicializar componentes
    initNavbar();
    initParticles();
    initTimeline();
    initPoderes();
    initGaleria();
    initSmoothScroll();
});

/* ========================================
   NAVEGACIÓN
   ======================================== */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile menu toggle
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close menu on link click
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });
}

/* ========================================
   PARTÍCULAS ANIMADAS
   ======================================== */
function initParticles() {
    const container = document.getElementById('particles');
    const colors = ['#FFCC00', '#CF142B', '#00247D', '#FFE066'];
    const particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
        createParticle(container, colors);
    }
}

function createParticle(container, colors) {
    const particle = document.createElement('div');
    particle.className = 'particle';

    // Posición aleatoria
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';

    // Tamaño aleatorio
    const size = Math.random() * 10 + 5;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';

    // Color aleatorio
    particle.style.background = colors[Math.floor(Math.random() * colors.length)];

    // Delay de animación aleatorio
    particle.style.animationDelay = Math.random() * 3 + 's';
    particle.style.animationDuration = (Math.random() * 2 + 2) + 's';

    container.appendChild(particle);
}

/* ========================================
   TIMELINE ANIMADO
   ======================================== */
function initTimeline() {
    const timelineItems = document.querySelectorAll('.timeline-item');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');

                // Efecto de brillo en la tarjeta
                const card = entry.target.querySelector('.timeline-card');
                if (card) {
                    card.style.animation = 'cardGlow 0.5s ease forwards';
                }
            }
        });
    }, {
        threshold: 0.3,
        rootMargin: '-50px'
    });

    timelineItems.forEach(item => {
        observer.observe(item);
    });

    // Añadir estilos de animación dinámicos
    const style = document.createElement('style');
    style.textContent = `
        @keyframes cardGlow {
            0% { box-shadow: 0 0 0 rgba(255, 204, 0, 0); }
            50% { box-shadow: 0 0 30px rgba(255, 204, 0, 0.5); }
            100% { box-shadow: 0 0 10px rgba(255, 204, 0, 0.2); }
        }
    `;
    document.head.appendChild(style);
}

/* ========================================
   TARJETAS DE PODERES
   ======================================== */
function initPoderes() {
    const poderCards = document.querySelectorAll('.poder-card');

    poderCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            // Efecto de sonido (opcional)
            playPowerSound(card.dataset.poder);

            // Animación de icono
            const icon = card.querySelector('.poder-icon');
            icon.style.animation = 'iconPulse 0.3s ease';
        });

        card.addEventListener('mouseleave', () => {
            const icon = card.querySelector('.poder-icon');
            icon.style.animation = '';
        });

        // Click para más info
        card.addEventListener('click', () => {
            showPoderInfo(card.dataset.poder);
        });
    });

    // Añadir animación de icono
    const style = document.createElement('style');
    style.textContent = `
        @keyframes iconPulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.2); }
            100% { transform: scale(1.1) rotate(10deg); }
        }
    `;
    document.head.appendChild(style);
}

function playPowerSound(poder) {
    // Placeholder para efectos de sonido
    console.log(`Poder activado: ${poder}`);
}

function showPoderInfo(poder) {
    const info = {
        velocidad: {
            title: '¡Super Velocidad!',
            description: 'Super Josué puede correr a la velocidad del rayo. ¡Ningún defensor puede alcanzarlo!'
        },
        fuego: {
            title: '¡Tiro de Fuego!',
            description: 'Sus disparos son tan potentes que el balón se enciende en llamas. ¡GOOOL!'
        },
        transformacion: {
            title: '¡Transformación!',
            description: 'Como Goku, Super Josué puede aumentar su poder al máximo cuando lo necesita.'
        }
    };

    const poderInfo = info[poder];
    if (poderInfo) {
        // Crear toast notification
        showToast(poderInfo.title, poderInfo.description);
    }
}

function showToast(title, message) {
    // Remover toast existente
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerHTML = `
        <h4>${title}</h4>
        <p>${message}</p>
    `;

    // Estilos del toast
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: linear-gradient(135deg, #1a1a2e, #16213e);
        color: white;
        padding: 20px 25px;
        border-radius: 15px;
        border: 2px solid #FFCC00;
        box-shadow: 0 10px 40px rgba(0,0,0,0.5);
        z-index: 3000;
        animation: toastIn 0.3s ease;
        max-width: 300px;
    `;

    toast.querySelector('h4').style.cssText = `
        font-family: 'Bangers', cursive;
        color: #FFCC00;
        margin-bottom: 10px;
        font-size: 1.2rem;
    `;

    document.body.appendChild(toast);

    // Añadir animación
    const style = document.createElement('style');
    style.textContent = `
        @keyframes toastIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);

    // Remover después de 3 segundos
    setTimeout(() => {
        toast.style.animation = 'toastIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/* ========================================
   GALERÍA Y LIGHTBOX
   ======================================== */
function initGaleria() {
    const galeriaItems = document.querySelectorAll('.galeria-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const closeBtn = document.querySelector('.lightbox-close');
    const prevBtn = document.querySelector('.lightbox-prev');
    const nextBtn = document.querySelector('.lightbox-next');

    let currentIndex = 0;
    const images = [];

    // Recopilar imágenes
    galeriaItems.forEach((item, index) => {
        const img = item.querySelector('img');
        const caption = item.querySelector('.galeria-overlay span');
        images.push({
            src: img.src,
            caption: caption ? caption.textContent : ''
        });

        item.addEventListener('click', () => {
            currentIndex = index;
            openLightbox();
        });
    });

    function openLightbox() {
        lightbox.classList.add('active');
        updateLightboxImage();
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    function updateLightboxImage() {
        lightboxImage.src = images[currentIndex].src;
        lightboxCaption.textContent = images[currentIndex].caption;
    }

    function nextImage() {
        currentIndex = (currentIndex + 1) % images.length;
        updateLightboxImage();
    }

    function prevImage() {
        currentIndex = (currentIndex - 1 + images.length) % images.length;
        updateLightboxImage();
    }

    // Event listeners
    closeBtn.addEventListener('click', closeLightbox);
    nextBtn.addEventListener('click', nextImage);
    prevBtn.addEventListener('click', prevImage);

    // Cerrar con Escape
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') nextImage();
        if (e.key === 'ArrowLeft') prevImage();
    });

    // Cerrar al hacer clic fuera de la imagen
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    // Animación de entrada para items de galería
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                entry.target.style.animation = `fadeInUp 0.5s ease ${index * 0.1}s forwards`;
                entry.target.style.opacity = '1';
            }
        });
    }, { threshold: 0.2 });

    galeriaItems.forEach(item => {
        item.style.opacity = '0';
        observer.observe(item);
    });
}

/* ========================================
   SMOOTH SCROLL
   ======================================== */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));

            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/* ========================================
   UTILIDADES
   ======================================== */

// Detectar si el dispositivo es móvil
function isMobile() {
    return window.innerWidth <= 768;
}

// Throttle para eventos de scroll
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Efecto parallax suave (opcional)
window.addEventListener('scroll', throttle(() => {
    const scrolled = window.pageYOffset;
    const heroImage = document.querySelector('.hero-image');

    if (heroImage && scrolled < window.innerHeight) {
        heroImage.style.transform = `translateY(${scrolled * 0.3}px)`;
    }
}, 16));

// Easter egg: Konami Code para transformación
let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    konamiCode = konamiCode.slice(-10);

    if (konamiCode.join(',') === konamiSequence.join(',')) {
        activateTransformation();
    }
});

function activateTransformation() {
    // Efecto de transformación épica
    document.body.style.animation = 'transformationFlash 1s ease';

    const style = document.createElement('style');
    style.textContent = `
        @keyframes transformationFlash {
            0%, 100% { filter: none; }
            25% { filter: brightness(2) hue-rotate(30deg); }
            50% { filter: brightness(3) hue-rotate(60deg); }
            75% { filter: brightness(2) hue-rotate(30deg); }
        }
    `;
    document.head.appendChild(style);

    showToast('¡TRANSFORMACIÓN!', '¡Super Josué ha alcanzado el máximo poder!');

    setTimeout(() => {
        document.body.style.animation = '';
    }, 1000);
}

console.log('🦸 Super Josué - El Héroe Venezolano 🇻🇪');
console.log('💡 Tip: Intenta el código Konami para una sorpresa!');
