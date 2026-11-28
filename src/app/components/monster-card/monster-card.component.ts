import { CreatureArtService } from '../../services/creature-art.service';
import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { Monster } from '../../models/monster.model';
import { stageClass } from '../../rules/stage.rules';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-monster-card',
  templateUrl: './monster-card.component.html',
  styleUrl: './monster-card.component.scss',
})
export class MonsterCardComponent {
  /** Frozen sprite copy for list/grid rendering (see sprite.rules). */
  private readonly art = inject(CreatureArtService);
  readonly still = (monster: Monster) => this.art.resolve(monster.id, monster.spriteUrl, 'still');
  @Input({ required: true }) monster!: Monster;
  @Input() selected = false;
  @Input() power = 0;
  @Input() compact = false;
  @Output() selectMonster = new EventEmitter<string>();

  get displayName(): string {
    return this.monster.unlocked ? this.monster.name : 'Unknown Signal';
  }

  get statusLabel(): string {
    return this.monster.unlocked ? this.monster.rarity : 'LOCK';
  }

  get cardAriaLabel(): string {
    const lockState = this.monster.unlocked ? 'unlocked' : 'locked';

    return `${this.displayName}, ${this.monster.stage} ${this.monster.type}, level ${this.monster.level}, power ${this.power}, ${lockState}`;
  }

  get stageClass(): string {
    return stageClass(this.monster.stage);
  }
}
