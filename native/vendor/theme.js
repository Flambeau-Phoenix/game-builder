export const DEFAULT_THEME = {
  themeName: 'Cyber-Ops',
  primaryColor: '#00f0ff',
  accentColor: '#ff0055',
  currencyLabel: 'Credits',
  healthLabel: 'Hull Integrity',
  energyLabel: 'Capacitor',
  prefabs: {
    projectile: 'PulseBolt',
    enemy: 'HostileDrone',
    lootDrop: 'SupplyCrate',
    hazard: 'HazardZone',
  },
};

export function parseThemeConfig(raw) {
  const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
  return {
    themeName: data.themeName ?? DEFAULT_THEME.themeName,
    primaryColor: data.primaryColor ?? DEFAULT_THEME.primaryColor,
    accentColor: data.accentColor ?? DEFAULT_THEME.accentColor,
    currencyLabel: data.currencyLabel ?? DEFAULT_THEME.currencyLabel,
    healthLabel: data.healthLabel ?? DEFAULT_THEME.healthLabel,
    energyLabel: data.energyLabel ?? DEFAULT_THEME.energyLabel,
    prefabs: {
      projectile: data.prefabs?.projectile ?? DEFAULT_THEME.prefabs.projectile,
      enemy: data.prefabs?.enemy ?? DEFAULT_THEME.prefabs.enemy,
      lootDrop: data.prefabs?.lootDrop ?? DEFAULT_THEME.prefabs.lootDrop,
      hazard: data.prefabs?.hazard ?? DEFAULT_THEME.prefabs.hazard,
    },
  };
}
