const DOT_LIT_SPAN_PX = 80;
const DOT_OFFSET_PX = 32;

function lineHeightOf(line: HTMLElement | null): number {
  return Number.parseFloat(line?.style.height || '0') || 0;
}

export function initTimelineLine(): void {
  const timeline = document.querySelector<HTMLElement>('.experience-timeline');
  const line = document.querySelector<HTMLElement>('.experience-timeline-line');
  if (!timeline || !line) return;

  const updateLineProgress = () => {
    const timelineRect = timeline.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const timelineHeight = timeline.offsetHeight;

    const scrolled = viewportHeight - timelineRect.top;
    const progress = Math.max(0, Math.min(1, scrolled / timelineHeight));

    line.style.height = `${progress * timelineHeight}px`;
  };

  let ticking = false;
  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateLineProgress();
        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  updateLineProgress();
}

function updateCardVisibility(
  cards: NodeListOf<HTMLElement>,
  visibility: Map<HTMLElement, boolean>
): void {
  const viewportHeight = window.innerHeight;
  cards.forEach((card) => {
    const rect = card.getBoundingClientRect();
    const isVisible = rect.top < viewportHeight && rect.bottom > 0;
    const wasVisible = visibility.get(card) ?? false;
    if (wasVisible === isVisible) return;

    visibility.set(card, isVisible);
    card.dataset.revealed = isVisible ? 'true' : 'false';
    card
      .querySelector('.experience-card-dot')
      ?.classList.remove('is-lit', 'is-past');
  });
}

function paintDot(dot: Element, dotTop: number, lineHeight: number): void {
  dot.classList.remove('is-lit', 'is-past');
  if (lineHeight >= dotTop) dot.classList.add('is-past');
  if (lineHeight >= dotTop && lineHeight < dotTop + DOT_LIT_SPAN_PX) {
    dot.classList.remove('is-past');
    dot.classList.add('is-lit');
  }
}

function paintDots(
  timeline: HTMLElement,
  cards: NodeListOf<HTMLElement>,
  lineHeight: number
): void {
  const timelineTop = timeline.getBoundingClientRect().top;
  cards.forEach((card) => {
    const dot = card.querySelector('.experience-card-dot');
    if (!dot) return;
    const cardTop = card.getBoundingClientRect().top;
    paintDot(dot, cardTop - timelineTop + DOT_OFFSET_PX, lineHeight);
  });
}

export function initCardReveal(): void {
  const timeline = document.querySelector<HTMLElement>('.experience-timeline');
  const line = document.querySelector<HTMLElement>('.experience-timeline-line');
  const cards = document.querySelectorAll<HTMLElement>(
    '#experience .experience-timeline-items > div'
  );
  const visibility = new Map<HTMLElement, boolean>();
  let lastLineHeight = -1;

  const updateDotStates = () => {
    if (!timeline || !line) return;
    const lineHeight = lineHeightOf(line);
    if (lineHeight === lastLineHeight) return;
    lastLineHeight = lineHeight;
    paintDots(timeline, cards, lineHeight);
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      updateCardVisibility(cards, visibility);
      const lineHeight = lineHeightOf(line);
      if (lineHeight !== lastLineHeight) {
        lastLineHeight = lineHeight;
        updateDotStates();
      }
      ticking = false;
    });
    ticking = true;
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  updateCardVisibility(cards, visibility);
  updateDotStates();
}
