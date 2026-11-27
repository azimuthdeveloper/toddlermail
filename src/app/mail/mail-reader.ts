import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MailStore } from '../mail-store';
import { Mail } from '../data/models';
import { nameOf, CONTACTS } from '../data/contacts';
import { Avatar } from '../ui/avatar';
import { Icon } from '../ui/icon';
import { fullDate } from '../ui/format';

@Component({
  selector: 'app-mail-reader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Avatar, Icon],
  host: { class: 'pane-inner' },
  template: `
    <header class="bar">
      <button class="bar-btn nav-back" type="button" (click)="store.selectedId.set(null)">
        <app-icon name="back" [size]="22" [weight]="2.5" /> {{ boxTitle() }}
      </button>
      <span class="bar-spacer"></span>
    </header>
    <div class="scroll reader">
      <div class="reader-head">
        <app-avatar [who]="mail().from" [size]="56" />
        <div class="reader-who">
          <div class="reader-from">{{ fromName() }}</div>
          <div class="reader-to">To: {{ toNames() }}</div>
        </div>
        <div class="reader-date">{{ date() }}</div>
      </div>
      <h2 class="reader-subject">{{ mail().subject }}</h2>
      <div class="reader-body">
        @for (p of paragraphs(); track $index) {
          <p>{{ p }}</p>
        }
      </div>
      @if (mail().photo; as photo) {
        <img class="reader-photo" [src]="photo" alt="" draggable="false" />
      }
      @if (canReply()) {
        <button class="big-reply" type="button" (click)="store.reply(mail())">
          <app-icon name="reply" [size]="26" [weight]="2.5" /> Reply to {{ replyName() }}
        </button>
      }
    </div>
    <footer class="toolbar">
      <button class="toolbar-btn" type="button" aria-label="Delete" (click)="store.remove(mail())">
        <app-icon name="trash" [size]="26" />
      </button>
      <span class="toolbar-spacer"></span>
      @if (canReply()) {
        <button class="toolbar-btn" type="button" aria-label="Reply" (click)="store.reply(mail())">
          <app-icon name="reply" [size]="26" />
        </button>
      }
      <button class="toolbar-btn" type="button" aria-label="New message" (click)="store.newMessage()">
        <app-icon name="compose" [size]="26" />
      </button>
    </footer>
  `,
})
export class MailReader {
  readonly mail = input.required<Mail>();
  protected readonly store = inject(MailStore);

  protected readonly fromName = computed(() => {
    const f = this.mail().from;
    return f === 'me' ? 'Me' : `${CONTACTS[f].name}`;
  });
  protected readonly toNames = computed(() => this.mail().to.map(nameOf).join(', ') || '—');
  protected readonly date = computed(() => fullDate(this.mail().date));
  protected readonly paragraphs = computed(() => this.mail().body.split(/\n{2,}/).filter((p) => p.trim()));
  protected readonly canReply = computed(() => this.mail().from !== 'me' || this.mail().to.some((p) => p !== 'me'));
  protected readonly replyName = computed(() => {
    const m = this.mail();
    return m.from === 'me' ? m.to.map(nameOf).join(' & ') : nameOf(m.from);
  });
  protected readonly boxTitle = computed(
    () => ({ inbox: 'Inbox', sent: 'Sent', drafts: 'Drafts', trash: 'Trash', calendar: 'Back' })[this.store.mailbox()],
  );
}
