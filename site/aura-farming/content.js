// All the words live here.
// The cover. Change the name here; index.html's <title> should match.
export const COVER = { title: 'Aura Farming 101', sub: 'A field guide to the unseen body', open: 'Open the book' };
export const HOME = {
  title: 'Mind the glow',
  html: `<p>Come in, and do sit down. The young people speak of aura farming, which is the art of standing about looking magnificent until the air agrees with you. The old traditions were at it long before, with rather more breathing. They describe a second body made of light and attention, and tonight we study yours.</p>
`,
  more: `<p>Five short chapters. Each ends with a single question, and the right answer opens the next one and lends your figure a few more rays. Answer all five and see what you have been lighting.</p>
<p class="fine">This is a book of practice and wonder. It does not diagnose or heal anything.</p>`,
  go: 'Begin with the aura'
};
export const LESSONS = {
  aura: {
    nav: 'Aura', title: 'The aura, layer by layer',
    html: `<p>Think of an onion, or of a certain ogre who was very firm on the subject of layers. One common way of counting gives you seven, nested around you from the skin outward. Peel them gently, from the outside in.</p>`,
    done: 'Seven layers peeled, and you are still perfectly intact. Splendid.',
    q: {
      ask: 'Which layer sits closest to your skin?',
      // [answer, what the book says back]; the first is the right one, and they are shuffled on the page
      a: [
        ['The etheric', 'Just so. It hugs you like a well-knitted jumper, and every other layer builds outward from it.'],
        ['The ketheric', 'That one is the golden outer shell, as far from the skin as one can get. Peel a little further in.'],
        ['The astral', 'A fine guess, but the astral floats in the middle, minding your friendships. Look nearer the skin.']
      ]
    }
  },
  chakras: {
    nav: 'Chakras', title: 'The seven chakras',
    html: `<p>Chakra is Sanskrit for wheel. Picture seven of them, threaded like lanterns on a string from the base of your spine to the top of your head. Each is drawn as a lotus, and each has its own number of petals.</p>
<p>Light them from the ground up, one at a time. A tall tower does like to have its foundations in first.</p>`,
    note: 'The rainbow colours are a modern, Western habit. Older texts paint the lotuses quite differently, and count them differently too.',
    done: 'All seven lit, root to crown. You could guide ships.',
    q: {
      ask: 'You know precisely what you want to say, and the words will not come out. Which lotus would you tend?',
      // [answer, what the book says back]; the first is the right one, and they are shuffled on the page
      a: [
        ['The throat', 'Quite right. Sixteen petals, and every one of them on the side of you speaking up.'],
        ['The root', 'The root keeps you steady, which does help, but it is not the one that does the talking. Try higher.'],
        ['The crown', 'Too lofty by half. Come down a little, to where the voice lives.']
      ]
    }
  },
  namaskar: {
    nav: 'Namaskar', title: 'Namaskar, the meeting of palms',
    html: `<p>Two palms, pressed together before the heart. It is a greeting, a thank you and a small closing of the circuit all at once. Bring the hands to one another, slowly, as though you had all evening.</p>
<p>The word joins two bits of Sanskrit: <em>namas</em>, a bow, and <em>kara</em>, making or doing. You are, quite literally, making a bow.</p>
`,
    after: `<p>Then try it with your own. Press, notice the warmth, breathe out. Many traditions say the energy of both sides meets there.</p>`,
    done: 'There. The light in you has said hello to the light in you.',
    q: {
      ask: 'Taken word by word, what are you doing when you offer namaskar?',
      // [answer, what the book says back]; the first is the right one, and they are shuffled on the page
      a: [
        ['Making a bow', 'Precisely. A whole bow, folded small enough to fit between two palms.'],
        ['Casting a shield', 'Dramatic, and I do admire it, but nobody here needs defending. Look at the two Sanskrit words again.'],
        ['Making a wish', 'Save that for the candles. The word is about honouring whoever stands in front of you.']
      ]
    }
  },
  eye: {
    nav: 'Third eye', title: 'The third eye and the rose',
    html: `<p>Between the brows, a little above them, sits what yogis call ajna and most of us call the third eye. It is the seat of the inner picture.</p>
`,
    before: `<p>When you are ready, press the button, close your eyes, and picture a rose. Its colour is entirely your affair. Give it three slow breaths.</p>`,
    done: 'And there it blooms. Whatever colour you saw was the correct one.',
    q: {
      ask: 'Which of these is a job for the third eye?',
      // [answer, what the book says back]; the first is the right one, and they are shuffled on the page
      a: [
        ['Seeing a rose that is not in the room', 'Beautifully done. That is the inner picture, and you have just been practising it.'],
        ['Reading the bottom line at the optician', 'That is work for the ordinary two, and perhaps some spectacles. The third looks inward.'],
        ['Spotting a friend across the street', 'Do wave, but use the regular pair. The third eye looks the other way.']
      ]
    }
  },
  downloads: {
    nav: 'Downloads', title: 'Spiritual downloads',
    html: `<p>Sometimes an idea does not feel built. It arrives, whole and addressed to you, in the shower or on the bus. Witches of a certain vintage of internet call this a download.</p>
`,
    before: `<p>Tap any you have noticed lately. Nothing is scored, and “none yet” is a perfectly respectable answer.</p>`,
    caution: 'One sensible word before we go on. Ringing ears and tingling can be the body talking. If they keep on, or arrive with dizziness, chest pain, numbness or weakness, please see a doctor promptly.',
    signs: ['A quiet knowing', 'A whole melody', 'Repeating dreams', 'Goosebumps', 'Repeating numbers', 'A tingly crown', 'Ringing ears', 'Odd-hour ideas'],
    done: 'Received. Write the best one down before it wanders off.',
    q: {
      ask: 'Your ears have been ringing for a week and now you feel dizzy. What does a sensible witch do?',
      // [answer, what the book says back]; the first is the right one, and they are shuffled on the page
      a: [
        ['Sees a doctor', 'Exactly right. The universe will happily hold your messages while you are at the appointment.'],
        ['Waits for the rest of the message', 'Patience is a virtue, but not here. Read the sensible word above once more.'],
        ['Buys a crystal the size of a toaster', 'Tempting, always. Something else ought to come first, though. Look again at the sensible word.']
      ]
    }
  }
};
// one common seven-layer count, outermost last. Descriptions are our own.
export const LAYERS = [
  ['Etheric', 'A close, humming outline of the body. The one said to mind your vigour.', '#7fd8ff'],
  ['Emotional', 'Weather in colour. Moods pass through it like clouds.', '#ff8fd8'],
  ['Mental', 'The busy one, full of thoughts, lists and that reply you never sent.', '#ffe27a'],
  ['Astral', 'The bridge between you and other people. Where fondness is felt.', '#7ff0b8'],
  ['Etheric template', 'A blueprint of the body, and the home of your true voice.', '#6aa8ff'],
  ['Celestial', 'Devotion and awe. The part of you that cries at a good chorus.', '#c9a6ff'],
  ['Ketheric', 'The golden outer shell, said to hold all the others together.', '#ffd27a']
];
// root to crown. petals: the traditional count (the crown's thousand is drawn as 48). Facts match chibimuere.com/exhale.
export const CHAKRAS = [
  ['Root', 'Muladhara', 'the base of the spine', 'four petals', 4, 'Safety, steadiness and the plain fact of having a floor.', '#ff5a5a'],
  ['Sacral', 'Svadhisthana', 'just below the navel', 'six petals', 6, 'Feeling, pleasure and making things for the joy of it.', '#ff9340'],
  ['Solar plexus', 'Manipura', 'just above the navel', 'ten petals', 10, 'Will and nerve. The small furnace that gets you out of the door.', '#ffd83d'],
  ['Heart', 'Anahata', 'the centre of the chest', 'twelve petals', 12, 'Love, grief and the courage to stay soft.', '#4fdc8f'],
  ['Throat', 'Vishuddha', 'the throat', 'sixteen petals', 16, 'Your voice, and the truth it has been carrying about.', '#4cc3ff'],
  ['Third eye', 'Ajna', 'between the brows', 'two petals', 2, 'Insight and the inner picture. It has a chapter of its own shortly.', '#8f93ff'],
  ['Crown', 'Sahasrara', 'the top of the head', 'a thousand petals', 48, 'Wonder, and belonging to something larger than your to-do list.', '#d79bff']
];
export const SECRET = {
  title: 'The hidden door',
  html: `<p>Five right answers, and look at you, throwing rays in every direction like a cathedral window at noon. You have met your layers, your lanterns, your palms, your inner rose and your own incoming post.</p>
<p>The door behind this one leads to a quiet place to breathe and let a heavy thought float off.</p>`,
  href: 'https://chibimuere.com/exhale/',
  link: 'Go through to Exhale'
};
