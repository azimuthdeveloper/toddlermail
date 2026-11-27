import { Injectable, computed, effect, signal } from '@angular/core';
import { CONTACTS, ContactId } from './data/contacts';
import { generateMail, makeReply } from './data/content';
import { CalEvent, ComposeDraft, Mail, Mailbox } from './data/models';

const STORAGE_KEY = 'toddermail:v1';

interface Saved {
  deleted: string[];
  read: string[];
  incoming: Mail[];
  sent: Mail[];
  drafts: Mail[];
  trash: Mail[];
  events: CalEvent[];
}

function loadSaved(): Partial<Saved> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

export interface Toast {
  text: string;
  avatar?: string;
}

@Injectable({ providedIn: 'root' })
export class MailStore {
  private readonly base = Date.now();
  private nextIndex = 0;
  private toastTimer?: ReturnType<typeof setTimeout>;
  private readonly saved = loadSaved();

  readonly mailbox = signal<Mailbox>('inbox');
  readonly selectedId = signal<string | null>(null);
  readonly showMailboxes = signal(false);
  readonly compose = signal<ComposeDraft | null>(null);
  readonly toast = signal<Toast | null>(null);

  private readonly deletedIds = signal<ReadonlySet<string>>(new Set(this.saved.deleted ?? []));
  private readonly generated = signal<Mail[]>([]);
  private readonly incoming = signal<Mail[]>(this.saved.incoming ?? []);
  readonly sent = signal<Mail[]>(this.saved.sent ?? []);
  readonly drafts = signal<Mail[]>(this.saved.drafts ?? []);
  readonly trash = signal<Mail[]>(this.saved.trash ?? []);
  readonly readIds = signal<ReadonlySet<string>>(new Set(this.saved.read ?? []));
  readonly userEvents = signal<CalEvent[]>(this.saved.events ?? []);

  readonly inbox = computed(() => [...this.incoming(), ...this.generated()].sort((a, b) => b.date - a.date));

  readonly current = computed(() => this.listFor(this.mailbox()));

  readonly selected = computed(() => {
    const id = this.selectedId();
    return id ? (this.current().find((m) => m.id === id) ?? null) : null;
  });

  readonly unreadCount = computed(() => {
    const read = this.readIds();
    return this.inbox().filter((m) => !m.read && !read.has(m.id)).length;
  });

  constructor() {
    this.loadMore(30);
    effect(() => {
      const data: Saved = {
        deleted: [...this.deletedIds()],
        read: [...this.readIds()],
        incoming: this.incoming(),
        sent: this.sent(),
        drafts: this.drafts(),
        trash: this.trash().slice(0, 200),
        events: this.userEvents(),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        /* storage unavailable: the app still works, it just won't remember */
      }
    });
  }

  listFor(box: Mailbox): Mail[] {
    switch (box) {
      case 'inbox':
        return this.inbox();
      case 'sent':
        return this.sent();
      case 'drafts':
        return this.drafts();
      case 'trash':
        return this.trash();
      default:
        return [];
    }
  }

  /** The inbox never ends: keep making more emails as you scroll. */
  loadMore(count = 25): void {
    const deleted = this.deletedIds();
    const batch: Mail[] = [];
    while (batch.length < count) {
      const m = generateMail(this.nextIndex++, this.base);
      if (!deleted.has(m.id)) batch.push(m);
    }
    this.generated.update((list) => [...list, ...batch]);
  }

  isRead(m: Mail): boolean {
    return m.read || this.readIds().has(m.id);
  }

  setMailbox(box: Mailbox): void {
    this.mailbox.set(box);
    this.selectedId.set(null);
    this.showMailboxes.set(false);
  }

  open(m: Mail): void {
    if (this.mailbox() === 'drafts') {
      this.compose.set({ draftId: m.id, to: m.to.filter((p) => p !== 'me') as ContactId[], subject: m.subject, body: m.body, photo: m.photo });
      return;
    }
    this.selectedId.set(m.id);
    if (!this.isRead(m)) this.readIds.update((s) => new Set(s).add(m.id));
  }

  remove(m: Mail): void {
    const box = this.mailbox();
    const without = (list: Mail[]) => list.filter((x) => x.id !== m.id);
    if (box === 'inbox') {
      if (m.id.startsWith('g')) {
        this.generated.update(without);
        this.deletedIds.update((s) => new Set(s).add(m.id));
      } else {
        this.incoming.update(without);
      }
    } else if (box === 'sent') {
      this.sent.update(without);
    } else if (box === 'drafts') {
      this.drafts.update(without);
    }
    if (box === 'trash') this.trash.update(without);
    else this.trash.update((t) => [{ ...m, read: true }, ...t]);

    if (this.selectedId() === m.id) this.selectedId.set(null);
  }

  newMessage(to: ContactId[] = []): void {
    this.compose.set({ to, subject: '', body: '' });
  }

  reply(m: Mail): void {
    const to = (m.from === 'me' ? m.to.filter((p) => p !== 'me') : [m.from]) as ContactId[];
    this.compose.set({ to, subject: m.subject.startsWith('Re:') ? m.subject : `Re: ${m.subject}`, body: '' });
  }

  closeCompose(draft: ComposeDraft): void {
    const hasContent = draft.to.length || draft.subject.trim() || draft.body.trim() || draft.photo;
    if (hasContent) {
      const mail = this.toMail(draft, draft.draftId ?? `d${Date.now()}`);
      this.drafts.update((list) => [mail, ...list.filter((d) => d.id !== mail.id)]);
      this.showToast({ text: 'Saved to Drafts' });
    }
    this.compose.set(null);
  }

  send(draft: ComposeDraft): void {
    const mail = this.toMail(draft, `s${Date.now()}`);
    this.sent.update((list) => [mail, ...list]);
    if (draft.draftId) this.drafts.update((list) => list.filter((d) => d.id !== draft.draftId));
    this.compose.set(null);
    this.showToast({ text: 'Sent! 🚀' });

    // Friends always write back!
    draft.to.forEach((who, i) => {
      setTimeout(() => {
        this.incoming.update((list) => [makeReply(who, mail.subject), ...list]);
        this.showToast({ text: `New mail from ${CONTACTS[who].name}`, avatar: CONTACTS[who].avatar });
      }, 3500 + i * 2500 + Math.random() * 2500);
    });
  }

  addEvent(e: Omit<CalEvent, 'id'>): void {
    this.userEvents.update((list) => [...list, { ...e, id: `u${Date.now()}` }]);
  }

  removeEvent(id: string): void {
    this.userEvents.update((list) => list.filter((e) => e.id !== id));
  }

  showToast(t: Toast): void {
    clearTimeout(this.toastTimer);
    this.toast.set(t);
    this.toastTimer = setTimeout(() => this.toast.set(null), 2800);
  }

  private toMail(d: ComposeDraft, id: string): Mail {
    return { id, from: 'me', to: [...d.to], subject: d.subject.trim() || '(No Subject)', body: d.body, photo: d.photo, date: Date.now(), read: true };
  }
}
