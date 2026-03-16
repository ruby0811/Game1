import { Vector } from './Vector.js';

export class Entity {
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
        return b1.left < b2.right &&
               b1.right > b2.left &&
               b1.top < b2.bottom &&
               b1.bottom > b2.top;
    }
}
