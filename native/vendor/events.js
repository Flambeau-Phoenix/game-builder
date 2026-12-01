export const SuiteEvents = {
  StatsChanged: 'stats:changed',
  EntityDied: 'entity:died',
  EntityDamage: 'entity:damage',
  WeaponFire: 'weapon:fire',
  ScoreUpdate: 'score:update',
  InventoryUpdate: 'inventory:update',
  GameModeChanged: 'gamemode:changed',
  GameEvent: 'game:event',
};

export const GENRES = [
  'ActionRPG',
  'Shooter',
  'ArcadeRacing',
  'SurvivalCrafting',
  'BulletHeaven',
  'StrategyRTS',
];

export const UNITS = {
  metersPerUnit: 1,
  upAxis: 'Y',
  handedness: 'right-handed',
  chunkSizeMeters: 32,
  rapierHalfExtentFromScale: (worldScale) => worldScale / 2,
};
