import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, output, signal } from '@angular/core';
import { Mail } from '../data/models';
import { nameOf } from '../data/contacts';
import { Avatar } from '../ui/avatar';
import { Icon } from '../ui/icon';
import { listDate, preview } from '../ui/format';

const OPEN_OFFSET = -96;

/** One email in the list. Swipe left to reveal Trash; swipe all the way to delete. */
@Component({
  selector: 'app-mail-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Avatar, Icon],
  host: {
    class: 'row-wrap',
    '[class.collapsing]': 'height() !== null',
    '[class.swiping]': 'offset() !== 0 || dragging()',
    '[style.height]': 'height() === null ? null : height() + "px"',
  },
  template: `
    <button class="row-action" type="button" tabindex="-1" (click)="deleteNow()">
      <app-icon name="trash" [size]="22" />
      <span>Trash</span>
    </button>
    <div class="row" role="button" tabindex="0"
      [class.selected]="selected()" [class.dragging]="dragging()"
      [style.transform]="'translateX(' + offset() + 'px)'"
      (pointerdown)="down($event)" (pointermove)="move($event)"
      (pointerup)="up()" (pointercancel)="up()" (click)="tap()" (keydown.enter)="opened.emit()">
      <span class="unread-dot" [class.on]="unread()"></span>
      <app-avatar [who]="who()" [size]="44" />
      <div class="row-text">
        <div class="row-top">
          <span class="row-from">{{ label() }}</span>
          <span class="row-date">{{ date() }}</span>
          <app-icon class="row-chev" name="next" [size]="14" [weight]="2.5" />
        </div>
        <div class="row-subject">
          @if (mail().photo) { <app-icon class="row-clip" name="clip" [size]="14" /> }
          {{ mail().subject }}
        </div>
        <div class="row-preview">{{ snippet() }}</div>
      </div>
    </div>
  `,
})
export class MailRow {
  readonly mail = input.required<Mail>();
  readonly unread = input(false);
  readonly selected = input(false);
  readonly outgoing = input(false);
  readonly opened = output<void>();
  readonly removed = output<void>();

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly offset = signal(0);
  protected readonly dragging = signal(false);
  protected readonly height = signal<number | null>(null);

  protected readonly who = computed(() => (this.outgoing() ? (this.mail().to[0] ?? 'me') : this.mail().from));
  protected readonly label = computed(() =>
    this.outgoing() ? `To: ${this.mail().to.map(nameOf).join(', ') || 'No one yet'}` : nameOf(this.mail().from),
  );
  protected readonly date = computed(() => listDate(this.mail().date));
  protected readonly snippet = computed(() => preview(this.mail().body) || 'No content');

  private startX = 0;
  private startY = 0;
  private startOffset = 0;
  private tracking = false;
  private justDragged = false;

  protected down(e: PointerEvent): void {
    if (e.button !== 0 || this.height() !== null) return;
    this.tracking = true;
    this.startX = e.clientX;
    this.startY = e.clientY;
    this.startOffset = this.offset();
  }

  protected move(e: PointerEvent): void {
    if (!this.tracking) return;
    const dx = e.clientX - this.startX;
    const dy = e.clientY - this.startY;
    if (!this.dragging()) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        this.dragging.set(true);
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } else if (Math.abs(dy) > 8) {
        this.tracking = false; // they're scrolling, not swiping
        return;
      } else {
        return;
      }
    }
    const next = this.startOffset + dx;
    this.offset.set(next > 0 ? next * 0.2 : next); // a little rubber-band to the right
  }

  protected up(): void {
    if (!this.tracking) return;
    this.tracking = false;
    if (!this.dragging()) return;
    this.dragging.set(false);
    this.justDragged = true;
    setTimeout(() => (this.justDragged = false), 50);

    const width = this.el.nativeElement.offsetWidth;
    const x = this.offset();
    if (x < -width * 0.4) this.deleteNow();
    else if (x < OPEN_OFFSET / 2) this.offset.set(OPEN_OFFSET);
    else this.offset.set(0);
  }

  protected tap(): void {
    if (this.justDragged) return;
    if (this.offset() !== 0) {
      this.offset.set(0);
      return;
    }
    this.opened.emit();
  }

  protected deleteNow(): void {
    const host = this.el.nativeElement;
    this.offset.set(-host.offsetWidth);
    this.height.set(host.offsetHeight);
    setTimeout(() => this.height.set(0), 180);
    setTimeout(() => this.removed.emit(), 420);
  }
}
