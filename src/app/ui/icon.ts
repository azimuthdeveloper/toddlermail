import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type IconName =
  | 'inbox' | 'sent' | 'drafts' | 'trash' | 'calendar' | 'compose' | 'reply'
  | 'back' | 'next' | 'plus' | 'photo' | 'close' | 'up' | 'clip';

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'icon', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 24 24" [attr.width]="size()" [attr.height]="size()" fill="none" stroke="currentColor"
      [attr.stroke-width]="weight()" stroke-linecap="round" stroke-linejoin="round">
      @switch (name()) {
        @case ('inbox') { <svg:path d="M3 13h5l1.5 3h5L16 13h5" /><svg:path d="M5.5 5h13L21 13v6H3v-6z" /> }
        @case ('sent') { <svg:path d="M22 2 11 13" /><svg:path d="M22 2 15 22l-4-9-9-4z" /> }
        @case ('drafts') { <svg:path d="M14 3H6v18h12V7z" /><svg:path d="M14 3v4h4M9 13h6M9 17h4" /> }
        @case ('trash') { <svg:path d="M4 7h16M9 7V4h6v3" /><svg:path d="M6 7l1 13h10l1-13M10 11v5M14 11v5" /> }
        @case ('calendar') { <svg:rect x="3" y="5" width="18" height="16" rx="2" /><svg:path d="M3 10h18M8 3v4M16 3v4" /> }
        @case ('compose') { <svg:path d="M12 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" /><svg:path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z" /> }
        @case ('reply') { <svg:path d="M9 14 4 9l5-5" /><svg:path d="M4 9h11a5 5 0 0 1 5 5v6" /> }
        @case ('back') { <svg:path d="m15 18-6-6 6-6" /> }
        @case ('next') { <svg:path d="m9 18 6-6-6-6" /> }
        @case ('plus') { <svg:path d="M12 5v14M5 12h14" /> }
        @case ('photo') { <svg:rect x="3" y="3" width="18" height="18" rx="3" /><svg:circle cx="9" cy="9" r="2" /><svg:path d="m21 15-5-5L5 21" /> }
        @case ('close') { <svg:path d="M18 6 6 18M6 6l12 12" /> }
        @case ('up') { <svg:path d="M12 19V5M5 12l7-7 7 7" /> }
        @case ('clip') { <svg:path d="m21.4 11.6-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" /> }
      }
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(24);
  readonly weight = input(2);
}
