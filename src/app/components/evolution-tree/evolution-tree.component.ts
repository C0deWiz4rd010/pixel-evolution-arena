import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Monster, MonsterStage } from '../../models/monster.model';
import { GameStateService } from '../../services/game-state.service';
import { MonsterDetailComponent } from '../monster-detail/monster-detail.component';
import { CreaturePortraitComponent } from '../creature-portrait/creature-portrait.component';

const STAGE_ORDER: MonsterStage[] = ['Baby', 'In-Training', 'Rookie', 'Champion', 'Ultimate', 'Mega', 'Special'];

@Component({
  selector: 'app-evolution-tree',
  standalone: true,
  imports: [MonsterDetailComponent, CreaturePortraitComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './evolution-tree.component.html',
  styleUrl: './evolution-tree.component.scss',
})
export class EvolutionTreeComponent {
  readonly game = inject(GameStateService);

  readonly dexPercent = computed(() => Math.round((this.game.unlockedCount() / Math.max(1, this.game.monsters().length)) * 100));

  readonly familyIndex = computed(() => {
    const parents = new Map<string, string>();
    for (const monster of this.game.monsters()) {
      for (const target of monster.evolutionTargets) {
        if (!parents.has(target)) parents.set(target, monster.id);
      }
    }

    const roots = new Map<string, string>();
    const rootFor = (id: string): string => {
      if (roots.has(id)) return roots.get(id)!;
      const parent = parents.get(id);
      const root = parent ? rootFor(parent) : id;
      roots.set(id, root);
      return root;
    };

    for (const monster of this.game.monsters()) rootFor(monster.id);
    return roots;
  });

  readonly activeRoot = computed(() => {
    const id = this.game.selectedMonster()?.id;
    return id ? (this.familyIndex().get(id) ?? id) : '';
  });

  readonly familyOptions = computed(() => {
    const representatives = new Map<string, Monster>();
    const roots = this.familyIndex();
    for (const monster of this.game.monsters()) {
      const root = roots.get(monster.id) ?? monster.id;
      if (monster.unlocked && !representatives.has(root)) representatives.set(root, monster);
    }
    return [...representatives.entries()].map(([root, monster]) => ({ root, monster }));
  });

  readonly activeFamily = computed(() => {
    const root = this.activeRoot();
    return this.game
      .monsters()
      .filter((monster) => (this.familyIndex().get(monster.id) ?? monster.id) === root)
      .sort((a, b) => STAGE_ORDER.indexOf(a.stage) - STAGE_ORDER.indexOf(b.stage));
  });

  readonly familyUnlocked = computed(() => this.activeFamily().filter((monster) => monster.unlocked).length);
  readonly nextDiscovery = computed(() => {
    const selected = this.game.selectedMonster();
    const direct = selected ? this.game.getEvolutionTargets(selected).find((target) => !target.unlocked) : null;
    return direct ?? this.activeFamily().find((monster) => !monster.unlocked) ?? this.game.evolutionCandidates()[0]?.target ?? null;
  });
  readonly recentDiscoveries = computed(() => this.game.monsters().filter((monster) => monster.unlocked).slice(-3).reverse());

  selectMonster(monster: Monster): void {
    this.game.squadOps.selectMonster(monster.id);
  }

  selectFamily(root: string): void {
    const representative = this.familyOptions().find((option) => option.root === root);
    if (representative) this.selectMonster(representative.monster);
  }

  isReady(monster: Monster): boolean {
    return this.game.evolutionCandidates().some((candidate) => candidate.target.id === monster.id && candidate.ready);
  }

  discoverNext(): void {
    const target = this.nextDiscovery();
    if (!target) return;
    const candidate = this.game.evolutionCandidates().find((entry) => entry.target.id === target.id);
    if (candidate?.ready && candidate.source) {
      this.game.evolve(candidate.source.id, target.id);
      return;
    }
    if (candidate?.source) this.game.squadOps.selectMonster(candidate.source.id);
    this.game.squadOps.pinChaseTarget(target.id);
  }

  nextActionLabel(): string {
    const target = this.nextDiscovery();
    if (!target) return 'Collection Complete';
    return this.isReady(target) ? `Evolve ${target.name}` : `Track ${target.name}`;
  }
}
