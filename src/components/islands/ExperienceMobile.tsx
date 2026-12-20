import { useEffect } from 'react';

const MOBILE_QUERY = '(max-width: 767px)';

function applyExpanded(
  button: HTMLButtonElement,
  panel: HTMLElement,
  expanded: boolean
): void {
  panel.classList.toggle('collapsed', !expanded);
  const root = button.closest<HTMLElement>('[data-heatmap-state]');
  if (root) root.dataset.heatmapState = expanded ? 'expanded' : 'collapsed';
  button.textContent = expanded ? 'Show less' : 'Show more';
  button.setAttribute(
    'aria-label',
    expanded ? 'Collapse details' : 'Expand details'
  );
}

/** Binds one mobile toggle; returns its cleanup, or undefined when no panel exists. */
function bindMobileToggle(
  button: HTMLButtonElement,
  mq: MediaQueryList
): (() => void) | undefined {
  const panel = button
    .closest('.education-info, .experience-card-info')
    ?.querySelector<HTMLElement>('[data-expandable-mobile-content]');
  if (!panel) return undefined;

  const onClick = () => {
    if (mq.matches)
      applyExpanded(button, panel, panel.classList.contains('collapsed'));
  };
  const syncViewport = () => {
    button.hidden = !mq.matches;
    applyExpanded(
      button,
      panel,
      !mq.matches || !panel.classList.contains('collapsed')
    );
  };

  button.addEventListener('click', onClick);
  mq.addEventListener('change', syncViewport);
  syncViewport();

  return () => {
    button.removeEventListener('click', onClick);
    mq.removeEventListener('change', syncViewport);
  };
}

export function ExperienceMobile() {
  useEffect(() => {
    const mq = globalThis.matchMedia(MOBILE_QUERY);
    const cleanups = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '[data-expandable-mobile-only]'
      ),
      (button) => bindMobileToggle(button, mq)
    );
    return () => {
      cleanups.forEach((cleanup) => cleanup?.());
    };
  }, []);

  return null;
}
