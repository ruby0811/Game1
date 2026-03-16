import { Entity } from '../engine/Entity.js';

export class Particle extends Entity {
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

export class Explosion {
    constructor(game, x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            game.addVFX(new Particle(game, x, y, color));
        }
    }
}
