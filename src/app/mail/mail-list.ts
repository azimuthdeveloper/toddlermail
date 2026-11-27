import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MailStore } from '../mail-store';
import { Mail } from '../data/models';
import { MailRow } from './mail-row';
import { Icon } from '../ui/icon';
import { InView } from '../ui/in-view';

const TITLES = { inbox: 'Inbox', sent: 'Sent', drafts: 'Drafts', trash: 'Trash', calendar: 'Calendar' } as const;

@Component({
  selector: 'app-mail-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MailRow, Icon, InView],
  host: { class: 'pane-inner' },
  template: `
    <header class="bar">
      <button class="bar-btn nav-mailboxes" type="button" (click)="store.showMailboxes.set(true)">
        <app-icon name="back" [size]="22" [weight]="2.5" /> Mailboxes
      </button>
      <span class="bar-spacer"></span>
    </header>
    <div class="scroll">
      <h1 class="large-title">{{ title() }}</h1>
      @for (m of mails(); track m.id) {
        <app-mail-row [mail]="m" [unread]="!store.isRead(m)" [selected]="store.selectedId() === m.id"
          [outgoing]="outgoing()" (opened)="store.open(m)" (removed)="store.remove(m)" />
      } @empty {
        <div class="empty-box">
          <div class="empty-emoji">{{ emptyEmoji() }}</div>
          <div>No Mail</div>
        </div>
      }
      @if (box() === 'inbox') {
        <div class="loading-more" (appInView)="store.loadMore()">
          <span class="spinner"></span>
        </div>
      }
    </div>
    <footer class="toolbar">
      <span class="toolbar-spacer"></span>
      <span class="toolbar-status">
        @if (box() === 'inbox') {
          Updated Just Now
          @if (store.unreadCount(); as n) { <small>{{ n }} Unread</small> }
        } @else {
          {{ mails().length }} {{ mails().length === 1 ? 'Message' : 'Messages' }}
        }
      </span>
      <button class="toolbar-btn" type="button" aria-label="New message" (click)="store.newMessage()">
        <app-icon name="compose" [size]="26" />
      </button>
    </footer>
  `,
})
export class MailList {
  protected readonly store = inject(MailStore);
  protected readonly box = this.store.mailbox;
  protected readonly mails = computed<Mail[]>(() => this.store.current());
  protected readonly title = computed(() => TITLES[this.box()]);
  protected readonly outgoing = computed(() => this.box() === 'sent' || this.box() === 'drafts');
  protected readonly emptyEmoji = computed(() => ({ sent: '📮', drafts: '📝', trash: '🗑️' })[this.box() as 'sent'] ?? '📭');
}
