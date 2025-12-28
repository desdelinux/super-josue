/* ========================================
   SUPER JOSUÉ - Mini-Juego de Penales
   ======================================== */

class PenaltyGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.overlay = document.getElementById('gameOverlay');
        this.startBtn = document.getElementById('startGame');

        // Estado del juego
        this.gameState = 'idle'; // idle, playing, shooting, goal, saved, gameover, victory
        this.level = 1;
        this.goals = 0;
        this.lives = 3;
        this.shotsInLevel = 0;
        this.goalsNeeded = 3; // Goles necesarios por nivel

        // Posiciones
        this.ball = { x: 400, y: 420, radius: 15, velocityX: 0, velocityY: 0 };
        this.goalkeeper = { x: 400, y: 120, width: 80, height: 100, targetX: 400 };
        this.goal = { x: 200, y: 50, width: 400, height: 150 };
        this.targetPosition = null;

        // Villanos
        this.villains = [
            { name: 'El Portero Sombra', difficulty: 0.3, color: '#8B00FF', image: null },
            { name: 'Mecha-Keeper 3000', difficulty: 0.5, color: '#FF6600', image: null },
            { name: 'Lord Derrota', difficulty: 0.7, color: '#CC0000', image: null }
        ];

        // Imágenes
        this.images = {};
        this.imagesLoaded = false;

        // Efectos
        this.particles = [];
        this.fireTrail = [];

        this.init();
    }

    init() {
        this.loadImages();
        this.setupEventListeners();
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    loadImages() {
        const imageSources = {
            hero: 'assets/images/hero/super-josue-main.png',
            villain1: 'assets/images/hero/villain-shadow.png',
            villain2: 'assets/images/hero/villain-mecha.png',
            villain3: 'assets/images/hero/villain-lord.png',
            ball: null // Usaremos dibujo para el balón
        };

        let loaded = 0;
        const total = Object.keys(imageSources).filter(k => imageSources[k]).length;

        for (const [key, src] of Object.entries(imageSources)) {
            if (src) {
                const img = new Image();
                img.onload = () => {
                    loaded++;
                    if (loaded === total) {
                        this.imagesLoaded = true;
                        this.villains[0].image = this.images.villain1;
                        this.villains[1].image = this.images.villain2;
                        this.villains[2].image = this.images.villain3;
                    }
                };
                img.onerror = () => {
                    loaded++;
                    console.warn(`Failed to load image: ${src}`);
                };
                img.src = src;
                this.images[key] = img;
            }
        }
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();
        const aspectRatio = 800 / 500;

        let width = rect.width - 6; // Account for border
        let height = width / aspectRatio;

        if (height > 500) {
            height = 500;
            width = height * aspectRatio;
        }

        this.canvas.style.width = width + 'px';
        this.canvas.style.height = height + 'px';

        this.scale = width / 800;
    }

    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.startGame());

        this.canvas.addEventListener('click', (e) => {
            if (this.gameState !== 'playing') return;

            const rect = this.canvas.getBoundingClientRect();
            const x = (e.clientX - rect.left) / this.scale;
            const y = (e.clientY - rect.top) / this.scale;

            // Solo permitir tiros hacia el arco
            if (y < 200) {
                this.shootBall(x, y);
            }
        });

        this.canvas.addEventListener('mousemove', (e) => {
            if (this.gameState !== 'playing') return;

            const rect = this.canvas.getBoundingClientRect();
            const x = (e.clientX - rect.left) / this.scale;
            const y = (e.clientY - rect.top) / this.scale;

            this.targetPosition = { x, y };
        });
    }

    startGame() {
        this.level = 1;
        this.goals = 0;
        this.lives = 3;
        this.shotsInLevel = 0;
        this.gameState = 'playing';
        this.overlay.classList.add('hidden');
        this.updateUI();
        this.updateVillainIndicators();
        this.resetBall();
        this.gameLoop();
    }

    resetBall() {
        this.ball = { x: 400, y: 420, radius: 15, velocityX: 0, velocityY: 0 };
        this.fireTrail = [];
    }

    shootBall(targetX, targetY) {
        if (this.gameState !== 'playing') return;

        this.gameState = 'shooting';

        // Calcular velocidad hacia el objetivo
        const dx = targetX - this.ball.x;
        const dy = targetY - this.ball.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const speed = 15;

        this.ball.velocityX = (dx / distance) * speed;
        this.ball.velocityY = (dy / distance) * speed;

        // El portero intenta adivinar
        this.goalkeeperDive(targetX);

        // Crear partículas de fuego
        this.createFireEffect();
    }

    goalkeeperDive(targetX) {
        const villain = this.villains[this.level - 1];
        const difficulty = villain.difficulty;

        // El portero tiene cierta probabilidad de adivinar correctamente
        if (Math.random() < difficulty) {
            // Adivina correctamente
            this.goalkeeper.targetX = targetX;
        } else {
            // Se equivoca - va al lado contrario o al centro
            const wrongPositions = [250, 400, 550].filter(p => Math.abs(p - targetX) > 100);
            this.goalkeeper.targetX = wrongPositions[Math.floor(Math.random() * wrongPositions.length)] || 400;
        }
    }

    createFireEffect() {
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: this.ball.x,
                y: this.ball.y,
                velocityX: (Math.random() - 0.5) * 5,
                velocityY: (Math.random() - 0.5) * 5,
                life: 30,
                color: Math.random() > 0.5 ? '#FFCC00' : '#CF142B',
                size: Math.random() * 10 + 5
            });
        }
    }

    update() {
        if (this.gameState === 'shooting') {
            // Mover balón
            this.ball.x += this.ball.velocityX;
            this.ball.y += this.ball.velocityY;

            // Efecto de fuego trail
            this.fireTrail.push({
                x: this.ball.x,
                y: this.ball.y,
                life: 15,
                size: this.ball.radius
            });

            // Mover portero hacia su objetivo
            const goalkeeperSpeed = 8;
            if (Math.abs(this.goalkeeper.x - this.goalkeeper.targetX) > goalkeeperSpeed) {
                this.goalkeeper.x += this.goalkeeper.targetX > this.goalkeeper.x ? goalkeeperSpeed : -goalkeeperSpeed;
            }

            // Verificar si el balón llegó al arco
            if (this.ball.y <= this.goal.y + this.goal.height) {
                this.checkGoal();
            }

            // Verificar si el balón salió del campo
            if (this.ball.y < 0 || this.ball.x < 0 || this.ball.x > 800) {
                this.handleMiss();
            }
        }

        // Actualizar partículas
        this.particles = this.particles.filter(p => {
            p.x += p.velocityX;
            p.y += p.velocityY;
            p.life--;
            p.size *= 0.95;
            return p.life > 0;
        });

        // Actualizar fire trail
        this.fireTrail = this.fireTrail.filter(f => {
            f.life--;
            f.size *= 0.9;
            return f.life > 0;
        });
    }

    checkGoal() {
        const ballLeft = this.ball.x - this.ball.radius;
        const ballRight = this.ball.x + this.ball.radius;
        const goalLeft = this.goal.x;
        const goalRight = this.goal.x + this.goal.width;

        // Verificar si está dentro del arco
        if (ballLeft >= goalLeft && ballRight <= goalRight) {
            // Verificar si el portero atajó
            const goalkeeperLeft = this.goalkeeper.x - this.goalkeeper.width / 2;
            const goalkeeperRight = this.goalkeeper.x + this.goalkeeper.width / 2;

            if (this.ball.x >= goalkeeperLeft && this.ball.x <= goalkeeperRight) {
                this.handleSave();
            } else {
                this.handleGoal();
            }
        } else {
            this.handleMiss();
        }
    }

    handleGoal() {
        this.gameState = 'goal';
        this.goals++;
        this.shotsInLevel++;
        this.updateUI();

        // Explosión de celebración
        for (let i = 0; i < 50; i++) {
            this.particles.push({
                x: this.ball.x,
                y: this.ball.y,
                velocityX: (Math.random() - 0.5) * 15,
                velocityY: (Math.random() - 0.5) * 15,
                life: 60,
                color: ['#FFCC00', '#CF142B', '#00247D'][Math.floor(Math.random() * 3)],
                size: Math.random() * 15 + 5
            });
        }

        // Verificar si pasó de nivel
        setTimeout(() => {
            if (this.shotsInLevel >= this.goalsNeeded) {
                if (this.level < 3) {
                    this.levelUp();
                } else {
                    this.victory();
                }
            } else {
                this.gameState = 'playing';
                this.resetBall();
                this.goalkeeper.x = 400;
            }
        }, 1500);
    }

    handleSave() {
        this.gameState = 'saved';
        this.lives--;
        this.updateUI();

        // Partículas de fallo
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: this.ball.x,
                y: this.ball.y,
                velocityX: (Math.random() - 0.5) * 10,
                velocityY: (Math.random() - 0.5) * 10,
                life: 30,
                color: '#666',
                size: Math.random() * 8 + 3
            });
        }

        setTimeout(() => {
            if (this.lives <= 0) {
                this.gameOver();
            } else {
                this.gameState = 'playing';
                this.resetBall();
                this.goalkeeper.x = 400;
            }
        }, 1500);
    }

    handleMiss() {
        this.gameState = 'saved';
        this.lives--;
        this.updateUI();

        setTimeout(() => {
            if (this.lives <= 0) {
                this.gameOver();
            } else {
                this.gameState = 'playing';
                this.resetBall();
                this.goalkeeper.x = 400;
            }
        }, 1000);
    }

    levelUp() {
        this.level++;
        this.shotsInLevel = 0;
        this.lives = Math.min(this.lives + 1, 3); // Recuperar una vida
        this.updateUI();
        this.updateVillainIndicators();

        this.showMessage(`¡NIVEL ${this.level}!`, `Enfréntate a ${this.villains[this.level - 1].name}`);

        setTimeout(() => {
            this.gameState = 'playing';
            this.resetBall();
            this.goalkeeper.x = 400;
        }, 2000);
    }

    victory() {
        this.gameState = 'victory';
        document.getElementById('overlayTitle').textContent = '¡¡¡VICTORIA!!!';
        document.getElementById('overlayText').innerHTML = `
            ¡Super Josué derrotó a todos los villanos!<br>
            Goles totales: ${this.goals}<br>
            ¡Eres el héroe del fútbol!
        `;
        this.startBtn.querySelector('span').textContent = 'JUGAR DE NUEVO';
        this.overlay.classList.remove('hidden');

        // Fuegos artificiales
        this.celebrationInterval = setInterval(() => {
            for (let i = 0; i < 10; i++) {
                this.particles.push({
                    x: Math.random() * 800,
                    y: 500,
                    velocityX: (Math.random() - 0.5) * 5,
                    velocityY: -Math.random() * 15 - 5,
                    life: 80,
                    color: ['#FFCC00', '#CF142B', '#00247D'][Math.floor(Math.random() * 3)],
                    size: Math.random() * 10 + 5
                });
            }
        }, 200);

        setTimeout(() => {
            clearInterval(this.celebrationInterval);
        }, 5000);
    }

    gameOver() {
        this.gameState = 'gameover';
        document.getElementById('overlayTitle').textContent = 'GAME OVER';
        document.getElementById('overlayText').innerHTML = `
            ${this.villains[this.level - 1].name} te derrotó...<br>
            Goles totales: ${this.goals}<br>
            ¡Inténtalo de nuevo!
        `;
        this.startBtn.querySelector('span').textContent = 'REINTENTAR';
        this.overlay.classList.remove('hidden');
    }

    showMessage(title, subtitle) {
        document.getElementById('overlayTitle').textContent = title;
        document.getElementById('overlayText').textContent = subtitle;
        this.overlay.classList.remove('hidden');

        setTimeout(() => {
            this.overlay.classList.add('hidden');
        }, 2000);
    }

    updateUI() {
        document.getElementById('nivel').textContent = this.level;
        document.getElementById('goles').textContent = this.goals;
        document.getElementById('vidas').textContent = this.lives;
    }

    updateVillainIndicators() {
        const villainMinis = document.querySelectorAll('.villain-mini');
        villainMinis.forEach((mini, index) => {
            mini.classList.remove('active', 'defeated');
            if (index < this.level - 1) {
                mini.classList.add('defeated');
            } else if (index === this.level - 1) {
                mini.classList.add('active');
            }
        });
    }

    draw() {
        // Limpiar canvas
        this.ctx.clearRect(0, 0, 800, 500);

        // Dibujar campo
        this.drawField();

        // Dibujar arco
        this.drawGoal();

        // Dibujar portero/villano
        this.drawGoalkeeper();

        // Dibujar efectos de fuego
        this.drawFireTrail();

        // Dibujar balón
        this.drawBall();

        // Dibujar partículas
        this.drawParticles();

        // Dibujar línea de apuntado
        if (this.gameState === 'playing' && this.targetPosition) {
            this.drawAimLine();
        }

        // Dibujar mensajes
        this.drawMessages();
    }

    drawField() {
        // Césped
        const gradient = this.ctx.createLinearGradient(0, 0, 0, 500);
        gradient.addColorStop(0, '#1a5f1a');
        gradient.addColorStop(1, '#0d3d0d');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, 800, 500);

        // Líneas del campo
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;

        // Área grande
        this.ctx.strokeRect(150, 0, 500, 250);

        // Área pequeña
        this.ctx.strokeRect(250, 0, 300, 120);

        // Punto de penal
        this.ctx.beginPath();
        this.ctx.arc(400, 350, 5, 0, Math.PI * 2);
        this.ctx.fillStyle = 'white';
        this.ctx.fill();
    }

    drawGoal() {
        // Postes
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fillRect(this.goal.x - 10, this.goal.y, 10, this.goal.height);
        this.ctx.fillRect(this.goal.x + this.goal.width, this.goal.y, 10, this.goal.height);

        // Travesaño
        this.ctx.fillRect(this.goal.x - 10, this.goal.y, this.goal.width + 20, 10);

        // Red (efecto)
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 1;
        for (let x = this.goal.x; x < this.goal.x + this.goal.width; x += 20) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.goal.y);
            this.ctx.lineTo(x, this.goal.y + this.goal.height);
            this.ctx.stroke();
        }
        for (let y = this.goal.y; y < this.goal.y + this.goal.height; y += 20) {
            this.ctx.beginPath();
            this.ctx.moveTo(this.goal.x, y);
            this.ctx.lineTo(this.goal.x + this.goal.width, y);
            this.ctx.stroke();
        }
    }

    drawGoalkeeper() {
        const villain = this.villains[this.level - 1];
        const gk = this.goalkeeper;

        if (villain.image && villain.image.complete) {
            // Dibujar imagen del villano
            const imgWidth = 100;
            const imgHeight = 100;
            this.ctx.drawImage(
                villain.image,
                gk.x - imgWidth / 2,
                gk.y - imgHeight / 2,
                imgWidth,
                imgHeight
            );
        } else {
            // Fallback: dibujar forma simple
            this.ctx.fillStyle = villain.color;
            this.ctx.beginPath();
            this.ctx.ellipse(gk.x, gk.y, gk.width / 2, gk.height / 2, 0, 0, Math.PI * 2);
            this.ctx.fill();

            // Ojos
            this.ctx.fillStyle = '#FFF';
            this.ctx.beginPath();
            this.ctx.arc(gk.x - 15, gk.y - 10, 8, 0, Math.PI * 2);
            this.ctx.arc(gk.x + 15, gk.y - 10, 8, 0, Math.PI * 2);
            this.ctx.fill();

            // Pupilas
            this.ctx.fillStyle = '#000';
            this.ctx.beginPath();
            this.ctx.arc(gk.x - 15, gk.y - 10, 4, 0, Math.PI * 2);
            this.ctx.arc(gk.x + 15, gk.y - 10, 4, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Nombre del villano
        this.ctx.fillStyle = villain.color;
        this.ctx.font = 'bold 14px Bangers, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(villain.name, gk.x, gk.y + 70);
    }

    drawBall() {
        const b = this.ball;

        // Efecto de brillo
        if (this.gameState === 'shooting') {
            const gradient = this.ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius * 2);
            gradient.addColorStop(0, 'rgba(255, 204, 0, 0.8)');
            gradient.addColorStop(0.5, 'rgba(207, 20, 43, 0.5)');
            gradient.addColorStop(1, 'transparent');
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(b.x, b.y, b.radius * 2, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Balón
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.beginPath();
        this.ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        this.ctx.fill();

        // Pentágonos del balón
        this.ctx.fillStyle = '#000';
        this.ctx.beginPath();
        this.ctx.arc(b.x, b.y, b.radius * 0.4, 0, Math.PI * 2);
        this.ctx.fill();

        // Detalles
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            const angle = (i * 72 - 90) * Math.PI / 180;
            this.ctx.beginPath();
            this.ctx.moveTo(b.x, b.y);
            this.ctx.lineTo(
                b.x + Math.cos(angle) * b.radius,
                b.y + Math.sin(angle) * b.radius
            );
            this.ctx.stroke();
        }
    }

    drawFireTrail() {
        this.fireTrail.forEach(f => {
            const alpha = f.life / 15;
            const gradient = this.ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.size);
            gradient.addColorStop(0, `rgba(255, 204, 0, ${alpha})`);
            gradient.addColorStop(0.5, `rgba(207, 20, 43, ${alpha * 0.5})`);
            gradient.addColorStop(1, 'transparent');

            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }

    drawParticles() {
        this.particles.forEach(p => {
            const alpha = p.life / 60;
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = alpha;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.globalAlpha = 1;
    }

    drawAimLine() {
        if (!this.targetPosition || this.targetPosition.y > 200) return;

        this.ctx.strokeStyle = 'rgba(255, 204, 0, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([10, 10]);
        this.ctx.beginPath();
        this.ctx.moveTo(this.ball.x, this.ball.y);
        this.ctx.lineTo(this.targetPosition.x, this.targetPosition.y);
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        // Círculo de objetivo
        this.ctx.strokeStyle = 'rgba(255, 204, 0, 0.8)';
        this.ctx.beginPath();
        this.ctx.arc(this.targetPosition.x, this.targetPosition.y, 15, 0, Math.PI * 2);
        this.ctx.stroke();
    }

    drawMessages() {
        if (this.gameState === 'goal') {
            this.ctx.fillStyle = '#FFCC00';
            this.ctx.font = 'bold 60px Bangers, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 4;
            this.ctx.strokeText('¡¡GOOOL!!', 400, 300);
            this.ctx.fillText('¡¡GOOOL!!', 400, 300);
        } else if (this.gameState === 'saved') {
            this.ctx.fillStyle = '#CF142B';
            this.ctx.font = 'bold 50px Bangers, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 4;
            this.ctx.strokeText('¡ATAJADO!', 400, 300);
            this.ctx.fillText('¡ATAJADO!', 400, 300);
        }
    }

    gameLoop() {
        if (this.gameState === 'idle' || this.gameState === 'gameover' && !this.celebrationInterval) return;

        this.update();
        this.draw();

        requestAnimationFrame(() => this.gameLoop());
    }
}

// Inicializar juego cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    // Esperar a que las imágenes se carguen
    setTimeout(() => {
        window.penaltyGame = new PenaltyGame();
    }, 500);
});

console.log('⚽ Juego de Penales de Super Josué cargado');
