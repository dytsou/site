/** One-shot enter draws + Lucide pathLength prep for content stroke icons. */

import { prepStrokeIcons } from './prep';

function prefersReducedMotion(): boolean {
  return globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function playEnterOn(svg: Element): void {
  if (prefersReducedMotion()) return;

  svg.classList.remove('stroke-icon--play');
  // Restart CSS animation after a frame so the remove can take effect.
  requestAnimationFrame(() => {
    svg.classList.add('stroke-icon--play');

    const onEnd = () => {
      svg.classList.remove('stroke-icon--play');
      svg.removeEventListener('animationend', onEnd);
    };
    svg.addEventListener('animationend', onEnd);
  });
}

function playEnterIn(scope: ParentNode): void {
  scope.querySelectorAll('.stroke-icon').forEach((svg) => {
    if (svg.closest('[data-revealed="true"]')) playEnterOn(svg);
  });
}

function onSubtreeChange(): void {
  prepStrokeIcons(document);
  playEnterIn(document);
}

function isRevealedChange(
  mutation: MutationRecord
): mutation is MutationRecord & { target: HTMLElement } {
  return (
    mutation.type === 'attributes' &&
    mutation.attributeName === 'data-revealed' &&
    mutation.target instanceof HTMLElement &&
    mutation.target.dataset.revealed === 'true'
  );
}

/** Returns true when the mutation added nodes that need stroke prep. */
function applyMutation(mutation: MutationRecord): boolean {
  if (isRevealedChange(mutation)) {
    prepStrokeIcons(mutation.target);
    if (!prefersReducedMotion()) playEnterIn(mutation.target);
  }
  return mutation.type === 'childList' && mutation.addedNodes.length > 0;
}

function initStrokeIcons(): void {
  prepStrokeIcons();

  if (!prefersReducedMotion()) {
    document
      .querySelectorAll('[data-revealed="true"]')
      .forEach((el) => playEnterIn(el));
  }

  const root = document.querySelector('.min-h-screen') ?? document.body;
  let scheduled = false;

  // ponytail: attribute + childList on main shell (ceiling: whole-tree MO; upgrade: #projects-only)
  const mo = new MutationObserver((mutations) => {
    const needsPrep = mutations.map(applyMutation).some(Boolean);
    if (!needsPrep || scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      onSubtreeChange();
    });
  });

  mo.observe(root, {
    attributes: true,
    attributeFilter: ['data-revealed'],
    childList: true,
    subtree: true,
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStrokeIcons, {
    once: true,
  });
} else {
  initStrokeIcons();
}
