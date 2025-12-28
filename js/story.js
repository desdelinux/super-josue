/* ========================================
   MODO HISTORIA - Super Josué
   Aventura Interactiva
   ======================================== */

class StoryMode {
    constructor() {
        this.currentScene = 0;
        this.stats = {
            energia: 100,
            poder: 50,
            estrellas: 0
        };
        this.choices = [];
        this.container = document.getElementById('story-container');
        this.scenes = this.getScenes();

        this.init();
    }

    init() {
        if (!this.container) return;
        this.renderScene();
    }

    getScenes() {
        return [
            // Escena 0: Introducción
            {
                id: 'intro',
                background: 'city-day',
                character: 'super-josue',
                title: '¡Una Nueva Misión!',
                text: 'Es un día tranquilo en Venezuela cuando de repente... ¡la alarma de héroes suena! Los villanos están atacando el Estadio Nacional.',
                choices: [
                    { text: '¡Volar hacia el estadio!', next: 1, effect: { energia: -10, poder: +5 } },
                    { text: 'Usar super velocidad', next: 2, effect: { energia: -5 } }
                ]
            },
            // Escena 1: Volando
            {
                id: 'flying',
                background: 'sky',
                character: 'super-josue-flying',
                title: 'Volando Alto',
                text: '¡Super Josué despega hacia el cielo! Desde arriba puede ver que El Portero Sombra está causando problemas.',
                choices: [
                    { text: 'Aterrizar directamente', next: 3 },
                    { text: 'Observar primero', next: 4, effect: { poder: +10 } }
                ]
            },
            // Escena 2: Super Velocidad
            {
                id: 'speed',
                background: 'blur-city',
                character: 'super-josue-speed',
                title: '¡A Máxima Velocidad!',
                text: '¡WHOOOOSH! Super Josué corre tan rápido que todo se ve borroso. En segundos llega al estadio.',
                choices: [
                    { text: '¡Entrar al estadio!', next: 3 },
                    { text: 'Buscar a los villanos', next: 4 }
                ]
            },
            // Escena 3: Encuentro con villano
            {
                id: 'encounter',
                background: 'stadium',
                character: 'villain-shadow',
                title: '¡El Portero Sombra!',
                text: '"¡Ja ja ja! ¡Super Josué! Llegaste tarde. Este estadio ahora es MÍO. ¿Crees que puedes vencerme?"',
                choices: [
                    { text: '¡Tiro de Fuego!', next: 5, effect: { energia: -20, poder: +15 } },
                    { text: '¡Transformación!', next: 6, effect: { energia: -30, poder: +30 } }
                ]
            },
            // Escena 4: Observar
            {
                id: 'observe',
                background: 'stadium-above',
                character: 'super-josue',
                title: 'Planificando',
                text: 'Super Josué observa cuidadosamente. ¡El Portero Sombra tiene un punto débil! Sus sombras no funcionan bajo la luz directa.',
                effect: { estrellas: +1 },
                choices: [
                    { text: 'Usar el sol como ventaja', next: 7, effect: { poder: +20 } },
                    { text: 'Atacar directamente', next: 3 }
                ]
            },
            // Escena 5: Tiro de Fuego
            {
                id: 'fire-shot',
                background: 'stadium-fire',
                character: 'super-josue-fire',
                title: '¡TIRO DE FUEGO!',
                text: '¡El balón se enciende en llamas! ¡GOOOOOL! El disparo es tan potente que el Portero Sombra retrocede asustado.',
                effect: { estrellas: +1 },
                choices: [
                    { text: '¡Seguir atacando!', next: 8 },
                    { text: 'Esperar su movimiento', next: 9 }
                ]
            },
            // Escena 6: Transformación
            {
                id: 'transform',
                background: 'energy-burst',
                character: 'super-josue-transform',
                title: '¡TRANSFORMACIÓN!',
                text: '¡AAAAAAAHHH! Super Josué libera todo su poder. Su aura brilla con los colores de Venezuela: ¡Amarillo, Azul y Rojo!',
                effect: { estrellas: +2, poder: +50 },
                choices: [
                    { text: '¡ATAQUE FINAL!', next: 10 }
                ]
            },
            // Escena 7: Usar el sol
            {
                id: 'sun-strategy',
                background: 'stadium-sunny',
                character: 'super-josue',
                title: '¡Estrategia Brillante!',
                text: 'Super Josué posiciona el sol detrás de él. ¡Las sombras del villano desaparecen! "¡No! ¡Mi poder!" grita El Portero Sombra.',
                effect: { estrellas: +2 },
                choices: [
                    { text: '¡Ahora, Tiro de Fuego!', next: 10 }
                ]
            },
            // Escena 8: Seguir atacando
            {
                id: 'keep-attacking',
                background: 'stadium-battle',
                character: 'super-josue-fire',
                title: '¡Sin Descanso!',
                text: 'Super Josué no le da tiempo a recuperarse. ¡Disparo tras disparo! ¡El villano no puede defenderse!',
                effect: { energia: -15 },
                choices: [
                    { text: '¡Golpe Final!', next: 10 }
                ]
            },
            // Escena 9: Esperar
            {
                id: 'wait',
                background: 'stadium',
                character: 'villain-shadow-attack',
                title: '¡Contraataque!',
                text: 'El Portero Sombra aprovecha y lanza un ataque de sombras. Super Josué lo esquiva justo a tiempo.',
                effect: { energia: -10 },
                choices: [
                    { text: '¡Contraatacar!', next: 8 },
                    { text: '¡Transformación!', next: 6 }
                ]
            },
            // Escena 10: Victoria
            {
                id: 'victory',
                background: 'stadium-victory',
                character: 'super-josue-victory',
                title: '¡VICTORIA!',
                text: '¡El Portero Sombra ha sido derrotado! "¡Noooo!" grita mientras desaparece. ¡El estadio está a salvo gracias a Super Josué!',
                effect: { estrellas: +5 },
                isEnding: true,
                choices: [
                    { text: '¡Jugar de nuevo!', next: 0, reset: true },
                    { text: 'Ver mis estrellas', action: 'showStats' }
                ]
            }
        ];
    }

    renderScene() {
        const scene = this.scenes[this.currentScene];
        if (!scene) return;

        // Aplicar efectos de la escena
        if (scene.effect) {
            this.applyEffect(scene.effect);
        }

        // Generar HTML
        const html = `
            <div class="story-scene ${scene.background}" data-scene="${scene.id}">
                <div class="story-stats">
                    <div class="stat-item">
                        <span class="stat-icon energy-icon"></span>
                        <div class="stat-bar">
                            <div class="stat-fill energy-fill" style="width: ${this.stats.energia}%"></div>
                        </div>
                        <span class="stat-value">${this.stats.energia}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-icon power-icon"></span>
                        <div class="stat-bar">
                            <div class="stat-fill power-fill" style="width: ${Math.min(this.stats.poder, 100)}%"></div>
                        </div>
                        <span class="stat-value">${this.stats.poder}</span>
                    </div>
                    <div class="stat-item stars">
                        <span class="star-icon">⭐</span>
                        <span class="stat-value">${this.stats.estrellas}</span>
                    </div>
                </div>

                <div class="story-character ${scene.character}">
                    <img src="assets/images/hero/${this.getCharacterImage(scene.character)}" alt="${scene.character}">
                </div>

                <div class="story-dialog">
                    <h3 class="story-title">${scene.title}</h3>
                    <p class="story-text">${scene.text}</p>

                    <div class="story-choices">
                        ${scene.choices.map((choice, index) => `
                            <button class="story-choice" data-choice="${index}" ${this.canAffordChoice(choice) ? '' : 'disabled'}>
                                ${choice.text}
                                ${choice.effect ? this.renderEffectPreview(choice.effect) : ''}
                            </button>
                        `).join('')}
                    </div>
                </div>

                ${scene.isEnding ? '<div class="story-confetti"></div>' : ''}
            </div>
        `;

        this.container.innerHTML = html;
        this.attachEventListeners();

        // Sonido de escena
        if (window.soundManager) {
            soundManager.play(scene.isEnding ? 'victory' : 'dialog');
        }

        // Animación de entrada
        this.container.querySelector('.story-scene').classList.add('fade-in');
    }

    getCharacterImage(character) {
        const images = {
            'super-josue': 'super-josue-main.png',
            'super-josue-flying': 'super-josue-main.png',
            'super-josue-speed': 'super-josue-main.png',
            'super-josue-fire': 'super-josue-transform.png',
            'super-josue-transform': 'super-josue-transform.png',
            'super-josue-victory': 'super-josue-main.png',
            'villain-shadow': 'villain-shadow.png',
            'villain-shadow-attack': 'villain-shadow.png',
            'villain-mecha': 'villain-mecha.png',
            'villain-lord': 'villain-lord.png'
        };
        return images[character] || 'super-josue-main.png';
    }

    renderEffectPreview(effect) {
        let preview = '<span class="effect-preview">';
        if (effect.energia) preview += `<span class="${effect.energia > 0 ? 'positive' : 'negative'}">⚡${effect.energia > 0 ? '+' : ''}${effect.energia}</span>`;
        if (effect.poder) preview += `<span class="${effect.poder > 0 ? 'positive' : 'negative'}">💪${effect.poder > 0 ? '+' : ''}${effect.poder}</span>`;
        if (effect.estrellas) preview += `<span class="positive">⭐+${effect.estrellas}</span>`;
        preview += '</span>';
        return preview;
    }

    canAffordChoice(choice) {
        if (!choice.effect) return true;
        if (choice.effect.energia && this.stats.energia + choice.effect.energia < 0) return false;
        return true;
    }

    applyEffect(effect) {
        if (effect.energia) this.stats.energia = Math.max(0, Math.min(100, this.stats.energia + effect.energia));
        if (effect.poder) this.stats.poder = Math.max(0, this.stats.poder + effect.poder);
        if (effect.estrellas) this.stats.estrellas += effect.estrellas;
    }

    attachEventListeners() {
        const choices = this.container.querySelectorAll('.story-choice');
        choices.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.choice);
                this.makeChoice(index);
            });
        });
    }

    makeChoice(index) {
        const scene = this.scenes[this.currentScene];
        const choice = scene.choices[index];

        if (!choice) return;

        // Sonido de selección
        if (window.soundManager) {
            soundManager.play('select');
        }

        // Guardar elección
        this.choices.push({
            scene: this.currentScene,
            choice: index
        });

        // Aplicar efecto de la elección
        if (choice.effect) {
            this.applyEffect(choice.effect);
        }

        // Acción especial
        if (choice.action === 'showStats') {
            this.showFinalStats();
            return;
        }

        // Reset si es necesario
        if (choice.reset) {
            this.resetGame();
        }

        // Siguiente escena
        this.currentScene = choice.next;

        // Animación de transición
        this.container.querySelector('.story-scene').classList.add('fade-out');
        setTimeout(() => {
            this.renderScene();
        }, 300);
    }

    resetGame() {
        this.stats = {
            energia: 100,
            poder: 50,
            estrellas: 0
        };
        this.choices = [];
    }

    showFinalStats() {
        const html = `
            <div class="story-scene victory-screen">
                <div class="final-stats">
                    <h2>¡Misión Completada!</h2>
                    <div class="stats-summary">
                        <div class="stat-final">
                            <span class="stat-icon">⭐</span>
                            <span class="stat-number">${this.stats.estrellas}</span>
                            <span class="stat-label">Estrellas</span>
                        </div>
                        <div class="stat-final">
                            <span class="stat-icon">💪</span>
                            <span class="stat-number">${this.stats.poder}</span>
                            <span class="stat-label">Poder Final</span>
                        </div>
                        <div class="stat-final">
                            <span class="stat-icon">🎯</span>
                            <span class="stat-number">${this.choices.length}</span>
                            <span class="stat-label">Decisiones</span>
                        </div>
                    </div>
                    <div class="rank">
                        ${this.getRank()}
                    </div>
                    <button class="btn-primary" onclick="storyMode.resetGame(); storyMode.currentScene = 0; storyMode.renderScene();">
                        <span>¡Jugar de Nuevo!</span>
                    </button>
                </div>
            </div>
        `;
        this.container.innerHTML = html;
    }

    getRank() {
        const stars = this.stats.estrellas;
        if (stars >= 10) return '<span class="rank-s">🏆 RANGO S - ¡SUPERHÉROE LEGENDARIO!</span>';
        if (stars >= 7) return '<span class="rank-a">🥇 RANGO A - ¡Héroe Experto!</span>';
        if (stars >= 4) return '<span class="rank-b">🥈 RANGO B - ¡Buen Trabajo!</span>';
        return '<span class="rank-c">🥉 RANGO C - ¡Sigue Entrenando!</span>';
    }
}

// Inicializar cuando el DOM esté listo
let storyMode;
document.addEventListener('DOMContentLoaded', () => {
    storyMode = new StoryMode();
});
