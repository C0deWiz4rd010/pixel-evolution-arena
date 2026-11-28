import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { MONSTERS } from '../data/monsters.data';
import { SAVE_STATE_VERSION, SaveStateData, serializeMonsterProgress } from '../models/save-state.model';
import { SaveStateService } from './save-state.service';

class MemoryStorage implements Storage {
  private readonly store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

describe('save state service', () => {
  const originalStorage = globalThis.localStorage;

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      writable: true,
      value: new MemoryStorage(),
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      writable: true,
      value: originalStorage,
    });
  });

  it('saves and restores a snapshot with version metadata', () => {
    const service = new SaveStateService();
    const firstMonster = MONSTERS[0];

    const snapshot = service.saveState({
      player: {
        coins: 999,
        dnaShards: 12,
        battlesFought: 3,
        battlesWon: 2,
        selectedMonsterId: firstMonster.id,
        squadIds: [firstMonster.id],
        inventory: ['Armor Core'],
        winStreak: 2,
        bestWinStreak: 4,
        claimedMilestones: [3],
        squadPresets: [
          {
            id: 'preset-1',
            name: 'Starter Trio',
            squadIds: [firstMonster.id],
          },
        ],
        pinnedChaseId: firstMonster.id,
        claimedStageMilestones: ['Baby'],
      } as SaveStateData['player'],
      monsters: [serializeMonsterProgress(firstMonster)],
      battleLogs: [{ text: 'Saved battle log.', type: 'info' }],
      lastReward: { coins: 120, dnaShards: 8, xp: 35, won: true },
      lastBattleThreat: {
        id: 'standard',
        label: 'Calm Circuit',
        detail: 'Baseline arena conditions with no danger spike.',
        enemyModifier: 0,
        rewardModifier: 1,
        itemBonus: 0,
      },
    });

    expect(snapshot?.saveVersion).toBe(SAVE_STATE_VERSION);
    expect(service.syncState()).toBe('ready');

    const loaded = service.loadState();
    expect(loaded?.player.coins).toBe(999);
    expect(loaded?.player.winStreak).toBe(2);
    expect(loaded?.player.bestWinStreak).toBe(4);
    expect(loaded?.player.claimedMilestones).toEqual([3]);
    expect(loaded?.player.squadPresets[0].name).toBe('Starter Trio');
    expect(loaded?.player.pinnedChaseId).toBe(firstMonster.id);
    expect(loaded?.player.claimedStageMilestones).toEqual(['Baby']);
    expect(loaded?.battleLogs[0].text).toBe('Saved battle log.');
    expect(service.lastSavedAt()).toBeTypeOf('string');
  });

  it('migrates a v1 snapshot by filling in streak and milestone defaults', () => {
    globalThis.localStorage.setItem(
      'pixel-evolution-arena.save',
      JSON.stringify({
        saveVersion: 1,
        savedAt: new Date().toISOString(),
        player: {
          coins: 500,
          dnaShards: 20,
          battlesFought: 5,
          battlesWon: 3,
          selectedMonsterId: MONSTERS[0].id,
          squadIds: [MONSTERS[0].id],
          inventory: ['Armor Core'],
        },
        monsters: [serializeMonsterProgress(MONSTERS[0])],
        battleLogs: [{ text: 'Legacy log.', type: 'info' }],
        lastReward: null,
        lastBattleThreat: null,
      }),
    );

    const service = new SaveStateService();
    const loaded = service.loadState();

    expect(loaded?.saveVersion).toBe(SAVE_STATE_VERSION);
    expect(loaded?.player.coins).toBe(500);
    expect(loaded?.player.winStreak).toBe(0);
    expect(loaded?.player.bestWinStreak).toBe(0);
    expect(loaded?.player.claimedMilestones).toEqual([]);
    expect(loaded?.player.squadPresets).toEqual([]);
    expect(loaded?.player.pinnedChaseId).toBeNull();
    expect(loaded?.player.claimedStageMilestones).toEqual([]);
    // v6 defaults for the hybrid-combat / meta fields.
    expect(loaded?.player.overdriveCharge).toBe(0);
    expect(loaded?.player.claimedAchievements).toEqual([]);
    expect(loaded?.player.combatStats).toEqual({
      criticalWins: 0,
      overdrivesUsed: 0,
      itemsUsed: 0,
      flawlessWins: 0,
      gauntletBestWave: 0,
    });
    expect(loaded?.player.dailyDirective).toBeNull();
  });

  it('migrates a v2 snapshot by attaching an empty preset list', () => {
    globalThis.localStorage.setItem(
      'pixel-evolution-arena.save',
      JSON.stringify({
        saveVersion: 2,
        savedAt: new Date().toISOString(),
        player: {
          coins: 700,
          dnaShards: 30,
          battlesFought: 8,
          battlesWon: 5,
          selectedMonsterId: MONSTERS[0].id,
          squadIds: [MONSTERS[0].id],
          inventory: ['Shadow Gem'],
          winStreak: 1,
          bestWinStreak: 3,
          claimedMilestones: [3],
        },
        monsters: [serializeMonsterProgress(MONSTERS[0])],
        battleLogs: [],
        lastReward: null,
        lastBattleThreat: null,
      }),
    );

    const service = new SaveStateService();
    const loaded = service.loadState();

    expect(loaded?.saveVersion).toBe(SAVE_STATE_VERSION);
    expect(loaded?.player.squadPresets).toEqual([]);
    expect(loaded?.player.winStreak).toBe(1);
    expect(loaded?.player.pinnedChaseId).toBeNull();
    expect(loaded?.player.claimedStageMilestones).toEqual([]);
  });

  it('migrates a v3 snapshot by filling in pin and stage-milestone defaults', () => {
    globalThis.localStorage.setItem(
      'pixel-evolution-arena.save',
      JSON.stringify({
        saveVersion: 3,
        savedAt: new Date().toISOString(),
        player: {
          coins: 900,
          dnaShards: 40,
          battlesFought: 12,
          battlesWon: 7,
          selectedMonsterId: MONSTERS[0].id,
          squadIds: [MONSTERS[0].id],
          inventory: [],
          winStreak: 0,
          bestWinStreak: 4,
          claimedMilestones: [3, 5],
          squadPresets: [],
        },
        monsters: [serializeMonsterProgress(MONSTERS[0])],
        battleLogs: [],
        lastReward: null,
        lastBattleThreat: null,
      }),
    );

    const service = new SaveStateService();
    const loaded = service.loadState();

    expect(loaded?.saveVersion).toBe(SAVE_STATE_VERSION);
    expect(loaded?.player.pinnedChaseId).toBeNull();
    expect(loaded?.player.claimedStageMilestones).toEqual([]);
    expect(loaded?.player.claimedMilestones).toEqual([3, 5]);
  });

  it('restores saved monster progress onto the base roster', () => {
    const service = new SaveStateService();
    const savedMonster = {
      ...serializeMonsterProgress(MONSTERS[0]),
      level: 7,
      xp: 44,
      unlocked: true,
    };

    const restored = service.restoreMonsters(MONSTERS, [savedMonster]);

    expect(restored[0].level).toBe(7);
    expect(restored[0].xp).toBe(44);
    expect(restored[1].evolutionTargets).toEqual(MONSTERS[1].evolutionTargets);
  });

  it('backs up incompatible saves instead of loading them', () => {
    globalThis.localStorage.setItem(
      'pixel-evolution-arena.save',
      JSON.stringify({
        saveVersion: 99,
        savedAt: new Date().toISOString(),
        player: {},
        monsters: [],
        battleLogs: [],
      }),
    );

    const service = new SaveStateService();
    const loaded = service.loadState();

    expect(loaded).toBeNull();
    expect(globalThis.localStorage.getItem('pixel-evolution-arena.save')).toBeNull();
    expect(service.loadIssue()).toBe('newer-version');
    expect(service.readBackup()).toContain('"saveVersion":99');
  });

  it('keeps unreadable JSON as a backup and reports it as corrupt', () => {
    globalThis.localStorage.setItem('pixel-evolution-arena.save', '{not json');
    const service = new SaveStateService();
    expect(service.loadState()).toBeNull();
    expect(service.loadIssue()).toBe('corrupt');
    expect(service.readBackup()).toBe('{not json');
  });

  it('migrates a v11 snapshot into v12 Bio-Data and research defaults', () => {
    const service = new SaveStateService();
    const { snapshot, issue } = service.parseSnapshot({
      saveVersion: 11,
      savedAt: new Date().toISOString(),
      player: { coins: 500, dnaShards: 20, squadIds: [MONSTERS[0].id] },
      monsters: [],
      battleLogs: [],
    });
    expect(issue).toBeNull();
    expect(snapshot?.saveVersion).toBe(SAVE_STATE_VERSION);
    expect(snapshot?.player.bioData).toBe(0);
    expect(snapshot?.player.researchNodes).toEqual([]);
    expect(snapshot?.player.scanProgress).toEqual({});
    expect(snapshot?.player.coins).toBe(500);
  });

  it('rejects NaN, negative and non-string values in player data', () => {
    const service = new SaveStateService();
    const { snapshot } = service.parseSnapshot({
      saveVersion: 12,
      savedAt: new Date().toISOString(),
      player: { coins: Number.NaN, dnaShards: -40, bioData: 'lots', squadIds: [MONSTERS[0].id, 7, null], inventory: ['Repair Cell', 3] },
      monsters: [],
      battleLogs: [],
    });
    expect(snapshot?.player.coins).toBe(0);
    expect(snapshot?.player.dnaShards).toBe(0);
    expect(snapshot?.player.bioData).toBe(0);
    expect(snapshot?.player.squadIds).toEqual([MONSTERS[0].id]);
    expect(snapshot?.player.inventory).toEqual(['Repair Cell']);
  });

  it('opens a v13 save with no studio progress and keeps existing state', () => {
    const savedMonster = serializeMonsterProgress(MONSTERS[0]);
    const { snapshot, issue } = new SaveStateService().parseSnapshot({
      saveVersion: 13,
      savedAt: new Date().toISOString(),
      player: { coins: 500, dnaShards: 20, squadIds: [savedMonster.id] },
      monsters: [savedMonster],
      battleLogs: [],
    });
    expect(issue).toBeNull();
    expect(snapshot?.saveVersion).toBe(14);
    expect(snapshot?.player.creatureDesigns).toEqual({});
    expect(snapshot?.player.completedTraining).toEqual([]);
    expect(snapshot?.player.coins).toBe(500);
    expect(snapshot?.player.squadIds).toEqual([savedMonster.id]);
    expect(snapshot?.monsters).toEqual([savedMonster]);
  });

  it('drops unsupported forms, invalid parts and rewards missing their puzzle milestones on import', () => {
    const { snapshot, issue } = new SaveStateService().parseSnapshot({
      saveVersion: 14,
      savedAt: new Date().toISOString(),
      player: {
        completedTraining: ['signal-1', 'signal-1', 'signal-2', 'signal-3', 'unknown'],
        creatureDesigns: {
          M001: { palette: 'invalid', marking: 'signal-stars', accessory: 'counter-crown' },
          M002: { palette: 'alternate', marking: 'counter-charm', accessory: 'pin' },
          M003: { palette: 'original', marking: 'signal-glyph', accessory: null },
          M014: { palette: 'alternate', marking: 'tide-ripple', accessory: 'tide-fin' },
          M016: { palette: 'alternate', marking: 'tide-ripple', accessory: 'cinder-plume' },
          M999: { palette: 'alternate', marking: 'stripe', accessory: 'crest' },
        },
      },
      monsters: [],
      battleLogs: [],
    });
    expect(issue).toBeNull();
    expect(snapshot?.player.completedTraining).toEqual(['signal-1', 'signal-2', 'signal-3']);
    expect(snapshot?.player.creatureDesigns).toEqual({
      M001: { palette: 'original', marking: 'signal-stars', accessory: null },
      M002: { palette: 'alternate', marking: null, accessory: 'pin' },
      M014: { palette: 'alternate', marking: 'tide-ripple', accessory: 'tide-fin' },
      M016: { palette: 'alternate', marking: null, accessory: 'cinder-plume' },
    });
  });

  it('falls back to roster stats when saved monster numbers are invalid', () => {
    const service = new SaveStateService();
    const broken = { ...serializeMonsterProgress(MONSTERS[0]), level: Number.NaN, attack: -5, hp: 'x' as unknown as number };
    const [restored] = service.restoreMonsters(MONSTERS, [broken]);
    expect(restored.level).toBe(MONSTERS[0].level);
    expect(restored.attack).toBe(1);
    expect(restored.hp).toBe(MONSTERS[0].hp);
  });

  it('removes the legacy battle-speed key on load', () => {
    globalThis.localStorage.setItem('pea-battle-speed', '4');
    new SaveStateService().loadState();
    expect(globalThis.localStorage.getItem('pea-battle-speed')).toBeNull();
  });
});
