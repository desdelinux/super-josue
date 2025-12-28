/* ========================================
   MODO AR - Super Josué
   Realidad Aumentada con cámara
   ======================================== */

class ARMode {
    constructor() {
        this.isActive = false;
        this.video = null;
        this.canvas = null;
        this.ctx = null;
        this.container = null;
        this.heroImage = null;
        this.heroX = 0;
        this.heroY = 0;
        this.heroScale = 1;
        this.isDragging = false;
        this.animationFrame = null;

        // Cargar imagen del héroe
        this.loadHeroImage();
    }

    loadHeroImage() {
        this.heroImage = new Image();
        this.heroImage.src = 'assets/images/hero/super-josue-main.png';
    }

    async start() {
        this.container = document.getElementById('ar-container');
        if (!this.container) {
            console.error('AR container not found');
            return;
        }

        try {
            // Solicitar acceso a la cámara
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'user',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });

            this.setupVideo(stream);
            this.setupCanvas();
            this.setupControls();
            this.isActive = true;
            this.container.classList.add('active');
            this.animate();

            if (window.soundManager) {
                soundManager.play('powerUp');
            }

        } catch (error) {
            console.error('Error accessing camera:', error);
            this.showError('No se pudo acceder a la cámara. Por favor, permite el acceso.');
        }
    }

    setupVideo(stream) {
        this.video = document.createElement('video');
        this.video.srcObject = stream;
        this.video.autoplay = true;
        this.video.playsInline = true;
        this.video.muted = true;

        // Esperar a que el video esté listo
        this.video.onloadedmetadata = () => {
            this.video.play();
            this.heroX = this.video.videoWidth / 2;
            this.heroY = this.video.videoHeight / 2;
        };
    }

    setupCanvas() {
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'ar-canvas';
        this.ctx = this.canvas.getContext('2d');

        // Hacer el canvas del tamaño del contenedor
        const updateSize = () => {
            const rect = this.container.getBoundingClientRect();
            this.canvas.width = rect.width;
            this.canvas.height = rect.height;
        };
        updateSize();
        window.addEventListener('resize', updateSize);

        this.container.querySelector('.ar-view').appendChild(this.canvas);

        // Eventos táctiles/mouse para mover al héroe
        this.canvas.addEventListener('mousedown', (e) => this.onPointerDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.onPointerMove(e));
        this.canvas.addEventListener('mouseup', () => this.onPointerUp());
        this.canvas.addEventListener('touchstart', (e) => this.onPointerDown(e.touches[0]));
        this.canvas.addEventListener('touchmove', (e) => this.onPointerMove(e.touches[0]));
        this.canvas.addEventListener('touchend', () => this.onPointerUp());
    }

    setupControls() {
        const controls = this.container.querySelector('.ar-controls');

        // Botón de captura
        const captureBtn = controls.querySelector('.ar-capture');
        if (captureBtn) {
            captureBtn.addEventListener('click', () => this.capturePhoto());
        }

        // Slider de tamaño
        const sizeSlider = controls.querySelector('.ar-size-slider');
        if (sizeSlider) {
            sizeSlider.addEventListener('input', (e) => {
                this.heroScale = e.target.value / 100;
            });
        }

        // Botón de cerrar
        const closeBtn = controls.querySelector('.ar-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.stop());
        }

        // Selector de personaje
        const characterBtns = controls.querySelectorAll('.ar-character');
        characterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const src = btn.dataset.src;
                this.heroImage.src = src;
                characterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    }

    onPointerDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const y = (e.clientY - rect.top) * (this.canvas.height / rect.height);

        // Verificar si el click está sobre el héroe
        const heroWidth = this.heroImage.width * this.heroScale * 0.5;
        const heroHeight = this.heroImage.height * this.heroScale * 0.5;

        if (x > this.heroX - heroWidth / 2 && x < this.heroX + heroWidth / 2 &&
            y > this.heroY - heroHeight / 2 && y < this.heroY + heroHeight / 2) {
            this.isDragging = true;
        } else {
            // Si no está sobre el héroe, mover el héroe ahí
            this.heroX = x;
            this.heroY = y;
        }
    }

    onPointerMove(e) {
        if (!this.isDragging) return;

        const rect = this.canvas.getBoundingClientRect();
        this.heroX = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        this.heroY = (e.clientY - rect.top) * (this.canvas.height / rect.height);
    }

    onPointerUp() {
        this.isDragging = false;
    }

    animate() {
        if (!this.isActive) return;

        // Limpiar canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Dibujar video (espejado)
        if (this.video && this.video.readyState >= 2) {
            this.ctx.save();
            this.ctx.scale(-1, 1);
            this.ctx.drawImage(
                this.video,
                -this.canvas.width, 0,
                this.canvas.width, this.canvas.height
            );
            this.ctx.restore();
        }

        // Dibujar héroe
        if (this.heroImage.complete && this.heroImage.naturalWidth > 0) {
            const width = this.heroImage.width * this.heroScale * 0.5;
            const height = this.heroImage.height * this.heroScale * 0.5;

            // Efecto de brillo
            this.ctx.shadowColor = '#FFCC00';
            this.ctx.shadowBlur = 20 + Math.sin(Date.now() / 200) * 10;

            this.ctx.drawImage(
                this.heroImage,
                this.heroX - width / 2,
                this.heroY - height / 2,
                width,
                height
            );

            this.ctx.shadowBlur = 0;
        }

        // Texto informativo
        this.ctx.fillStyle = 'white';
        this.ctx.font = '16px Bangers';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Toca para mover a Super Josué', this.canvas.width / 2, 30);

        this.animationFrame = requestAnimationFrame(() => this.animate());
    }

    capturePhoto() {
        if (!this.canvas) return;

        // Crear enlace de descarga
        const link = document.createElement('a');
        link.download = 'super-josue-ar.png';
        link.href = this.canvas.toDataURL('image/png');
        link.click();

        // Efecto visual
        this.canvas.style.filter = 'brightness(2)';
        setTimeout(() => {
            this.canvas.style.filter = '';
        }, 200);

        if (window.soundManager) {
            soundManager.play('victory');
        }

        if (window.companion) {
            companion.trigger('goal');
        }
    }

    stop() {
        this.isActive = false;

        // Detener video
        if (this.video && this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(track => track.stop());
        }

        // Cancelar animación
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }

        // Limpiar contenedor
        if (this.container) {
            this.container.classList.remove('active');
            const arView = this.container.querySelector('.ar-view');
            if (arView && this.canvas) {
                arView.removeChild(this.canvas);
            }
        }

        this.video = null;
        this.canvas = null;
        this.ctx = null;
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'ar-error';
        errorDiv.innerHTML = `
            <p>${message}</p>
            <button onclick="this.parentElement.remove()">Cerrar</button>
        `;
        this.container.appendChild(errorDiv);
    }
}

// Instancia global
let arMode;
document.addEventListener('DOMContentLoaded', () => {
    arMode = new ARMode();

    // Botón para activar AR
    const arBtn = document.getElementById('start-ar');
    if (arBtn) {
        arBtn.addEventListener('click', () => {
            arMode.start();
        });
    }
});
