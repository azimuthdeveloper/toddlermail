import { Directive, ElementRef, OnDestroy, afterNextRender, inject, output } from '@angular/core';

/**
 * Emits whenever the element comes near view inside its `.scroll` container.
 * After each emit it re-observes, so it keeps firing until the new content
 * pushes it out of range — that's what makes the list never end.
 */
@Directive({ selector: '[appInView]' })
export class InView implements OnDestroy {
  readonly appInView = output<void>();
  private io?: IntersectionObserver;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          this.appInView.emit();
          clearTimeout(this.timer);
          this.timer = setTimeout(() => {
            io.unobserve(el);
            io.observe(el);
          }, 150);
        },
        { root: el.closest('.scroll'), rootMargin: '0px 0px 1200px 0px' },
      );
      io.observe(el);
      this.io = io;
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    this.io?.disconnect();
  }
}
