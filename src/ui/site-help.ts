import { el } from './elements';
import { tr } from './i18n';

let updateHelp = (_playing: boolean): void => {};

/** Move the same translated notes; keep one copy of links and disclosure state. */
export function initializeSiteHelp(notes: readonly HTMLDetailsElement[]): void {
  const controls = document.querySelector('.masthead-controls');
  if (!controls) return;
  const positions = notes.map((note) => {
    const marker = document.createComment('site-note');
    note.before(marker);
    return marker;
  });
  const popup = el('div', 'game-help-popup');
  popup.id = 'game-help-popup';
  popup.setAttribute('popover', 'auto');
  popup.setAttribute('role', 'region');
  popup.setAttribute('aria-label', tr('Справка'));
  const trigger = el('button', 'game-help-trigger', '?');
  trigger.id = 'game-help-trigger';
  trigger.type = 'button';
  trigger.hidden = true;
  trigger.setAttribute('aria-label', tr('Справка'));
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', popup.id);
  trigger.setAttribute('popovertarget', popup.id);
  popup.addEventListener('toggle', () => {
    trigger.setAttribute('aria-expanded', String(popup.matches(':popover-open')));
  });
  controls.append(trigger);
  document.body.append(popup);
  let playing = false;
  updateHelp = (next) => {
    if (next === playing) return;
    playing = next;
    popup.hidePopover();
    trigger.hidden = !playing;
    notes.forEach((note, index) => {
      note.open = false;
      if (playing) popup.append(note);
      else positions[index]!.after(note);
    });
  };
}

export function setGameplayHelp(playing: boolean): void {
  updateHelp(playing);
}
