import { Entity } from '../engine/Entity.js';
import { Vector } from '../engine/Vector.js';
import { Explosion } from './VFX.js';

export class Enemy extends Entity {
    constructor(game, x, y, type = 'basic') {
        super(game, x, y, 50, 50);
        this.type = type;
        this.hp = 1;
        this.points = 100;
        this.color = '#ff2d55';
        this.speed = 150 + Math.random() * 100;
        this.vel.y = this.speed;
        
        // Sine wave movement
        this.amplitude = 50 + Math.random() * 100;
        this.frequency = 0.005 + Math.random() * 0.01;
        this.initialX = x;
        this.time = 0;
    }

    update(dt) {
        this.time += dt * 1000;
        if (this.type === 'scout') {
            this.pos.x = this.initialX + Math.sin(this.time * this.frequency) * this.amplitude;
        }
        
        super.update(dt);

        if (this.pos.y > this.game.height) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.pos.x + this.width / 2, this.pos.y + this.height / 2);
        
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;

        // Draw an aggressive-looking enemy ship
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
            this.game.score += this.points;
            this.game.updateHUD();
            new Explosion(this.game, this.pos.x + this.width / 2, this.pos.y + this.height / 2, this.color, 15);
            if (Math.random() < 0.2) {
                this.game.spawnItem(this.pos.x, this.pos.y);
            }
        } else {
            new Explosion(this.game, this.pos.x + this.width / 2, this.pos.y + this.height / 2, '#fff', 3);
        }
    }
}
