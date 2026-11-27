import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MailStore } from './mail-store';
import { Mailbox } from './data/models';
import { MailList } from './mail/mail-list';
import { MailReader } from './mail/mail-reader';
import { Compose } from './mail/compose';
import { Calendar } from './calendar/calendar';
import { Icon, IconName } from './ui/icon';

interface BoxLink {
  id: Mailbox;
  label: string;
  icon: IconName;
}

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MailList, MailReader, Compose, Calendar, Icon],
  templateUrl: './app.html',
})
export class App {
  protected readonly store = inject(MailStore);

  protected readonly boxes: BoxLink[] = [
    { id: 'inbox', label: 'Inbox', icon: 'inbox' },
    { id: 'drafts', label: 'Drafts', icon: 'drafts' },
    { id: 'sent', label: 'Sent', icon: 'sent' },
    { id: 'trash', label: 'Trash', icon: 'trash' },
  ];

  protected readonly isCalendar = computed(() => this.store.mailbox() === 'calendar');

  protected count(id: Mailbox): number | null {
    if (id === 'inbox') return this.store.unreadCount() || null;
    if (id === 'drafts') return this.store.drafts().length || null;
    return null;
  }
}
