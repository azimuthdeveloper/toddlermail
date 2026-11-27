import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CONTACTS, Person, colorOf } from '../data/contacts';

@Component({
  selector: 'app-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'avatar', '[style.width.px]': 'size()', '[style.height.px]': 'size()', '[style.background]': 'color()' },
  template: `
    @if (src(); as s) {
      <img [src]="s" alt="" draggable="false" />
    } @else {
      <span [style.font-size.px]="size() * 0.38">Me</span>
    }
  `,
})
export class Avatar {
  readonly who = input.required<Person>();
  readonly size = input(44);
  protected readonly src = computed(() => (this.who() === 'me' ? null : CONTACTS[this.who() as keyof typeof CONTACTS].avatar));
  protected readonly color = computed(() => colorOf(this.who()));
}
