// Galactic Vanguard - Single File Game Engine
// This file contains all the game logic to avoid module loading issues on local files.

// Utility: Vector Class
class Vector {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }
    add(v) { this.x += v.x; this.y += v.y; return this; }
    sub(v) { this.x -= v.x; this.y -= v.y; return this; }
    mult(n) { this.x *= n; this.y *= n; return this; }
    div(n) { if (n !== 0) { this.x /= n; this.y /= n; } return this; }
    mag() { return Math.sqrt(this.x * this.x + this.y * this.y); }
    normalize() { const m = this.mag(); if (m !== 0) this.div(m); return this; }
    copy() { return new Vector(this.x, this.y); }
    static dist(v1, v2) { return Math.sqrt((v1.x - v2.x) ** 2 + (v1.y - v2.y) ** 2); }
}

// Base Entity Class
class Entity {
    constructor(game, x, y, width, height) {
        this.game = game;
        this.pos = new Vector(x, y);
        this.vel = new Vector(0, 0);
        this.width = width;
        this.height = height;
        this.markedForDeletion = false;
        this.color = '#fff';
    }
    update(dt) {
        this.pos.x += this.vel.x * dt;
        this.pos.y += this.vel.y * dt;
    }
    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.pos.x, this.pos.y, this.width, this.height);
    }
    getBounds() {
        return {
            left: this.pos.x,
            top: this.pos.y,
            right: this.pos.x + this.width,
            bottom: this.pos.y + this.height
        };
    }
    collidesWith(other) {
        const b1 = this.getBounds();
        const b2 = other.getBounds();
        return b1.left < b2.right && b1.right > b2.left && b1.top < b2.bottom && b1.bottom > b2.top;
    }
}

// Particle & Explosion
class Particle extends Entity {
    constructor(game, x, y, color) {
        super(game, x, y, Math.random() * 4 + 2, Math.random() * 4 + 2);
        this.color = color;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 200 + 100;
        this.vel.x = Math.cos(angle) * speed;
        this.vel.y = Math.sin(angle) * speed;
        this.life = 1.0;
        this.decay = Math.random() * 0.5 + 0.5;
    }
    update(dt) {
        super.update(dt);
        this.life -= this.decay * dt;
        if (this.life <= 0) this.markedForDeletion = true;
    }
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.pos.x, this.pos.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class FloatingText {
    constructor(game, x, y, text, color) {
        this.game = game;
        this.pos = new Vector(x, y);
        this.vel = new Vector(0, -50);
        this.text = text;
        this.color = color;
        this.life = 1.0;
        this.markedForDeletion = false;
    }
    update(dt) {
        this.pos.y += this.vel.y * dt;
        this.life -= dt;
        if (this.life <= 0) this.markedForDeletion = true;
    }
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.font = 'bold 24px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText(this.text, this.pos.x, this.pos.y);
        ctx.restore();
    }
}

class Explosion {
    constructor(game, x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            game.addVFX(new Particle(game, x, y, color));
        }
    }
}

// Bullet
class Bullet extends Entity {
    constructor(game, x, y, velX, velY) {
        super(game, x, y, 6, 20);
        this.vel.x = velX;
        this.vel.y = velY;
        this.color = '#fff';
    }
    update(dt) {
        super.update(dt);
        if (this.pos.y < -this.height || this.pos.y > this.game.height || this.pos.x < -this.width || this.pos.x > this.game.width) {
            this.markedForDeletion = true;
        }
    }
    draw(ctx) {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.roundRect(this.pos.x, this.pos.y, this.width, this.height, 3);
        ctx.fill();
        ctx.restore();
    }
}

class EnemyBullet extends Entity {
    constructor(game, x, y, velX, velY) {
        super(game, x, y, 6, 20);
        this.vel.x = velX;
        this.vel.y = velY;
        this.color = '#ff2d55';
    }
    update(dt) {
        super.update(dt);
        if (this.pos.y < -this.height || this.pos.y > this.game.height || this.pos.x < -this.width || this.pos.x > this.game.width) {
            this.markedForDeletion = true;
        }
    }
    draw(ctx) {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.roundRect(this.pos.x, this.pos.y, this.width, this.height, 3);
        ctx.fill();
        ctx.restore();
    }
}

// Item
class Item extends Entity {
    constructor(game, x, y, type = 'power') {
        super(game, x, y, 30, 30);
        this.type = type; // 'power', 'health', 'bomb'
        this.vel.y = 150;
        if (type === 'power') this.color = '#ffe600';
        else if (type === 'health') this.color = '#00ff00';
        else if (type === 'bomb') this.color = '#ff00ff';
    }
    update(dt) {
        super.update(dt);
        if (this.pos.y > this.game.height) this.markedForDeletion = true;
    }
    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.pos.x + this.width/2, this.pos.y + this.height/2, this.width/2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.font = 'bold 20px Orbitron';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        let label = 'P';
        if (this.type === 'health') label = 'H';
        if (this.type === 'bomb') label = 'B';
        ctx.fillText(label, this.pos.x + this.width/2, this.pos.y + this.height/2);
        ctx.restore();
    }
}

// Enemy
class Enemy extends Entity {
    constructor(game, x, y, type = 'basic') {
        super(game, x, y, 50, 50);
        this.type = type;
        this.hp = 1;
        this.points = 100;
        this.color = '#ff2d55';
        this.speed = 150 + Math.random() * 100;
        this.vel.y = this.speed;
        this.amplitude = 50 + Math.random() * 100;
        this.frequency = 0.005 + Math.random() * 0.01;
        this.initialX = x;
        this.time = 0;
        this.shootTimer = Math.random() * 2;
        this.shootInterval = 2.0 + Math.random() * 2;
    }
    update(dt) {
        this.time += dt * 1000;
        if (this.type === 'scout') {
            this.pos.x = this.initialX + Math.sin(this.time * this.frequency) * this.amplitude;
        }
        super.update(dt);
        if (this.pos.y > this.game.height) this.markedForDeletion = true;

        this.shootTimer += dt;
        if (this.shootTimer >= this.shootInterval) {
            this.shoot();
            this.shootTimer = 0;
        }
    }
    shoot() {
        if (this.pos.y < 0) return;
        const b = new EnemyBullet(this.game, this.pos.x + this.width / 2 - 3, this.pos.y + this.height, 0, 400);
        this.game.addEnemyBullet(b);
    }
    draw(ctx) {
        ctx.save();
        ctx.translate(this.pos.x + this.width / 2, this.pos.y + this.height / 2);
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(0, this.height / 2);
        ctx.lineTo(this.width / 2, -this.height / 2);
        ctx.lineTo(0, -this.height / 4);
        ctx.lineTo(-this.width / 2, -this.height / 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
    hit(damage) {
        this.hp -= damage;
        if (this.hp <= 0) {
            this.markedForDeletion = true;
            this.game.combo++;
            this.game.comboTimer = 2.0;
            const pointsGained = this.points * (1 + Math.floor(this.game.combo / 10));
            this.game.score += pointsGained;
            this.game.vfx.push(new FloatingText(this.game, this.pos.x + this.width/2, this.pos.y, `+${pointsGained}`, '#fff'));
            this.game.updateHUD();
            new Explosion(this.game, this.pos.x + this.width / 2, this.pos.y + this.height / 2, this.color, 15);
            if (Math.random() < 0.2) this.game.spawnItem(this.pos.x, this.pos.y);
        } else {
            new Explosion(this.game, this.pos.x + this.width / 2, this.pos.y + this.height / 2, '#fff', 3);
        }
    }
}

class MidBoss extends Enemy {
    constructor(game, x, y) {
        super(game, x, y, 'boss');
        this.width = 150;
        this.height = 100;
        this.hp = 50;
        this.points = 5000;
        this.color = '#ff9500';
        this.vel.y = 50;
        this.shootInterval = 1.0;
        this.targetY = 150;
    }
    update(dt) {
        if (this.pos.y < this.targetY) {
            super.update(dt);
        } else {
            this.vel.y = 0;
            this.time += dt * 1000;
            this.pos.x = (this.game.width / 2 - this.width / 2) + Math.sin(this.time * 0.002) * (this.game.width / 2 - this.width / 2);
            
            this.shootTimer += dt;
            if (this.shootTimer >= this.shootInterval) {
                this.shootSpread();
                this.shootTimer = 0;
            }
        }
    }
    shootSpread() {
        for (let i = -1; i <= 1; i++) {
            const b = new EnemyBullet(this.game, this.pos.x + this.width / 2, this.pos.y + this.height, i * 100, 400);
            this.game.addEnemyBullet(b);
        }
    }
    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 25;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.pos.x, this.pos.y, this.width, this.height);
        // Boss HP bar
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(this.pos.x, this.pos.y - 20, this.width, 10);
        ctx.fillStyle = '#ff2d55';
        ctx.fillRect(this.pos.x, this.pos.y - 20, this.width * (this.hp / 50), 10);
        ctx.restore();
    }
}

class FinalBoss extends Enemy {
    constructor(game, x, y) {
        super(game, x, y, 'boss');
        this.width = 300;
        this.height = 150;
        this.hp = 200;
        this.maxHp = 200;
        this.points = 20000;
        this.color = '#5856d6';
        this.vel.y = 30;
        this.shootInterval = 0.8;
        this.targetY = 100;
        this.phase = 1;
    }
    update(dt) {
        if (this.pos.y < this.targetY) {
            super.update(dt);
        } else {
            this.vel.y = 0;
            this.time += dt * 1000;
            this.pos.x = (this.game.width / 2 - this.width / 2) + Math.sin(this.time * 0.001) * (this.game.width / 2 - this.width / 2);
            
            if (this.hp < this.maxHp / 2) this.phase = 2;

            this.shootTimer += dt;
            if (this.shootTimer >= this.shootInterval) {
                if (this.phase === 1) this.shootCircle();
                else this.shootRain();
                this.shootTimer = 0;
                this.shootInterval = this.phase === 1 ? 0.8 : 0.5;
            }
        }
    }
    shootCircle() {
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
            const b = new EnemyBullet(this.game, this.pos.x + this.width / 2, this.pos.y + this.height / 2, Math.cos(a) * 300, Math.sin(a) * 300);
            this.game.addEnemyBullet(b);
        }
    }
    shootRain() {
        for (let i = 0; i < 5; i++) {
            const b = new EnemyBullet(this.game, Math.random() * this.game.width, -20, 0, 500);
            this.game.addEnemyBullet(b);
        }
    }
    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 40;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.pos.x, this.pos.y, this.width, this.height);
        // Boss HP bar
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(50, 20, this.game.width - 100, 20);
        ctx.fillStyle = this.phase === 1 ? '#5856d6' : '#ff2d55';
        ctx.fillRect(50, 20, (this.game.width - 100) * (this.hp / this.maxHp), 20);
        ctx.restore();
    }
}

// Player
class Player extends Entity {
    constructor(game, x, y) {
        super(game, x, y, 50, 60);
        this.speed = 500;
        this.color = '#00f2ff';
        this.shootTimer = 0;
        this.shootInterval = 0.15;
        this.tilt = 0;
        this.invincibleTimer = 0;
    }
    update(dt) {
        if (this.invincibleTimer > 0) this.invincibleTimer -= dt;
        const move = new Vector(0, 0);
        if (this.game.keys.has('ArrowUp') || this.game.keys.has('KeyW')) move.y -= 1;
        if (this.game.keys.has('ArrowDown') || this.game.keys.has('KeyS')) move.y += 1;
        if (this.game.keys.has('ArrowLeft') || this.game.keys.has('KeyA')) move.x -= 1;
        if (this.game.keys.has('ArrowRight') || this.game.keys.has('KeyD')) move.x += 1;
        if (move.mag() > 0) {
            move.normalize().mult(this.speed);
            this.vel = move;
        } else {
            this.vel.mult(0.9);
        }
        const targetTilt = (this.vel.x / this.speed) * 0.4;
        this.tilt += (targetTilt - this.tilt) * 0.1;
        super.update(dt);
        this.pos.x = Math.max(0, Math.min(this.game.width - this.width, this.pos.x));
        this.pos.y = Math.max(0, Math.min(this.game.height - this.height, this.pos.y));
        this.shootTimer += dt;
        if ((this.game.keys.has('Space') || this.game.keys.has('KeyZ')) && this.shootTimer >= this.shootInterval) {
            this.shoot();
            this.shootTimer = 0;
        }
    }
    shoot() {
        const bulletVel = -800;
        const b = new Bullet(this.game, this.pos.x + this.width / 2 - 3, this.pos.y, 0, bulletVel);
        this.game.addBullet(b);
    }
    draw(ctx) {
        if (this.invincibleTimer > 0 && Math.floor(Date.now() / 100) % 2 === 0) return;
        ctx.save();
        ctx.translate(this.pos.x + this.width / 2, this.pos.y + this.height / 2);
        ctx.rotate(this.tilt);
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(this.width / 2, this.height / 2);
        ctx.lineTo(0, this.height / 3);
        ctx.lineTo(-this.width / 2, this.height / 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Game Engine
class Game {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.width = canvas.width;
        this.height = canvas.height;
        this.player = new Player(this, this.width / 2 - 25, this.height - 150);
        this.bullets = [];
        this.enemyBullets = [];
        this.enemies = [];
        this.items = [];
        this.vfx = [];
        this.bgOffset = 0;
        this.bgSpeed = 100;
        this.keys = new Set();
        this.score = 0;
        this.combo = 0;
        this.comboTimer = 0;
        this.highScore = parseInt(localStorage.getItem('galaxyHighscore')) || 0;
        this.hp = 100;
        this.bombs = 3;
        this.isGameOver = false;
        this.isRunning = false;
        this.isBossAlive = false;
        this.midBossSpawned = false;
        this.finalBossSpawned = false;
        this.spawnTimer = 0;
        this.spawnInterval = 1.0;
        this._setupHUD();
        this._setupControls();
        this.updateHUD();
    }
    _setupHUD() {
        this.scoreElem = document.getElementById('score-value');
        this.comboElem = document.getElementById('power-up-display'); // Reuse this for combo
        this.highScoreElem = document.getElementById('high-score-value');
        this.menuHighScoreElem = document.getElementById('menu-high-score');
        this.finalHighScoreElem = document.getElementById('final-high-score');
        this.hpFill = document.getElementById('hp-bar-fill');
        this.bombIcons = document.getElementById('bomb-icons');
        this.finalScoreElem = document.getElementById('final-score');
        this.gameOverScreen = document.getElementById('game-over');
        this.overlay = document.getElementById('overlay-container');
    }
    updateHUD() {
        if (this.scoreElem) this.scoreElem.innerText = this.score.toLocaleString().padStart(6, '0');
        if (this.highScoreElem) this.highScoreElem.innerText = this.highScore.toLocaleString();
        if (this.menuHighScoreElem) this.menuHighScoreElem.innerText = this.highScore.toLocaleString();
        if (this.hpFill) this.hpFill.style.width = `${this.hp}%`;
        if (this.comboElem) {
            this.comboElem.innerText = this.combo > 1 ? `${this.combo} COMBO!` : '';
            this.comboElem.style.opacity = this.comboTimer / 2;
        }
        if (this.bombIcons) {
            this.bombIcons.innerHTML = '';
            for (let i = 0; i < this.bombs; i++) {
                const icon = document.createElement('div');
                icon.className = 'bomb-icon';
                this.bombIcons.appendChild(icon);
            }
        }
    }
    _setupControls() {
        window.addEventListener('keydown', e => { 
            this.keys.add(e.code); 
            if ((e.code === 'KeyB' || e.code === 'KeyX') && this.isRunning && !this.isGameOver) {
                this.useBomb();
            }
        });
        window.addEventListener('keyup', e => { this.keys.delete(e.code); });
    }
    useBomb() {
        if (this.bombs <= 0) return;
        this.bombs--;
        this.vfx.push({
            update: () => {},
            draw: (ctx) => {
                ctx.save();
                ctx.beginPath();
                ctx.arc(this.width/2, this.height/2, 1000, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.fill();
                ctx.restore();
            },
            markedForDeletion: false,
            time: 0,
            duration: 0.5,
            updateProgress: function(dt) {
                this.time += dt;
                if (this.time >= this.duration) this.markedForDeletion = true;
            }
        });
        // Override the update for the bomb VFX since it's an object not matching Entity perfectly here
        const lastVFX = this.vfx[this.vfx.length - 1];
        lastVFX.update = function(dt) { this.updateProgress(dt); };

        this.enemies.forEach(e => {
            e.hit(10);
            new Explosion(this, e.pos.x + e.width/2, e.pos.y + e.height/2, '#fff', 20);
        });
        this.enemyBullets.forEach(b => b.markedForDeletion = true);
        this.updateHUD();
    }
    start() { this.isRunning = true; }
    addBullet(bullet) { this.bullets.push(bullet); }
    addEnemyBullet(bullet) { this.enemyBullets.push(bullet); }
    addVFX(effect) { this.vfx.push(effect); }
    spawnEnemy() {
        const x = Math.random() * (this.width - 50);
        const type = Math.random() > 0.7 ? 'scout' : 'basic';
        this.enemies.push(new Enemy(this, x, -50, type));
    }
    spawnItem(x, y) {
        let type = 'power';
        const rand = Math.random();
        if (rand > 0.8) type = 'bomb';
        else if (rand > 0.5) type = 'health';
        this.items.push(new Item(this, x, y, type));
    }
    update(dt) {
        if (!this.isRunning || this.isGameOver) return;
        this.player.update(dt);
        this.bullets.forEach(b => b.update(dt));
        this.bullets = this.bullets.filter(b => !b.markedForDeletion);
        this.enemyBullets.forEach(b => b.update(dt));
        this.enemyBullets = this.enemyBullets.filter(b => !b.markedForDeletion);
        this.enemies.forEach(e => e.update(dt));
        this.enemies = this.enemies.filter(e => !e.markedForDeletion);
        this.items.forEach(i => i.update(dt));
        this.items = this.items.filter(i => !i.markedForDeletion);
        this.vfx.forEach(v => v.update(dt));
        this.vfx = this.vfx.filter(v => !v.markedForDeletion);
        
        // Combo logic
        if (this.comboTimer > 0) {
            this.comboTimer -= dt;
            if (this.comboTimer <= 0) {
                this.combo = 0;
                this.updateHUD();
            }
        }

        // Spawn logic
        this.spawnTimer += dt;
        if (!this.isBossAlive) {
            if (this.score >= 20000 && !this.finalBossSpawned) {
                this.enemies.push(new FinalBoss(this, this.width / 2 - 150, -200));
                this.finalBossSpawned = true;
                this.isBossAlive = true;
            } else if (this.score >= 5000 && !this.midBossSpawned) {
                this.enemies.push(new MidBoss(this, this.width / 2 - 75, -100));
                this.midBossSpawned = true;
                this.isBossAlive = true;
            } else if (this.spawnTimer >= this.spawnInterval) {
                this.spawnEnemy();
                this.spawnTimer = 0;
                this.spawnInterval = Math.max(0.3, this.spawnInterval * 0.99);
            }
        }
        
        // Update Boss Alive status
        this.isBossAlive = this.enemies.some(e => e instanceof MidBoss || e instanceof FinalBoss);

        this.bgOffset = (this.bgOffset + this.bgSpeed * dt) % 200;
        this._checkCollisions();
    }
    _checkCollisions() {
        this.bullets.forEach(bullet => {
            this.enemies.forEach(enemy => {
                if (bullet.collidesWith(enemy)) {
                    bullet.markedForDeletion = true;
                    enemy.hit(1);
                    new Explosion(this, bullet.pos.x, bullet.pos.y, '#fff', 5);
                }
            });
        });
        this.enemies.forEach(enemy => {
            if (this.player.collidesWith(enemy)) {
                if (this.player.invincibleTimer <= 0) {
                    enemy.markedForDeletion = true;
                    this.hp -= 20;
                    this.player.invincibleTimer = 2.0;
                    new Explosion(this, enemy.pos.x + enemy.width/2, enemy.pos.y + enemy.height/2, '#ff2d55', 20);
                    this.updateHUD();
                    if (this.hp <= 0) this.gameOver();
                }
            }
        });
        this.enemyBullets.forEach(bullet => {
            if (this.player.collidesWith(bullet)) {
                if (this.player.invincibleTimer <= 0) {
                    bullet.markedForDeletion = true;
                    this.hp -= 10;
                    this.player.invincibleTimer = 2.0;
                    new Explosion(this, bullet.pos.x, bullet.pos.y, bullet.color, 10);
                    this.updateHUD();
                    if (this.hp <= 0) this.gameOver();
                }
            }
        });
        this.items.forEach(item => {
            if (this.player.collidesWith(item)) {
                item.markedForDeletion = true;
                if (item.type === 'power') {
                    this.player.shootInterval = Math.max(0.05, this.player.shootInterval * 0.8);
                    this.vfx.push(new FloatingText(this, item.pos.x, item.pos.y, 'POWER UP!', '#ffe600'));
                } else if (item.type === 'health') {
                    this.hp = Math.min(100, this.hp + 20);
                    this.vfx.push(new FloatingText(this, item.pos.x, item.pos.y, 'REPAIR!', '#00ff00'));
                } else if (item.type === 'bomb') {
                    this.bombs = Math.min(5, this.bombs + 1);
                    this.vfx.push(new FloatingText(this, item.pos.x, item.pos.y, 'BOMB!', '#ff00ff'));
                }
                this.updateHUD();
                new Explosion(this, item.pos.x, item.pos.y, item.color, 15);
            }
        });
    }
    gameOver() {
        this.isGameOver = true;
        this.isRunning = false;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('galaxyHighscore', this.highScore);
        }
        if (this.finalScoreElem) this.finalScoreElem.innerText = this.score;
        if (this.finalHighScoreElem) this.finalHighScoreElem.innerText = this.highScore;
        if (this.gameOverScreen) this.gameOverScreen.classList.add('active');
        if (this.overlay) this.overlay.classList.add('active');
    }
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this._drawBackground();
        if (this.isRunning) {
            this.vfx.forEach(v => v.draw(this.ctx));
            this.items.forEach(i => i.draw(this.ctx));
            this.bullets.forEach(b => b.draw(this.ctx));
            this.enemyBullets.forEach(b => b.draw(this.ctx));
            this.enemies.forEach(e => e.draw(this.ctx));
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
            this.ctx.beginPath(); this.ctx.moveTo(x, -this.bgOffset); this.ctx.lineTo(x, this.height); this.ctx.stroke();
        }
        for (let y = -spacing; y < this.height; y += spacing) {
            this.ctx.beginPath(); this.ctx.moveTo(0, y); this.ctx.lineTo(this.width, y); this.ctx.stroke();
        }
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        for(let i=0; i<50; i++) {
            const seed = i * 137;
            const sx = (seed % this.width);
            const sy = (seed * 7 % (this.height * 2)) - this.height;
            this.ctx.beginPath(); this.ctx.arc(sx, sy, 1, 0, Math.PI * 2); this.ctx.fill();
        }
        this.ctx.restore();
    }
}

// Initialization
window.addEventListener('load', () => {
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    function resize() {
        const height = window.innerHeight;
        const width = (height * 9) / 16;
        canvas.width = 720;
        canvas.height = 1280;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
    }
    resize();
    window.addEventListener('resize', resize);
    const game = new Game(canvas, ctx);
    const startBtn = document.getElementById('start-btn');
    const howToBtn = document.getElementById('how-to-btn');
    const backBtn = document.getElementById('back-btn');
    const overlay = document.getElementById('overlay-container');
    const mainMenu = document.getElementById('main-menu');
    const howToMenu = document.getElementById('how-to-menu');
    const restartBtn = document.getElementById('restart-btn');

    startBtn.addEventListener('click', () => {
        overlay.classList.remove('active');
        mainMenu.classList.remove('active');
        game.start();
    });

    howToBtn.addEventListener('click', () => {
        mainMenu.classList.remove('active');
        howToMenu.classList.add('active');
    });

    backBtn.addEventListener('click', () => {
        howToMenu.classList.remove('active');
        mainMenu.classList.add('active');
    });

    restartBtn.addEventListener('click', () => { location.reload(); });
    let lastTime = 0;
    function animate(timeStamp) {
        const dt = timeStamp - lastTime;
        lastTime = timeStamp;
        game.update(dt / 1000);
        game.draw();
        requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
});
