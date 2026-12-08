// Manitoba Micro data: a catalogue of microbes (one entry per MAG or genus) and the
// slides (water samples) that mix them.
//
// DEMO DATA. The three slides below are illustrative mixes, loosely weighted by the
// phylum totals of the freshwater co-assembly GTDB screen (gtdb_screen/summary_by_phylum.tsv).
// Real slides will be generated from per-sample MAG abundance tables: one sample entry
// per water sample, with `mix` keyed by MAG id and `abundance` = relative cell abundance.
//
// Taxon fields
//   name, nickname, group (phylum, kid-readable), domain
//   color        fill colour (each microbe gets its own)
//   morph        coccus | rod | vibrio | spiral | filament | colony | star | budding |
//                stalked | spore | magneto | squircle | tiny | double
//   len, wid     size in micrometres (cartoon-scaled; filaments/colonies are one unit)
//   move         swim | dart | glide | drift | north | corkscrew | hitch
//   amp, speed   wander radius (µm) and pace for the motion layer
//   flagella     none | polar | peri | tuft | inside
//   traits       short tags shown as chips; later these become genotype-driven phenotypes
//   hello        first-person intro line (kid voice)
//   facts        2–4 short, true statements
//   genomeMb     typical genome size (millions of DNA letters), when well known
//   mood         face style: happy | sleepy | fierce | shy | sparkle | cool
window.MM_DATA = {
  cellsPerMl: 1e6,
  mountedMl: 1,

  taxa: {
    limno: {
      name: 'Limnohabitans', nickname: 'Limmy', group: 'Pseudomonadota', domain: 'Bacteria',
      color: '#4fb6ff', morph: 'rod', len: 1.6, wid: 0.75, move: 'swim', amp: 14, speed: 1.0,
      flagella: 'polar', mood: 'happy',
      traits: ['swimmer', 'sugar eater', 'fast grower'],
      hello: "Hi! I'm Limmy. I zoom around lakes all over the world, gobbling up the sugary leftovers that algae leak into the water.",
      facts: [
        'Limnohabitans is one of the most common bacteria in lakes and ponds.',
        'It grows fast when algae bloom and release food into the water.',
        'Tiny protists love to eat it, so it is an important link in the lake food web.'
      ],
      genomeMb: 3.5
    },
    polynuc: {
      name: 'Polynucleobacter', nickname: 'Polly', group: 'Pseudomonadota', domain: 'Bacteria',
      color: '#ff7eb6', morph: 'rod', len: 1.1, wid: 0.6, move: 'drift', amp: 0.5, speed: 0.4,
      flagella: 'none', mood: 'shy',
      traits: ['everywhere', 'small genome', 'some live inside ciliates'],
      hello: "Hello, I'm Polly. I'm small and I don't swim, but you can find my family in almost every freshwater lake on Earth!",
      facts: [
        'Polynucleobacter lives in nearly every lake and pond that has been studied.',
        'Some of its relatives live inside single-celled ciliates and the ciliate cannot survive without them.',
        'Free-living Polynucleobacter has a small, tidy genome of about 2 million DNA letters.'
      ],
      genomeMb: 2.0
    },
    caulo: {
      name: 'Caulobacter', nickname: 'Cauli', group: 'Pseudomonadota', domain: 'Bacteria',
      color: '#ffb23f', morph: 'stalked', len: 2.0, wid: 0.6, move: 'swim', amp: 10, speed: 0.8,
      flagella: 'polar', mood: 'happy',
      traits: ['two-in-one life cycle', 'super glue'],
      hello: "I'm Cauli! When I divide, one of me grows a sticky stalk and stays put, and the other gets a tail and swims off to explore.",
      facts: [
        'Every time Caulobacter divides it makes two different cells: a stalked cell and a swimming cell.',
        'The tip of its stalk makes one of the strongest glues found in nature.',
        'Scientists use Caulobacter to study how a cell knows its front from its back.'
      ],
      genomeMb: 4.0
    },
    flavo: {
      name: 'Flavobacterium', nickname: 'Flavi', group: 'Bacteroidota', domain: 'Bacteria',
      color: '#ffe14d', morph: 'rod', len: 3.2, wid: 0.6, move: 'glide', amp: 8, speed: 0.5,
      flagella: 'none', mood: 'cool',
      traits: ['glider', 'yellow pigment', 'breaks down big molecules'],
      hello: "Yo, I'm Flavi. No tail for me, I glide! Tiny conveyor belts on my skin pull me along surfaces.",
      facts: [
        'Flavobacterium moves by gliding: proteins on its surface run like a conveyor belt.',
        'Its bright yellow colour comes from a pigment called flexirubin.',
        'It can break down big tough molecules like chitin, the stuff in insect and crustacean shells.'
      ],
      genomeMb: 4.0
    },
    fluvi: {
      name: 'Fluviicola', nickname: 'Fluvi', group: 'Bacteroidota', domain: 'Bacteria',
      color: '#ff8a65', morph: 'rod', len: 2.2, wid: 0.55, move: 'glide', amp: 6, speed: 0.4,
      flagella: 'none', mood: 'happy',
      traits: ['bloom follower', 'recycler'],
      hello: "I'm Fluvi, the clean-up crew! When an algae bloom ends, I help recycle all the leftovers.",
      facts: [
        'Fluviicola was first found in a river (fluvius means river in Latin).',
        'It becomes common after algae blooms, when there are lots of dead cells to recycle.'
      ],
      genomeMb: 4.6
    },
    nanopel: {
      name: 'Ca. Nanopelagicus', nickname: 'Nano', group: 'Actinomycetota', domain: 'Bacteria',
      color: '#a77bff', morph: 'vibrio', len: 0.8, wid: 0.35, move: 'drift', amp: 0.6, speed: 0.5,
      flagella: 'none', mood: 'sparkle',
      traits: ['tiny', 'light-powered pump', 'needs its neighbours'],
      hello: "Psst, down here! I'm Nano, one of the tiniest free-living cells. There are LOTS of us in most lakes.",
      facts: [
        'This group (called acI) is often the most common bacterium in lakes.',
        'Its cells are so small that hundreds of them would fit across the width of a hair.',
        'It uses a light-powered protein pump called actinorhodopsin to help make energy.',
        'It cannot make some vitamins itself, so it relies on neighbouring microbes.'
      ],
      genomeMb: 1.2
    },
    verruco: {
      name: 'Verrucomicrobium', nickname: 'Verru', group: 'Verrucomicrobiota', domain: 'Bacteria',
      color: '#5ee0a0', morph: 'star', len: 1.6, wid: 1.6, move: 'drift', amp: 0.6, speed: 0.3,
      flagella: 'none', mood: 'happy',
      traits: ['spiky arms', 'complex-sugar eater'],
      hello: "Hiya, I'm Verru! My name means 'warty microbe' because of my bumpy little arms.",
      facts: [
        'Verrucomicrobium grows arm-like extensions called prosthecae.',
        'Many of its relatives eat complex sugars made by algae.'
      ],
      genomeMb: 8.0
    },
    plancto: {
      name: 'Planctopirus', nickname: 'Planky', group: 'Planctomycetota', domain: 'Bacteria',
      color: '#ff5fa2', morph: 'budding', len: 1.8, wid: 1.3, move: 'swim', amp: 5, speed: 0.35,
      flagella: 'polar', mood: 'happy',
      traits: ['buds instead of splitting', 'folded inner membranes'],
      hello: "I'm Planky! Most bacteria split in half, but I grow a little bud, like a balloon blowing up a baby balloon.",
      facts: [
        'Planctomycetes reproduce by budding instead of splitting in two.',
        'Their insides have unusual folded membranes that puzzled scientists for years.',
        'Some relatives, called anammox bacteria, can eat ammonium without any oxygen.'
      ],
      genomeMb: 5.5
    },
    synecho: {
      name: 'Synechococcus', nickname: 'Syn', group: 'Cyanobacteriota', domain: 'Bacteria',
      color: '#2fd3c4', morph: 'coccus', len: 1.0, wid: 1.0, move: 'drift', amp: 0.5, speed: 0.3,
      flagella: 'none', mood: 'sparkle',
      traits: ['sunlight powered', 'makes oxygen'],
      hello: "Good morning! I'm Syn. I make my own food from sunlight and breathe out oxygen while I do it.",
      facts: [
        'Synechococcus is a cyanobacterium: it does photosynthesis like a plant.',
        'Cyanobacteria were the first living things to fill Earth\'s air with oxygen, billions of years ago.',
        'Its blue-green colour comes from a pigment called phycocyanin.'
      ],
      genomeMb: 2.7
    },
    microcystis: {
      name: 'Microcystis', nickname: 'Misty', group: 'Cyanobacteriota', domain: 'Bacteria',
      color: '#7ed957', morph: 'colony', len: 6, wid: 6, move: 'drift', amp: 1.2, speed: 0.15,
      flagella: 'none', mood: 'cool',
      traits: ['lives in a crowd', 'floats with gas bubbles', 'bloom maker'],
      hello: "We're Misty! We live together in a jelly blob and use tiny gas bubbles to float up to the sunlight.",
      facts: [
        'Microcystis cells live together in colonies held in a jelly called mucilage.',
        'They contain gas vesicles that work like little life jackets.',
        'In big summer blooms some strains make a toxin called microcystin, which is why green scummy water can be unsafe.'
      ],
      genomeMb: 5.8
    },
    dolicho: {
      name: 'Dolichospermum', nickname: 'Dolly', group: 'Cyanobacteriota', domain: 'Bacteria',
      color: '#36c97a', morph: 'filament', len: 14, wid: 1.6, move: 'drift', amp: 1.5, speed: 0.12,
      flagella: 'none', mood: 'happy',
      traits: ['bead chain', 'nitrogen fixer', 'sunlight powered'],
      hello: "Choo choo! I'm Dolly, a chain of cells. My big pale cells are special nitrogen factories called heterocysts.",
      facts: [
        'Dolichospermum (it used to be called Anabaena) grows as a chain of bead-like cells.',
        'Special cells called heterocysts pull nitrogen gas out of the air and turn it into food.',
        'Like other cyanobacteria it can form blooms in warm, nutrient-rich lakes.'
      ],
      genomeMb: 6.0
    },
    bacillus: {
      name: 'Bacillus', nickname: 'Billy', group: 'Bacillota', domain: 'Bacteria',
      color: '#ff9f43', morph: 'spore', len: 2.6, wid: 0.9, move: 'swim', amp: 12, speed: 0.8,
      flagella: 'peri', mood: 'cool',
      traits: ['survivor spores', 'many tails'],
      hello: "Billy here! When times get tough I pack my DNA into a spore that can survive boiling, drying and even years of waiting.",
      facts: [
        'Bacillus can make an endospore, one of the toughest life forms known.',
        'Spores can wait for years until conditions are good again.',
        'It has many flagella all around its body.'
      ],
      genomeMb: 4.2
    },
    desulfo: {
      name: 'Desulfovibrio', nickname: 'Vibby', group: 'Desulfobacterota', domain: 'Bacteria',
      color: '#c9a227', morph: 'vibrio', len: 2.0, wid: 0.6, move: 'swim', amp: 22, speed: 1.6,
      flagella: 'polar', mood: 'fierce',
      traits: ['breathes sulfate', 'no oxygen please', 'speedy'],
      hello: "Vibby here, zooming through! I don't breathe oxygen, I breathe sulfate. That's what makes the mud smell like rotten eggs!",
      facts: [
        'Desulfovibrio uses sulfate instead of oxygen to make energy.',
        'It produces hydrogen sulfide, the gas that smells like rotten eggs in lake mud.',
        'One strong tail makes it a very fast swimmer.'
      ],
      genomeMb: 3.6
    },
    limnocyl: {
      name: 'Ca. Limnocylindrus', nickname: 'Cyl', group: 'Chloroflexota', domain: 'Bacteria',
      color: '#8fd16a', morph: 'rod', len: 2.6, wid: 0.9, move: 'drift', amp: 0.5, speed: 0.3,
      flagella: 'none', mood: 'sleepy',
      traits: ['deep cold water', 'nitrogen-rich food'],
      hello: "Mmm, hi... I'm Cyl. I like the deep, cold, dark water at the bottom of big lakes. It's very peaceful down there.",
      facts: [
        'This group (called CL500-11) is common in the deep cold water of large lakes.',
        'It eats dissolved molecules that are rich in nitrogen.',
        'Its name means "lake cylinder".'
      ]
    },
    nitrospira: {
      name: 'Nitrospira', nickname: 'Nitro', group: 'Nitrospirota', domain: 'Bacteria',
      color: '#ff6b6b', morph: 'vibrio', len: 1.8, wid: 0.5, move: 'drift', amp: 0.5, speed: 0.3,
      flagella: 'none', mood: 'cool',
      traits: ['nitrogen recycler', 'comammox'],
      hello: "I'm Nitro! I turn nitrogen waste into nitrate that plants and algae can use. Some of my cousins do the whole job alone!",
      facts: [
        'Nitrospira turns nitrite into nitrate, a key step in the nitrogen cycle.',
        'In 2015 scientists discovered that some Nitrospira can do both steps (ammonia all the way to nitrate) alone. This is called comammox.'
      ],
      genomeMb: 4.0
    },
    bdello: {
      name: 'Bdellovibrio', nickname: 'Bdelly', group: 'Bdellovibrionota', domain: 'Bacteria',
      color: '#ff3d3d', morph: 'vibrio', len: 1.0, wid: 0.4, move: 'dart', amp: 40, speed: 3.0,
      flagella: 'polar', mood: 'fierce',
      traits: ['predator', 'super fast', 'eats bacteria from inside'],
      hello: "Bdelly the hunter! I'm one of the fastest swimmers here. I drill into other bacteria and eat them from the inside!",
      facts: [
        'Bdellovibrio is a predator that hunts other bacteria.',
        'It swims about 100 of its own body lengths per second.',
        'After entering its prey it eats it from the inside, then splits into new hunters.'
      ],
      genomeMb: 3.8
    },
    patesci: {
      name: 'Ca. Saccharimonadia', nickname: 'Patty', group: 'Patescibacteria', domain: 'Bacteria',
      color: '#ffd1f0', morph: 'tiny', len: 0.45, wid: 0.45, move: 'hitch', amp: 0, speed: 1.0,
      flagella: 'none', mood: 'sparkle',
      traits: ['ultra-small', 'rides on a host', 'tiny genome'],
      hello: "Teehee, I'm Patty! I'm super tiny, so I ride on a bigger buddy and borrow some of what I need.",
      facts: [
        'Patescibacteria are some of the smallest cells known.',
        'Their genomes are tiny, about 1 million DNA letters, and missing many parts.',
        'Many of them live stuck to the outside of other bacteria.',
        'Most were discovered by reading DNA from the environment, just like the MAGs in this game!'
      ],
      genomeMb: 1.0
    },
    chlamy: {
      name: 'Ca. Protochlamydia', nickname: 'Clammy', group: 'Chlamydiota', domain: 'Bacteria',
      color: '#b388ff', morph: 'double', len: 0.7, wid: 0.7, move: 'drift', amp: 0.4, speed: 0.3,
      flagella: 'none', mood: 'shy',
      traits: ['lives inside amoebae', 'tough travel form'],
      hello: "Oh! You found me. I'm Clammy. I usually live inside amoebae. Out here I'm in my tough little travel suit.",
      facts: [
        'Protochlamydia lives inside amoebae, single-celled hunters of the lake.',
        'Between hosts it travels as a tough tiny particle called an elementary body.'
      ],
      genomeMb: 2.4
    },
    spiro: {
      name: 'Spirochaeta', nickname: 'Corky', group: 'Spirochaetota', domain: 'Bacteria',
      color: '#00c2ff', morph: 'spiral', len: 8, wid: 0.5, move: 'corkscrew', amp: 18, speed: 0.9,
      flagella: 'inside', mood: 'happy',
      traits: ['corkscrew body', 'tails on the inside'],
      hello: "Wheee! I'm Corky. My tails are inside my body, so I spin like a corkscrew through goopy water.",
      facts: [
        'Spirochetes have their flagella inside the cell, between two membranes.',
        'Spinning those inner flagella twists the whole cell like a corkscrew.',
        'This lets them swim through thick, gooey places where other bacteria get stuck.'
      ]
    },
    omni: {
      name: 'Ca. Omnitrophus', nickname: 'Compass', group: 'Omnitrophota', domain: 'Bacteria',
      color: '#ffcf33', morph: 'magneto', len: 2.2, wid: 1.6, move: 'north', amp: 16, speed: 0.6,
      flagella: 'tuft', mood: 'sparkle',
      traits: ['built-in compass', 'magnet crystals'],
      hello: "I'm Compass! I carry a chain of tiny magnet crystals inside me, so I always know which way is north.",
      facts: [
        'Some Omnitrophota are magnetotactic: they build chains of magnetite crystals.',
        'The magnet chain lines the cell up with Earth\'s magnetic field, like a compass needle.',
        'They use it to find the right depth in the mud and water.'
      ]
    },
    archie: {
      name: 'Nitrosarchaeum', nickname: 'Archie', group: 'Thermoproteota', domain: 'Archaea',
      color: '#00e5a8', morph: 'squircle', len: 1.0, wid: 0.8, move: 'drift', amp: 0.4, speed: 0.3,
      flagella: 'none', mood: 'sparkle',
      traits: ['not a bacterium!', 'ammonia eater', 'ancient lineage'],
      hello: "Greetings! I'm Archie, and I'm not a bacterium at all. I'm an archaeon, from a whole different branch of the tree of life!",
      facts: [
        'Archaea are a separate domain of life from bacteria, even though they look similar.',
        'Their cell membranes are built from different fats than ours or bacteria\'s.',
        'Nitrosarchaeum makes its energy by eating ammonia.'
      ],
      genomeMb: 1.8
    }
  },

  // Demo slides. abundance = relative cell abundance (normalised on load).
  samples: [
    {
      id: 'demo-clear', name: 'Clear Lake', tag: 'DEMO', habitat: 'freshwater',
      where: 'A cool, clear lake in early summer', color: '#6ec6ff', seed: 7,
      blurb: 'Clear water with lots of tiny drifters and speedy swimmers.',
      mix: {
        limno: 16, polynuc: 12, nanopel: 18, flavo: 9, fluvi: 6, caulo: 2.5, verruco: 4,
        plancto: 4, synecho: 6, microcystis: 0.4, dolicho: 0.35, bacillus: 1.5, desulfo: 0.4,
        limnocyl: 1.2, nitrospira: 0.5, bdello: 0.25, patesci: 0.6, chlamy: 0.06, spiro: 0.02,
        omni: 0.008, archie: 0.004
      }
    },
    {
      id: 'demo-bloom', name: 'Green Bloom Pond', tag: 'DEMO', habitat: 'cyano',
      where: 'A warm pond in late summer with a cyanobacteria bloom', color: '#7ed957', seed: 21,
      blurb: 'Pea-soup green! Colonies and bead-chains of cyanobacteria everywhere.',
      mix: {
        microcystis: 4, dolicho: 3, synecho: 18, limno: 10, polynuc: 6, nanopel: 8, flavo: 14,
        fluvi: 12, caulo: 1, verruco: 6, plancto: 5, bacillus: 1, desulfo: 0.3, limnocyl: 0.1,
        nitrospira: 0.3, bdello: 0.6, patesci: 0.4, chlamy: 0.1, spiro: 0.01, omni: 0.003,
        archie: 0.002
      }
    },
    {
      id: 'demo-mud', name: 'Muddy Shallows', tag: 'DEMO', habitat: 'freshwater',
      where: 'Water scooped just above the mud at the edge of a marsh', color: '#c9a227', seed: 99,
      blurb: 'Low oxygen down here. Look for sulfur breathers, corkscrews and compasses!',
      mix: {
        desulfo: 8, bacillus: 7, nitrospira: 5, spiro: 0.8, omni: 0.4, archie: 0.3, chlamy: 0.5,
        limno: 8, polynuc: 5, nanopel: 6, flavo: 12, fluvi: 5, caulo: 4, verruco: 6, plancto: 7,
        synecho: 2, microcystis: 0.05, dolicho: 0.1, limnocyl: 0.3, bdello: 1.2, patesci: 1.5
      }
    }
  ]
};
