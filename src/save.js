const KEY = 'nimbus-salvagers-save-v1';
const defaults = {
  version: 1,
  credits: 1750,
  rank: 7,
  completed: [],
  discoveries: ['beryl-signal'],
  loadout: 'Rigger',
  sound: true,
};

export function loadSave() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return { ...defaults, ...saved, version: 1 };
  } catch {
    return { ...defaults };
  }
}

export function writeSave(save) {
  localStorage.setItem(KEY, JSON.stringify(save));
}
