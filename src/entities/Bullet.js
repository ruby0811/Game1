import { Entity } from '../engine/Entity.js';

export class Bullet extends Entity {
    constructor(game, x, y, velX, velY) {
        super(game, x, y, 6, 20);
        this.vel.x = velX;
        this.vel.y = velY;
        this.color = '#fff';
    }

    update(dt) {
        super.update(dt);
        
        // Delete if out of bounds
        if (this.pos.y < -this.height || this.pos.y > this.game.height ||
            this.pos.x < -this.width || this.pos.x > this.game.width) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        // Draw a capsule-like bullet
        ctx.beginPath();
        ctx.roundRect(this.pos.x, this.pos.y, this.width, this.height, 3);
        ctx.fill();
        
        ctx.restore();
    }
}
