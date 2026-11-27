import { ContactId, Person } from './contacts';

export type Mailbox = 'inbox' | 'sent' | 'drafts' | 'trash' | 'calendar';

export interface Mail {
  id: string;
  from: Person;
  to: Person[];
  subject: string;
  body: string;
  photo?: string;
  date: number;
  read: boolean;
}

export interface ComposeDraft {
  draftId?: string;
  to: ContactId[];
  subject: string;
  body: string;
  photo?: string;
}

export interface CalEvent {
  id: string;
  /** yyyy-mm-dd */
  day: string;
  /** minutes after midnight */
  time: number;
  title: string;
  who: Person;
}
