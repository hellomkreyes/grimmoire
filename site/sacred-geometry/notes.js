/* Music notes. For each figure: what you hear, how it is drawn, and tones to tap. Keep each to about 25 words.
   A tone is [label, notes]; a note is [when, pitch, loudness, length, left-right, kind], as in sound.js.
   Every number here is the one the page really uses: change figures.js or sound.js and change it here. */

const NOTES = (() => {
  const E = 136.1, V = 221.23, PHI = 1.618034;
  const one = (f, kind) => [[0, f, .16, kind === 'hum' ? 4 : 3, 0, kind]];
  const run = (fs, gap, kind) => fs.map((f, i) => [i * gap, f, .13, 2.6, 0, kind]);
  const five = [272, 306, 340, 408, 454];

  return {
    hum: {
      title: 'The hum under every shape',
      text: 'It is Earth’s year, doubled 32 times until we can hear it: 136.1 hertz. Charming arithmetic, after Hans Cousto, and not a law of nature.',
      tones: [['Earth’s year', one(E * 2)], ['The five notes', run(five, .45)]],
    },
    healing: {
      title: 'Healing tones?',
      text: 'Some say 432 hertz settles you and 528 mends you. The evidence is thin, and nothing shows either repairs DNA or pain. Trust your ears.',
      tones: [['Our 272', one(E * 2, 'hum')], ['432', one(432, 'hum')], ['528', one(528, 'hum')]],
    },
    circle: {
      drawn: 'Hold one end of the compass still and walk the other all the way round. That is the whole recipe.',
      heard: 'One long note, and halfway through, its fifth joins in.',
      tones: [['The note', one(272, 'hum')], ['Its fifth', one(408, 'hum')]],
    },
    triquetra: {
      drawn: 'Three equal circles, each centre on the other two. Keep the half of each that faces the middle.',
      heard: 'Three circles, three notes, passing one another round the knot.',
      tones: [['All three', run([272, 340, 408], .5)]],
    },
    egg: {
      drawn: 'Seven circles of one size, each touching its neighbours and never crossing them.',
      heard: 'Seven clear notes for the circles you see, and one soft one for the eighth you do not.',
      tones: [['All eight', run([272, 306, 340, 408, 454, 544, 612, 681], .4)]],
    },
    fruit: {
      drawn: 'Thirteen circles that touch: one in the middle and two along each of six spokes.',
      heard: 'Thirteen plucks, moving from the middle outwards.',
      tones: [['All thirteen', run([272, 306, 340, 408, 454, 544, 612, 681, 817, 907, 1089, 1225, 1361], .22, 'pluck')]],
    },
    solids: {
      drawn: 'Each solid is drawn edge by edge: six, twelve, twelve, thirty and thirty.',
      heard: 'Five slow notes, one for each solid, from the fewest faces to the most.',
      tones: [['All five', run([272, 306, 340, 408, 454], .7)]],
    },
    rose: {
      drawn: 'Draw the line from Earth to Venus for eight years and its tip loops five times. The fine threads join the two planets along the way.',
      heard: 'The two planets’ years, sped up until they sing. Earth plays 8 beats while Venus plays 13, and five high notes mark the petals.',
      tones: [['Earth', one(E * 2)], ['Venus', one(V * 2)], ['8 against 13', [...Array.from({ length: 9 }, (_, i) => [i * .75, E * 2, .13, 1.4, -.5]), ...Array.from({ length: 14 }, (_, i) => [i * 6 / 13, V * 2, .1, 1.2, .5])]]],
    },
    vesica: {
      drawn: 'Each circle’s centre sits on the other’s edge. Join both centres to the almond’s tip and every side of the triangle is equal.',
      heard: 'One long note for each circle, a perfect fifth apart. Where they overlap, two more notes appear between your ears.',
      tones: [['Lower note', one(272, 'hum')], ['Higher note', one(408, 'hum')], ['The overlap', [[0, 272, .12, 5, -.8, 'hum'], [0, 408, .1, 5, .8, 'hum'], [1.6, 544, .08, 4, 0], [1.6, 680, .05, 4, 0, 'hum']]]],
    },
    seed: {
      drawn: 'Step a circle’s radius around its own edge and it fits exactly six times. Those six marks are the outer centres.',
      heard: 'Seven circles, seven notes. As the seed paints itself, each note lands just as its circle closes.',
      tones: [['All seven', run([272, 306, 340, 408, 454, 544, 612], .5)]],
    },
    flower: {
      drawn: 'One circle, six around it, then twelve more. It could go on for ever, and the next ring would add eighteen.',
      heard: 'Nineteen bells open from the heart outward: one, then six, then twelve. Every round hands them to different petals.',
      tones: [['1, 6, then 12', [[0, 272, .16, 4, 0], ...[306, 340, 408, 454, 544, 612].map((f, i) => [.9 + i * .28, f, .1, 2.5, i % 2 ? .5 : -.5]), ...Array.from({ length: 12 }, (_, i) => [2.9 + i * .2, [544, 817, 612, 907, 681, 1089, 817, 612, 907, 544, 681, 1089][i], .06, 2.2, i % 2 ? -.6 : .6])]]],
    },
    metatron: {
      drawn: 'Thirteen centres, with every pair joined, makes 78 lines. Measure them and you find only seven different lengths.',
      heard: 'All 78 lines are plucked like harp strings. The longer the line, the lower the note.',
      tones: [['Shortest line', one(907, 'pluck')], ['Longest line', one(408, 'pluck')], ['All seven', run([907, 817, 681, 612, 544, 454, 408], .32, 'pluck')]],
    },
    merkaba: {
      drawn: 'Two tetrahedra, each the other’s mirror. When they line up, their eight corners are the corners of a cube.',
      heard: 'One pyramid climbs on your left while the other descends on your right, four steps against three, always sliding past each other.',
      tones: [['Rising', run([272, 340, 454, 612], .4)], ['Falling', run([907, 681, 544, 408], .53)], ['Together', [...[272, 340, 454, 612, 272, 340, 454, 612].map((f, i) => [i * .45, f, .11, 2, -.6]), ...[907, 681, 544, 408, 907, 681].map((f, i) => [i * .6, f, .08, 2, .6])]]],
    },
    yantra: {
      drawn: 'Nine triangles overlap to make 43 smaller ones. The hard part is getting three lines to cross at one point, again and again.',
      heard: 'Four rising notes for the upward triangles, five falling for the downward ones, then one low bell for the bindu.',
      tones: [['Four rising', run([272, 340, 408, 544], .5)], ['Five falling', run([907, 681, 544, 454, 340], .5)], ['The bindu', [[0, 272, .17, 6, 0], [0, 544, .07, 6, 0]]]],
    },
    torus: {
      drawn: 'Two sets of 84 threads wind opposite ways. Each slides along its own path, and your eye supplies the rolling.',
      heard: 'A Shepard tone: six copies of one note climb together, swapping places so quietly that it seems to rise for ever.',
      tones: [['One note of six', one(272)], ['All six at once', [34, 68, 136, 272, 544, 1089].map((f, i) => [0, f * 2, .07, 4, 0, 'hum'])]],
    },
    spiral: {
      drawn: 'Every quarter turn is 1.618 times wider. Behind it, 34 arms wind one way and 21 the other, like the seeds of a sunflower.',
      heard: 'Each note is the golden ratio higher than the last, and each wait is the golden ratio longer.',
      tones: [['The six notes', (() => { let t = 0; return Array.from({ length: 6 }, (_, i) => { const e = [t, E * PHI ** i, .16 * .82 ** i, 4, 0]; t += .28 * PHI ** i; return e; }); })()], ['Second note', one(220.2)], ['Venus', one(V)]],
    },
    vortex: {
      drawn: 'Two threads wind round fifteen times, pinching to almost nothing in the middle and opening out again.',
      heard: 'Notes rush down from above and up from below, faster and faster, until they meet on one quiet bell.',
      tones: [['The rush', [...Array.from({ length: 15 }, (_, i) => { const t = 5 * (1 - .82 ** i) / (1 - .82 ** 15); return [[t, [1633, 1361, 1225, 1089, 907, 817, 681, 612, 544][i * 8 / 14 | 0], .07, 1.4, .6], [t + .06, [272, 306, 340, 408, 454, 544][i * 5 / 14 | 0], .08, 1.4, -.6]]; }).flat(), [5.6, 544, .16, 5, 0]]], ['The still point', one(544)]],
    },
    sphere: {
      drawn: 'Twenty-two rings, each as wide as the sphere, tilted by the golden angle so they never bunch together.',
      heard: 'One endless chord. Its seven voices are all multiples of the hum, so they sound nearly like a single voice.',
      tones: [['Build the chord', [2, 3, 4, 5, 6, 8, 10].map((k, i) => [i * .5, E * k, .22 / k ** .6 * .7, 7 - i * .5, 0, 'hum'])]],
    },
  };
})();
