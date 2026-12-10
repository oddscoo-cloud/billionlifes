const preferenceKey = 'beyond-birth-winter-decorations-disabled';

let decorationsDisabled = false;
let storageAvailable = true;

export interface WinterThemeState {
  readonly inSeason: boolean;
  readonly enabled: boolean;
  readonly storageAvailable: boolean;
}

export function isWinterSeason(date = new Date()): boolean {
  const month = date.getMonth();
  return month === 11 || month === 0 || month === 1;
}

export function winterThemeEnabled(date = new Date(), disabled = decorationsDisabled): boolean {
  return isWinterSeason(date) && !disabled;
}

export function winterThemeState(date = new Date()): WinterThemeState {
  return {
    inSeason: isWinterSeason(date),
    enabled: winterThemeEnabled(date),
    storageAvailable,
  };
}

export function initializeWinterTheme(): WinterThemeState {
  try {
    decorationsDisabled = localStorage.getItem(preferenceKey) === 'true';
    storageAvailable = true;
  } catch (error) {
    decorationsDisabled = false;
    storageAvailable = false;
    console.error('Could not read the winter decoration preference.', error);
  }
  const enabled = winterThemeEnabled();
  document.body.classList.toggle('winter-theme', enabled);
  return winterThemeState();
}

export function setWinterThemeEnabled(enabled: boolean): WinterThemeState {
  try {
    localStorage.setItem(preferenceKey, String(!enabled));
  } catch (error) {
    console.error('Could not save the winter decoration preference.', error);
    throw error;
  }
  decorationsDisabled = !enabled;
  document.body.classList.toggle('winter-theme', winterThemeEnabled());
  return winterThemeState();
}
