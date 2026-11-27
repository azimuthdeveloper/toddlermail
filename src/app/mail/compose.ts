import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { MailStore } from '../mail-store';
import { ALL_PHOTOS, CONTACT_LIST, ContactId } from '../data/contacts';
import { ComposeDraft } from '../data/models';
import { Avatar } from '../ui/avatar';
import { Icon } from '../ui/icon';

const STICKERS = ['😀', '😘', '❤️', '🐱', '🐶', '🐄', '🐑', '🦆', '🚜', '🌈', '⭐️', '🎂', '🍦', '🌸', '🦖', '👋'];

@Component({
  selector: 'app-compose',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Avatar, Icon],
  host: { class: 'sheet-backdrop' },
  template: `
    <div class="sheet" role="dialog" aria-label="New Message">
      <header class="sheet-bar">
        <button class="bar-btn" type="button" (click)="cancel()">Cancel</button>
        <span class="sheet-title">{{ subject().trim() || 'New Message' }}</span>
        <button class="send-btn" type="button" [disabled]="!to().length" (click)="send()" aria-label="Send">
          <app-icon name="up" [size]="22" [weight]="3" />
        </button>
      </header>

      <div class="scroll sheet-body">
        <div class="field to-field">
          <span class="field-label">To:</span>
          <div class="friend-picker">
            @for (c of contacts; track c.id) {
              <button type="button" class="friend" [class.on]="to().includes(c.id)" (click)="toggle(c.id)">
                <app-avatar [who]="c.id" [size]="52" />
                <span>{{ c.name }}</span>
              </button>
            }
          </div>
        </div>
        @if (!to().length) {
          <div class="hint">👆 Tap a friend to send your email to them</div>
        }
        <label class="field">
          <span class="field-label">Subject:</span>
          <input type="text" [value]="subject()" (input)="subject.set(val($event))" autocomplete="off" />
        </label>

        <textarea #bodyEl class="compose-body" [value]="body()" (input)="body.set(val($event))"
          placeholder="Write your email here…"></textarea>

        @if (photo(); as p) {
          <div class="attached">
            <img [src]="p" alt="" draggable="false" />
            <button type="button" class="attached-x" aria-label="Remove photo" (click)="photo.set(undefined)">
              <app-icon name="close" [size]="18" [weight]="3" />
            </button>
          </div>
        }

        <div class="stickers">
          @for (s of stickers; track s) {
            <button type="button" (click)="addSticker(s)">{{ s }}</button>
          }
        </div>

        <button type="button" class="photo-toggle" (click)="showPhotos.set(!showPhotos())">
          <app-icon name="photo" [size]="22" /> {{ showPhotos() ? 'Hide photos' : 'Add a photo' }}
        </button>
        @if (showPhotos()) {
          <div class="photo-grid">
            @for (p of photos; track p) {
              <button type="button" [class.on]="photo() === p" (click)="choosePhoto(p)">
                <img [src]="p" alt="" loading="lazy" draggable="false" />
              </button>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class Compose {
  private readonly store = inject(MailStore);
  private readonly initial: ComposeDraft = this.store.compose() ?? { to: [], subject: '', body: '' };
  private readonly bodyEl = viewChild<ElementRef<HTMLTextAreaElement>>('bodyEl');

  protected readonly contacts = CONTACT_LIST;
  protected readonly stickers = STICKERS;
  protected readonly photos = ALL_PHOTOS;

  protected readonly to = signal<ContactId[]>(this.initial.to);
  protected readonly subject = signal(this.initial.subject);
  protected readonly body = signal(this.initial.body);
  protected readonly photo = signal<string | undefined>(this.initial.photo);
  protected readonly showPhotos = signal(false);

  private readonly draft = computed<ComposeDraft>(() => ({
    draftId: this.initial.draftId,
    to: this.to(),
    subject: this.subject(),
    body: this.body(),
    photo: this.photo(),
  }));

  protected val(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  protected toggle(id: ContactId): void {
    this.to.update((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  }

  protected addSticker(s: string): void {
    this.body.update((b) => b + s);
    this.bodyEl()?.nativeElement.focus();
  }

  protected choosePhoto(p: string): void {
    this.photo.set(p);
    this.showPhotos.set(false);
  }

  protected cancel(): void {
    this.store.closeCompose(this.draft());
  }

  protected send(): void {
    if (this.to().length) this.store.send(this.draft());
  }
}
