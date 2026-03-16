import { Entity } from '../engine/Entity.js';
import { Vector } from '../engine/Vector.js';
import { Bullet } from './Bullet.js';

export class Player extends Entity {
    constructor(game, x, y) {
        super(game, x, y, 50, 60);
        this.speed = 500;
        this.color = '#00f2ff';
        this.shootTimer = 0;
        this.shootInterval = 0.15; // 150ms between shots
        this.tilt = 0;
    }

    update(dt) {
        // 8-way movement
        const move = new Vector(0, 0);
        if (this.game.keys.has('ArrowUp') || this.game.keys.has('KeyW')) move.y -= 1;
        if (this.game.keys.has('ArrowDown') || this.game.keys.has('KeyS')) move.y += 1;
        if (this.game.keys.has('ArrowLeft') || this.game.keys.has('KeyA')) move.x -= 1;
        if (this.game.keys.has('ArrowRight') || this.game.keys.has('KeyD')) move.x += 1;

        if (move.mag() > 0) {
            move.normalize().mult(this.speed);
            this.vel = move;
        } else {
            this.vel.mult(0.9); // Friction
        }

        // Tilt logic
        const targetTilt = (this.vel.x / this.speed) * 0.4;
        this.tilt += (targetTilt - this.tilt) * 0.1;

        super.update(dt);

        // Constrain to screen
        this.pos.x = Math.max(0, Math.min(this.game.width - this.width, this.pos.x));
        this.pos.y = Math.max(0, Math.min(this.game.height - this.height, this.pos.y));

        // Shooting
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
        // Draw a premium looking ship
        ctx.save();
        ctx.translate(this.pos.x + this.width / 2, this.pos.y + this.height / 2);
        ctx.rotate(this.tilt);
        
        // Glow
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        
        // Ship Body
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(this.width / 2, this.height / 2);
        ctx.lineTo(0, this.height / 3);
        ctx.lineTo(-this.width / 2, this.height / 2);
        ctx.closePath();
        ctx.fill();
        
        // Cockpit
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}
