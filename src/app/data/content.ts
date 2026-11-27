import { CONTACT_IDS, ContactId, KID_NAME, PHOTOS, Person } from './contacts';
import { CalEvent, Mail } from './models';

/** Small seeded random number generator, so the same email always looks the same. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(r: () => number, list: readonly T[]): T => list[Math.floor(r() * list.length)];

interface Template {
  subject: string;
  body: string;
  /** 1-based index into PHOTOS[sender] */
  photo?: number;
}

const GREETINGS: Record<ContactId, string[]> = {
  evie: [`Dear ${KID_NAME},`, `Hello ${KID_NAME}!`, `Meow ${KID_NAME}!`],
  smokey: [`Psst, ${KID_NAME}!`, `Hey ${KID_NAME}!`, `Mrrrow ${KID_NAME}!`],
  sadie: [`Woof! Hi ${KID_NAME}!`, `Hello from the farm, ${KID_NAME}!`, `Woof woof ${KID_NAME}!`],
  nanna: ['Hello darling,', `Hi ${KID_NAME}!`, 'Hello sweetheart,'],
  steve: ['Hey buddy!', `G'day ${KID_NAME}!`, 'Hi there!'],
  chris: ['Hi pal!', `Hey ${KID_NAME}!`, 'Hello!'],
};

const SIGNOFFS: Record<ContactId, string[]> = {
  evie: ['Purrs and cuddles,\nEvie 🐾', 'Love from your fluffy friend,\nEvie 🤍'],
  smokey: ['Mischief managed,\nSmokey 🖤', 'Your sneaky friend,\nSmokey 🐈‍⬛'],
  sadie: ['Waggy tail,\nSadie 🐶', 'Woof woof!\nSadie 🐾'],
  nanna: ['Lots of love,\nNoono & Nanna 💕', 'Hugs and kisses,\nNoono & Nanna xoxo'],
  steve: ['Cheers,\nSteve', 'See ya soon,\nSteve 👋'],
  chris: ['See ya,\nChris 👋', 'Bye for now!\nChris'],
};

const TEMPLATES: Record<ContactId, Template[]> = {
  evie: [
    { subject: 'My fur is SO fluffy today', body: 'I had my brush this morning and now I look like a big fluffy cloud! ☁️ Do you want to pat me? I promise I will purr.', photo: 1 },
    { subject: 'Big yawn', body: 'I just woke up from my nap and did the BIGGEST yawn. Can you do a big yawn too? Ready... YAAAWN! 🥱', photo: 2 },
    { subject: 'I am watching you', body: "I'm sitting very still and looking at you with my big round eyes. I'm not hungry. Okay, maybe a little bit hungry. 🐟", photo: 3 },
    { subject: 'Shhh... nap time', body: "I found the comfiest bed in the whole house. I'm going to sleep for a looong time. Shhh! 😴", photo: 4 },
    { subject: 'Do you like my blue eyes?', body: 'Everybody says I have the prettiest blue eyes. What colour are your eyes? 💙', photo: 5 },
    { subject: 'Treats please?', body: "Meow meow. That means \"can I please have a treat?\" in cat. 🐟" },
    { subject: 'The sunbeam is back!', body: "There is a warm sunny spot on the carpet and I am lying right in the middle of it. It's the best. ☀️" },
    { subject: 'Smokey is being silly', body: "Smokey is running around the house AGAIN. I'm a fancy cat, so I'm just going to sit here and watch. 💅" },
    { subject: 'I caught a sock', body: 'I found a sock under the bed and I caught it! It did not try to run away. 🧦' },
    { subject: 'Purrrrrrr', body: 'Can you hear me purring? Put your ear really close... purrrrrrrrr. That means I love you. 💕', photo: 1 },
  ],
  smokey: [
    { subject: 'I WON the tug of war', body: 'Grrr! I pulled and pulled on the rope and I WON. I am the strongest kitty in the world. 💪', photo: 1 },
    { subject: 'Playtime!!!', body: 'Wanna play? I have a toy and I am going to pounce on it. Ready... set... POUNCE! 🐾', photo: 2 },
    { subject: 'Baby picture of me', body: 'This is me when I was a tiny kitten. I was still black and still very naughty! 🖤', photo: 3 },
    { subject: 'Paper is my favourite toy', body: 'Crinkle crinkle crinkle! Who needs fancy toys when you have paper? 📄', photo: 4 },
    { subject: 'Can you see me?', body: "I'm hiding in the dark. Can you see my yellow eyes? BOO! 👀", photo: 5 },
    { subject: 'Oops', body: "I may have knocked a cup off the table. It went CRASH. It wasn't me. Okay... it was me. 🙈" },
    { subject: 'Zoomies at midnight', body: 'Last night I ran up and down the hallway one hundred times. Zoom zoom zoom! 💨' },
    { subject: 'I found a box', body: "Somebody left a box on the floor. It's MY box now. If I fits, I sits. 📦" },
    { subject: 'Hide and seek?', body: "Let's play hide and seek. I'll hide... ready... you'll never find me under the bed! 🛏️" },
    { subject: 'Evie is sleeping again', body: 'Evie is asleep. Should I poke her with my paw? Just a tiny poke? Hehehe. 😼' },
  ],
  sadie: [
    { subject: 'Running in the field!', body: 'I ran SO fast through the long grass on the farm today. My ears were flapping in the wind! 🐶', photo: 1 },
    { subject: 'Meet my friend Goldie', body: 'This is my friend Goldie. She likes to sit on the hay bales and have naps in the sun. 🌾', photo: 2 },
    { subject: 'Look how big the farm is', body: 'The farm is SO big. There are hills and trees and lots of room to run and run and run!', photo: 3 },
    { subject: 'The cows say MOO', body: 'I went to say hello to the cows today. They said MOOOOO. Can you say moo? 🐄', photo: 4 },
    { subject: 'Counting sheep', body: 'I helped the farmer bring all the sheep in. Baa baa! How many sheep can you count? 🐑', photo: 5 },
    { subject: 'The chickens laid eggs!', body: 'I went to the chicken coop and the chickens said bawk bawk! They laid lots of eggs for breakfast. 🥚', photo: 6 },
    { subject: 'Tractor ride!', body: 'The farmer drove the big green tractor today. It goes brrrrrm brrrrrm! 🚜', photo: 7 },
    { subject: 'Baby lambs!', body: 'Two new baby lambs were born on the farm! They are so little and wobbly. 🐑🐑', photo: 8 },
    { subject: 'Puppies and a chicken', body: 'My puppy friends tried to play with a chicken. The chicken was NOT impressed. 🐔', photo: 9 },
    { subject: 'Quack quack', body: 'The ducks were sitting on their little house by the pond. Quack quack! 🦆', photo: 10 },
    { subject: 'I jumped in a puddle', body: 'It rained on the farm and I jumped in the BIGGEST muddy puddle. SPLASH! Now I need a bath. 💦' },
    { subject: 'Guess what I found', body: 'I found a really big stick! It is the best stick on the whole farm. Want to throw it for me? 🦴' },
  ],
  nanna: [
    { subject: 'Pancakes for breakfast', body: 'Noono made pancakes this morning with lots of berries on top. We wish you were here to eat them with us! 🥞', photo: 1 },
    { subject: 'Our garden is so pretty', body: 'The flowers in our garden are all purple and pink now. Nanna says they are the prettiest ones yet. 💜', photo: 2 },
    { subject: 'Orange tulips', body: 'Look at these lovely orange tulips! When you come over, you can help us water them. 🌷', photo: 3 },
    { subject: 'We baked a cake!', body: 'We baked a big chocolate cake. Yum yum! Come over and help us eat it! 🎂', photo: 4 },
    { subject: 'A butterfly visited', body: 'A beautiful butterfly landed on the flowers today. It flapped its wings and flew away. 🦋', photo: 5 },
    { subject: 'We saw a rainbow', body: 'After the rain there was a big rainbow in the sky. Can you name all the colours? 🌈', photo: 6 },
    { subject: 'Teddy says hello', body: "Teddy is waiting on the couch for your next visit. He's wearing his warm scarf. 🧸", photo: 7 },
    { subject: 'We miss you!', body: 'We miss you so much! Give everyone a big hug from us. See you very soon! 🤗' },
    { subject: 'Big hugs', body: 'Sending you the biggest hugs and kisses in the whole wide world. XOXO 💕' },
    { subject: 'Story time', body: 'Nanna found your favourite book on the shelf. We will read it together next time! 📚' },
  ],
  steve: [
    { subject: 'Up, up and away!', body: 'I saw a giant yellow hot air balloon floating in the sky today. Imagine flying up there with the birds! 🎈', photo: 1 },
    { subject: 'I built a snowman', body: 'It was SO cold! I built a snowman and gave him a hat and a carrot nose. ⛄', photo: 2 },
    { subject: 'Ice cream time', body: 'I got the biggest rainbow ice cream ever. It was melting everywhere! 🍦', photo: 3 },
    { subject: 'Sandcastles', body: 'At the beach we built a sandcastle. Then a big wave came and SPLASHED it! 🏖️', photo: 4 },
    { subject: 'Knock knock', body: "Knock knock!\nWho's there?\nCow.\nCow who?\nCows go MOO, not who! 🐮😂" },
    { subject: 'High five!', body: 'Just sending you a great big high five! ✋ Now you send one back!' },
    { subject: 'Dance party', body: "I'm having a dance party in the kitchen. Wiggle your arms! Wiggle your legs! 💃🕺" },
  ],
  chris: [
    { subject: 'Slide time!', body: 'Went to the playground and went down the slide about a hundred times. Wheee! 🛝', photo: 1 },
    { subject: 'Party cake!', body: 'Look at this cake! It has candles AND sparkles. Make a wish! ✨🎂', photo: 2 },
    { subject: 'Double rainbow!', body: 'Not one, but TWO rainbows! Have you ever seen two at once? 🌈🌈', photo: 3 },
    { subject: 'A snowman by the river', body: 'Somebody made a snowman down by the river. I said hello but he was too cold to talk. ☃️', photo: 4 },
    { subject: 'Wanna play?', body: "Do you want to play blocks later? Let's build the tallest tower ever! 🧱" },
    { subject: 'Dinosaur roar', body: "I'm being a dinosaur today. ROOOAAAR! 🦖 Can you roar back?" },
    { subject: 'Bubbles!', body: 'I blew SO many bubbles in the backyard. Pop pop pop! 🫧' },
  ],
};

const REPLIES: Record<ContactId, string[]> = {
  evie: [
    'Thank you for your email! I read it while sitting on a soft pillow. Purrrrr. 💕',
    'Your email made my whiskers wiggle with happiness! 😺',
  ],
  smokey: [
    'I got your email! I read it, then I sat on the keyboard. Sorry about that. sdfjkhsdfkjh 😹',
    'Ooh, an email! That was almost as good as a cardboard box. 📦',
  ],
  sadie: [
    'WOOF! I got your email! My tail is wagging SO fast right now! 🐶',
    'Thanks for writing to me! I told all the cows and sheep about it. Moo! Baa! 🐄🐑',
  ],
  nanna: [
    'Thank you for your lovely email, darling! It made Noono and Nanna smile so big. We love you! 💕',
    'What a wonderful email! We put it on the fridge. Big hugs! 🤗',
  ],
  steve: ['Awesome email, buddy! You are the best emailer I know. 🙌', 'Thanks mate! That made my day. ✋'],
  chris: ['Ha! Great email! Talk soon, pal! 😄', 'Got it! You are so good at emails. 👍'],
};

export function generateMail(index: number, base: number): Mail {
  const r = rng(index * 7919 + 13);
  const from = pick(r, CONTACT_IDS);
  const t = pick(r, TEMPLATES[from]);
  const body = [pick(r, GREETINGS[from]), t.body, pick(r, SIGNOFFS[from])].join('\n\n');
  return {
    id: `g${index}`,
    from,
    to: ['me'],
    subject: t.subject,
    body,
    photo: t.photo ? PHOTOS[from][t.photo - 1] : undefined,
    // ~3 hours apart, always getting older as you scroll
    date: base - Math.round((index * 3.2 + r() * 2.5) * 3_600_000),
    read: index < 5 ? false : r() > 0.2,
  };
}

export function makeReply(from: ContactId, subject: string): Mail {
  const r = Math.random;
  const body = [pick(r, GREETINGS[from]), pick(r, REPLIES[from]), pick(r, SIGNOFFS[from])].join('\n\n');
  return {
    id: `r${Date.now()}${Math.floor(r() * 1000)}`,
    from,
    to: ['me'],
    subject: subject.startsWith('Re:') ? subject : `Re: ${subject || 'Your email'}`,
    body,
    photo: r() < 0.7 ? pick(r, PHOTOS[from]) : undefined,
    date: Date.now(),
    read: false,
  };
}

// ---------- Calendar ----------

const EVENT_POOL: { title: string; who: Person }[] = [
  { title: 'Brushing time 🪮', who: 'evie' },
  { title: 'Nap in the sunbeam ☀️', who: 'evie' },
  { title: "Evie's fancy bath 🛁", who: 'evie' },
  { title: 'Midnight zoomies 💨', who: 'smokey' },
  { title: 'Box inspection 📦', who: 'smokey' },
  { title: 'Hide and seek 🙈', who: 'smokey' },
  { title: 'Feed the chickens 🐔', who: 'sadie' },
  { title: 'Tractor ride 🚜', who: 'sadie' },
  { title: 'Splash in puddles 💦', who: 'sadie' },
  { title: 'Herd the sheep 🐑', who: 'sadie' },
  { title: 'Pancake breakfast 🥞', who: 'nanna' },
  { title: 'Visit Noono & Nanna 🏡', who: 'nanna' },
  { title: 'Video call 📞', who: 'nanna' },
  { title: 'Ice cream trip 🍦', who: 'steve' },
  { title: 'Beach day 🏖️', who: 'steve' },
  { title: 'Playground 🛝', who: 'chris' },
  { title: 'Bubbles in the yard 🫧', who: 'chris' },
  { title: 'Bath time 🛁', who: 'me' },
  { title: 'Story time 📚', who: 'me' },
  { title: 'Walk in the park 🌳', who: 'me' },
];

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function eventsForDay(d: Date): CalEvent[] {
  const r = rng(d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate());
  const count = Math.floor(r() * 3);
  const key = dayKey(d);
  const used = new Set<number>();
  const out: CalEvent[] = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(r() * EVENT_POOL.length);
    if (used.has(idx)) continue;
    used.add(idx);
    out.push({ id: `${key}-${idx}`, day: key, time: (8 + Math.floor(r() * 10)) * 60 + (r() < 0.5 ? 0 : 30), ...EVENT_POOL[idx] });
  }
  return out;
}

