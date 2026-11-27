export type ContactId = 'evie' | 'smokey' | 'sadie' | 'nanna' | 'steve' | 'chris';
export type Person = ContactId | 'me';

/** What the friends call the little one in their emails. Change it to their name! */
export const KID_NAME = 'little one';

export interface Contact {
  id: ContactId;
  name: string;
  email: string;
  avatar: string;
  color: string;
}

export const CONTACTS: Record<ContactId, Contact> = {
  evie: { id: 'evie', name: 'Evie', email: 'evie@meow.mail', avatar: 'avatars/evie.jpg', color: '#ff2d55' },
  smokey: { id: 'smokey', name: 'Smokey', email: 'smokey@meow.mail', avatar: 'avatars/smokey.jpg', color: '#af52de' },
  sadie: { id: 'sadie', name: 'Sadie', email: 'sadie@farm.mail', avatar: 'avatars/sadie.jpg', color: '#34c759' },
  nanna: { id: 'nanna', name: 'Noono & Nanna', email: 'nanna@family.mail', avatar: 'avatars/nanna.jpg', color: '#ff9500' },
  steve: { id: 'steve', name: 'Steve', email: 'steve@friends.mail', avatar: 'avatars/steve.jpg', color: '#007aff' },
  chris: { id: 'chris', name: 'Chris', email: 'chris@friends.mail', avatar: 'avatars/chris.jpg', color: '#30b0c7' },
};

export const CONTACT_IDS = Object.keys(CONTACTS) as ContactId[];
export const CONTACT_LIST = CONTACT_IDS.map((id) => CONTACTS[id]);

const PHOTO_COUNT: Record<ContactId, number> = { evie: 5, smokey: 5, sadie: 10, nanna: 7, steve: 4, chris: 4 };

export const PHOTOS = Object.fromEntries(
  CONTACT_IDS.map((id) => [id, Array.from({ length: PHOTO_COUNT[id] }, (_, i) => `photos/${id}-${i + 1}.jpg`)]),
) as Record<ContactId, string[]>;

export const ALL_PHOTOS = CONTACT_IDS.flatMap((id) => PHOTOS[id]);

export function nameOf(p: Person): string {
  return p === 'me' ? 'Me' : CONTACTS[p].name;
}

export function colorOf(p: Person): string {
  return p === 'me' ? '#5856d6' : CONTACTS[p].color;
}
