/* ========================================
   MASCOTA COMPAÑERO - Super Josué
   Un pequeño ayudante que sigue al usuario
   ======================================== */

class Companion {
    constructor() {
        this.x = window.innerWidth / 2;
        this.y = window.innerHeight / 2;
        this.targetX = this.x;
        this.targetY = this.y;
        this.speed = 0.08;
        this.isHappy = false;
        this.messages = [
            "¡Hola! Soy tu compañero!",
            "¡Super Josué es genial!",
            "¡Vamos a jugar!",
            "¡Tú puedes hacerlo!",
            "¡Gooool!",
            "¡Venezuela!",
            "¡Qué poder!",
            "¡Increíble!",
            "¡Eres un héroe!",
            "¡Sigue así!"
        ];
        this.element = null;
        this.bubble = null;
        this.isVisible = true;
        this.lastInteraction = Date.now();

        this.init();
    }

    init() {
        this.createElement();
        this.attachEventListeners();
        this.animate();
        this.startIdleCheck();
    }

    createElement() {
        // Crear contenedor del compañero
        this.element = document.createElement('div');
        this.element.className = 'companion';
        this.element.innerHTML = `
            <div class="companion-body">
                <div class="companion-glow"></div>
                <div class="companion-ball">
                    <div class="companion-face">
                        <div class="companion-eyes">
                            <div class="eye left"></div>
                            <div class="eye right"></div>
                        </div>
                        <div class="companion-mouth"></div>
                    </div>
                    <div class="companion-pattern"></div>
                </div>
                <div class="companion-trail"></div>
            </div>
        `;

        // Crear burbuja de diálogo
        this.bubble = document.createElement('div');
        this.bubble.className = 'companion-bubble';
        this.bubble.innerHTML = '<span></span>';

        document.body.appendChild(this.element);
        document.body.appendChild(this.bubble);

        // Posición inicial
        this.element.style.left = this.x + 'px';
        this.element.style.top = this.y + 'px';
    }

    attachEventListeners() {
        // Seguir el mouse
        document.addEventListener('mousemove', (e) => {
            this.targetX = e.clientX + 50;
            this.targetY = e.clientY + 50;
            this.lastInteraction = Date.now();
        });

        // Click en el compañero
        this.element.addEventListener('click', () => {
            this.speak();
            this.celebrate();
            if (window.soundManager) {
                soundManager.play('companion');
            }
        });

        // Eventos especiales de la página
        document.addEventListener('goal', () => {
            this.speakMessage('¡GOOOOOL!');
            this.celebrate();
        });

        document.addEventListener('levelUp', () => {
            this.speakMessage('¡Nivel superado!');
            this.celebrate();
        });

        // Toggle visibilidad con tecla C
        document.addEventListener('keydown', (e) => {
            if (e.key.toLowerCase() === 'c') {
                this.toggleVisibility();
            }
        });
    }

    animate() {
        // Movimiento suave hacia el objetivo
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;

        this.x += dx * this.speed;
        this.y += dy * this.speed;

        // Aplicar posición
        this.element.style.left = this.x + 'px';
        this.element.style.top = this.y + 'px';

        // Mover burbuja con el compañero
        this.bubble.style.left = (this.x - 80) + 'px';
        this.bubble.style.top = (this.y - 60) + 'px';

        // Rotación basada en movimiento
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        const rotation = dx * 0.5;
        this.element.querySelector('.companion-ball').style.transform = `rotate(${rotation}deg)`;

        // Ojos siguen al cursor
        this.updateEyes(dx, dy);

        // Boca cambia según estado
        this.updateMouth();

        requestAnimationFrame(() => this.animate());
    }

    updateEyes(dx, dy) {
        const eyes = this.element.querySelectorAll('.eye');
        const maxMove = 3;
        const moveX = Math.max(-maxMove, Math.min(maxMove, dx * 0.02));
        const moveY = Math.max(-maxMove, Math.min(maxMove, dy * 0.02));

        eyes.forEach(eye => {
            eye.style.transform = `translate(${moveX}px, ${moveY}px)`;
        });
    }

    updateMouth() {
        const mouth = this.element.querySelector('.companion-mouth');
        if (this.isHappy) {
            mouth.classList.add('happy');
        } else {
            mouth.classList.remove('happy');
        }
    }

    speak() {
        const message = this.messages[Math.floor(Math.random() * this.messages.length)];
        this.speakMessage(message);
    }

    speakMessage(message) {
        this.bubble.querySelector('span').textContent = message;
        this.bubble.classList.add('visible');

        setTimeout(() => {
            this.bubble.classList.remove('visible');
        }, 2500);
    }

    celebrate() {
        this.isHappy = true;
        this.element.classList.add('celebrating');

        // Crear partículas de celebración
        for (let i = 0; i < 8; i++) {
            this.createParticle();
        }

        setTimeout(() => {
            this.isHappy = false;
            this.element.classList.remove('celebrating');
        }, 1500);
    }

    createParticle() {
        const particle = document.createElement('div');
        particle.className = 'companion-particle';
        particle.style.left = this.x + 'px';
        particle.style.top = this.y + 'px';
        particle.style.setProperty('--angle', Math.random() * 360 + 'deg');
        particle.style.setProperty('--distance', (Math.random() * 50 + 30) + 'px');
        document.body.appendChild(particle);

        setTimeout(() => particle.remove(), 1000);
    }

    startIdleCheck() {
        setInterval(() => {
            const idleTime = Date.now() - this.lastInteraction;

            // Si está inactivo por 10 segundos, hacer algo
            if (idleTime > 10000 && !this.bubble.classList.contains('visible')) {
                const idleMessages = [
                    "¿Sigues ahí?",
                    "¡Vamos a explorar!",
                    "Haz clic en mí",
                    "¡Mueve el mouse!",
                    "💤 zzz..."
                ];
                this.speakMessage(idleMessages[Math.floor(Math.random() * idleMessages.length)]);
            }
        }, 15000);
    }

    toggleVisibility() {
        this.isVisible = !this.isVisible;
        this.element.style.display = this.isVisible ? 'block' : 'none';
        this.bubble.style.display = this.isVisible ? 'block' : 'none';
    }

    // Método para que otros scripts activen celebraciones
    trigger(event) {
        switch(event) {
            case 'goal':
                this.speakMessage('¡GOOOOOL!');
                this.celebrate();
                break;
            case 'win':
                this.speakMessage('¡VICTORIA!');
                this.celebrate();
                break;
            case 'power':
                this.speakMessage('¡Qué poder!');
                this.celebrate();
                break;
            default:
                this.speak();
        }
    }
}

// Inicializar
let companion;
document.addEventListener('DOMContentLoaded', () => {
    // Esperar un poco para que la página cargue
    setTimeout(() => {
        companion = new Companion();
    }, 2000);
});
