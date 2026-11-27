import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MailStore } from '../mail-store';
import { CONTACT_LIST, Person, colorOf, nameOf } from '../data/contacts';
import { dayKey, eventsForDay } from '../data/content';
import { CalEvent } from '../data/models';
import { Avatar } from '../ui/avatar';
import { Icon } from '../ui/icon';
import { timeOfDay } from '../ui/format';

interface Cell {
  date: Date;
  key: string;
  inMonth: boolean;
  isToday: boolean;
  colors: string[];
}

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

@Component({
  selector: 'app-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Avatar, Icon],
  host: { class: 'pane-inner calendar' },
  template: `
    <header class="bar">
      <button class="bar-btn nav-mailboxes" type="button" (click)="store.showMailboxes.set(true)">
        <app-icon name="back" [size]="22" [weight]="2.5" /> Mailboxes
      </button>
      <span class="bar-spacer"></span>
      <button class="bar-btn" type="button" (click)="goToday()">Today</button>
      <button class="bar-btn icon-only" type="button" aria-label="Add event" (click)="startAdd()">
        <app-icon name="plus" [size]="26" />
      </button>
    </header>
    <div class="scroll">
      <div class="cal-head">
        <h1 class="large-title">{{ monthName() }} <span class="cal-year">{{ year() }}</span></h1>
        <div class="cal-nav">
          <button type="button" aria-label="Previous month" (click)="shift(-1)"><app-icon name="back" [weight]="2.5" /></button>
          <button type="button" aria-label="Next month" (click)="shift(1)"><app-icon name="next" [weight]="2.5" /></button>
        </div>
      </div>

      <div class="cal-grid">
        @for (w of weekdays; track $index) { <div class="cal-wd">{{ w }}</div> }
        @for (c of cells(); track c.key) {
          <button type="button" class="cal-day" [class.out]="!c.inMonth" [class.today]="c.isToday"
            [class.sel]="c.key === selectedKey()" (click)="select(c.date)">
            <span class="cal-num">{{ c.date.getDate() }}</span>
            <span class="cal-dots">
              @for (col of c.colors; track $index) { <i [style.background]="col"></i> }
            </span>
          </button>
        }
      </div>

      <h3 class="cal-day-title">{{ selectedLabel() }}</h3>

      @if (adding()) {
        <form class="cal-add" (submit)="saveEvent($event)">
          <input type="text" placeholder="What's happening?" [value]="newTitle()" (input)="newTitle.set(val($event))" />
          <input type="time" [value]="newTime()" (input)="newTime.set(val($event))" />
          <div class="friend-picker small">
            @for (p of people; track p) {
              <button type="button" class="friend" [class.on]="newWho() === p" (click)="newWho.set(p)">
                <app-avatar [who]="p" [size]="40" /><span>{{ name(p) }}</span>
              </button>
            }
          </div>
          <div class="cal-add-actions">
            <button type="button" class="pill ghost" (click)="adding.set(false)">Cancel</button>
            <button type="submit" class="pill" [disabled]="!newTitle().trim()">Add</button>
          </div>
        </form>
      }

      <ul class="cal-events">
        @for (e of dayEvents(); track e.id) {
          <li [style.--c]="color(e.who)">
            <span class="ev-time">{{ time(e.time) }}</span>
            <span class="ev-title">{{ e.title }}</span>
            <app-avatar [who]="e.who" [size]="36" />
            @if (e.id.startsWith('u')) {
              <button type="button" class="ev-x" aria-label="Remove event" (click)="store.removeEvent(e.id)">
                <app-icon name="close" [size]="16" [weight]="3" />
              </button>
            }
          </li>
        } @empty {
          <li class="ev-none">Nothing planned. Playtime! 🧸</li>
        }
      </ul>
    </div>
  `,
})
export class Calendar {
  protected readonly store = inject(MailStore);
  protected readonly weekdays = WEEKDAYS;
  protected readonly people: Person[] = ['me', ...CONTACT_LIST.map((c) => c.id)];

  protected readonly viewMonth = signal(firstOfMonth(new Date()));
  protected readonly selected = signal(today());
  protected readonly selectedKey = computed(() => dayKey(this.selected()));

  protected readonly adding = signal(false);
  protected readonly newTitle = signal('');
  protected readonly newTime = signal('10:00');
  protected readonly newWho = signal<Person>('me');

  protected readonly monthName = computed(() => this.viewMonth().toLocaleDateString(undefined, { month: 'long' }));
  protected readonly year = computed(() => this.viewMonth().getFullYear());

  private readonly userByDay = computed(() => {
    const map = new Map<string, CalEvent[]>();
    for (const e of this.store.userEvents()) map.set(e.day, [...(map.get(e.day) ?? []), e]);
    return map;
  });

  protected readonly cells = computed<Cell[]>(() => {
    const first = this.viewMonth();
    const start = new Date(first);
    start.setDate(1 - ((first.getDay() + 6) % 7)); // back to Monday
    const todayKey = dayKey(today());
    const user = this.userByDay();
    return Array.from({ length: 42 }, (_, i) => {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const key = dayKey(date);
      const events = [...eventsForDay(date), ...(user.get(key) ?? [])];
      return {
        date,
        key,
        inMonth: date.getMonth() === first.getMonth(),
        isToday: key === todayKey,
        colors: events.slice(0, 3).map((e) => colorOf(e.who)),
      };
    });
  });

  protected readonly dayEvents = computed(() => {
    const d = this.selected();
    return [...eventsForDay(d), ...(this.userByDay().get(dayKey(d)) ?? [])].sort((a, b) => a.time - b.time);
  });

  protected readonly selectedLabel = computed(() =>
    this.selected().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }),
  );

  protected shift(n: number): void {
    const m = this.viewMonth();
    this.viewMonth.set(new Date(m.getFullYear(), m.getMonth() + n, 1));
  }

  protected select(d: Date): void {
    this.selected.set(d);
    if (d.getMonth() !== this.viewMonth().getMonth()) this.viewMonth.set(firstOfMonth(d));
  }

  protected goToday(): void {
    this.select(today());
    this.viewMonth.set(firstOfMonth(today()));
  }

  protected startAdd(): void {
    this.newTitle.set('');
    this.adding.set(true);
  }

  protected saveEvent(e: Event): void {
    e.preventDefault();
    const title = this.newTitle().trim();
    if (!title) return;
    const [h, m] = (this.newTime() || '10:00').split(':').map(Number);
    this.store.addEvent({ day: this.selectedKey(), time: h * 60 + (m || 0), title, who: this.newWho() });
    this.adding.set(false);
  }

  protected val(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }
  protected name = nameOf;
  protected color = colorOf;
  protected time = timeOfDay;
}

function today(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function firstOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
