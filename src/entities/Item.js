import { Entity } from '../engine/Entity.js';

export class Item extends Entity {
    constructor(game, x, y, type = 'power') {
        super(game, x, y, 30, 30);
        this.type = type;
        this.vel.y = 150;
        this.color = type === 'power' ? '#ffe600' : '#00ff00';
        this.glow = this.color;
    }

    update(dt) {
        super.update(dt);
        if (this.pos.y > this.game.height) this.markedForDeletion = true;
    }

    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.glow;
        ctx.fillStyle = this.color;
        
        ctx.beginPath();
        ctx.arc(this.pos.x + this.width/2, this.pos.y + this.height/2, this.width/2, 0, Math.PI * 2);
        ctx.fill();
        
        // Icon
        ctx.fillStyle = '#000';
        ctx.font = 'bold 20px Orbitron';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.type === 'power' ? 'P' : 'H', this.pos.x + this.width/2, this.pos.y + this.height/2);
        
        ctx.restore();
    }
}
