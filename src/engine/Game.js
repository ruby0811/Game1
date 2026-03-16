import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { Explosion } from '../entities/VFX.js';
import { Item } from '../entities/Item.js';

export class Game {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.width = canvas.width;
        this.height = canvas.height;
        
        this.player = new Player(this, this.width / 2 - 25, this.height - 150);
        this.entities = [];
        this.bullets = [];
        this.enemies = [];
        this.items = [];
        this.vfx = [];
        
        this.bgOffset = 0;
        this.bgSpeed = 100;

        this.keys = new Set();
        this.score = 0;
        this.hp = 100;
        this.isGameOver = false;
        this.isRunning = false;

        this.spawnTimer = 0;
        this.spawnInterval = 1.0;

        this._setupHUD();
        this._setupControls();
    }

    _setupHUD() {
        this.scoreElem = document.getElementById('score-value');
        this.hpFill = document.getElementById('hp-bar-fill');
        this.finalScoreElem = document.getElementById('final-score');
        this.gameOverScreen = document.getElementById('game-over');
        this.overlay = document.getElementById('overlay-container');
    }

    updateHUD() {
        if (this.scoreElem) this.scoreElem.innerText = this.score.toLocaleString().padStart(6, '0');
        if (this.hpFill) this.hpFill.style.width = `${this.hp}%`;
    }

    _setupControls() {
        window.addEventListener('keydown', e => {
            this.keys.add(e.code);
        });
        window.addEventListener('keyup', e => {
            this.keys.delete(e.code);
        });
    }

    start() {
        this.isRunning = true;
    }

    update(dt) {
        if (!this.isRunning || this.isGameOver) return;

        // Update player
        this.player.update(dt);

        // Update bullets
        this.bullets.forEach(bullet => bullet.update(dt));
        this.bullets = this.bullets.filter(bullet => !bullet.markedForDeletion);

        // Update enemies
        this.enemies.forEach(enemy => enemy.update(dt));
        this.enemies = this.enemies.filter(enemy => !enemy.markedForDeletion);

        // Update items
        this.items.forEach(item => item.update(dt));
        this.items = this.items.filter(item => !item.markedForDeletion);

        // Spawn logic
        this.spawnTimer += dt;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnEnemy();
            this.spawnTimer = 0;
            // Gradually increase difficulty
            this.spawnInterval = Math.max(0.3, this.spawnInterval * 0.99);
        }

        // Update vfx
        this.vfx.forEach(v => v.update(dt));
        this.vfx = this.vfx.filter(v => !v.markedForDeletion);

        // Update background offset
        this.bgOffset = (this.bgOffset + this.bgSpeed * dt) % 200;

        // Collision logic
        this._checkCollisions();
    }

    addVFX(effect) {
        this.vfx.push(effect);
    }

    spawnEnemy() {
        const x = Math.random() * (this.width - 50);
        const type = Math.random() > 0.7 ? 'scout' : 'basic';
        this.enemies.push(new Enemy(this, x, -50, type));
    }

    _checkCollisions() {
        // Bullet vs Enemy
        this.bullets.forEach(bullet => {
            this.enemies.forEach(enemy => {
                if (bullet.collidesWith(enemy)) {
                    bullet.markedForDeletion = true;
                    enemy.hit(1);
                    new Explosion(this, bullet.pos.x, bullet.pos.y, '#fff', 5);
                }
            });
        });

        // Player vs Enemy
        this.enemies.forEach(enemy => {
            if (this.player.collidesWith(enemy)) {
                enemy.markedForDeletion = true;
                this.hp -= 10;
                new Explosion(this, enemy.pos.x + enemy.width / 2, enemy.pos.y + enemy.height / 2, '#ff2d55', 20);
                this.updateHUD();
                if (this.hp <= 0) this.gameOver();
            }
        });

        // Player vs Item
        this.items.forEach(item => {
            if (this.player.collidesWith(item)) {
                item.markedForDeletion = true;
                if (item.type === 'power') {
                    this.player.shootInterval = Math.max(0.05, this.player.shootInterval * 0.8);
                } else {
                    this.hp = Math.min(100, this.hp + 20);
                }
                this.updateHUD();
                new Explosion(this, item.pos.x, item.pos.y, item.color, 15);
            }
        });
    }

    spawnItem(x, y) {
        const type = Math.random() > 0.5 ? 'power' : 'health';
        this.items.push(new Item(this, x, y, type));
    }

    gameOver() {
        this.isGameOver = true;
        this.isRunning = false;
        if (this.finalScoreElem) this.finalScoreElem.innerText = this.score;
        if (this.gameOverScreen) this.gameOverScreen.classList.add('active');
        if (this.overlay) this.overlay.classList.add('active');
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Background VFX (grid or stars)
        this._drawBackground();

        if (this.isRunning) {
            this.vfx.forEach(v => v.draw(this.ctx));
            this.items.forEach(item => item.draw(this.ctx));
            this.bullets.forEach(bullet => bullet.draw(this.ctx));
            this.enemies.forEach(enemy => enemy.draw(this.ctx));
            this.player.draw(this.ctx);
        }
    }

    _drawBackground() {
        this.ctx.strokeStyle = 'rgba(0, 242, 255, 0.08)';
        this.ctx.lineWidth = 1;
        const spacing = 100;
        
        this.ctx.save();
        this.ctx.translate(0, this.bgOffset);

        for (let x = 0; x < this.width; x += spacing) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, -this.bgOffset);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }
        for (let y = -spacing; y < this.height; y += spacing) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }

        // Draw some stars
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        for(let i=0; i<50; i++) {
            const seed = i * 137; // pseudo random
            const sx = (seed % this.width);
            const sy = (seed * 7 % (this.height * 2)) - this.height;
            this.ctx.beginPath();
            this.ctx.arc(sx, sy, 1, 0, Math.PI * 2);
            this.ctx.fill();
        }

        this.ctx.restore();
    }

    addBullet(bullet) {
        this.bullets.push(bullet);
    }
}
