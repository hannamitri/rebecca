// ─────────────────────────────────────────────────────────────
//  ALL SITE CONTENT LIVES HERE.
//  Everything below is PLACEHOLDER text — replace with Rebecca's
//  real name, bio, projects and contact details.
//
//  Project images: set `image: '/work/your-file.jpg'` (put the file
//  in public/work/, portrait 3:4 works best). While `image` is null
//  a generated placeholder poster is shown instead.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: 'Rebecca',
  role: 'Graphic Designer',
  tagline: 'Identities, editorial & print',
  year: '2026',

  about: {
    lead: 'I design identities, books and packaging for people who care how things feel in the hand.',
    body: [
      'My work starts with type and ends with paper, ink, or pixels — whichever tells the story best. I like systems that are strict enough to be recognisable and loose enough to be alive.',
      'Over the past eight years I have worked with independent studios, hotels, festivals and publishers, building brands from the first sketch to the last printed proof.',
    ],
    facts: [
      ['Based in', 'Beirut — working worldwide'],
      ['Disciplines', 'Brand identity, editorial, packaging, type'],
      ['Currently', 'Open to new projects'],
    ],
  },

  contact: {
    headline: ['Let’s make', 'something', 'unforgettable.'],
    email: 'hello@rebecca.design',
    location: 'Beirut, Lebanon',
    socials: [
      { label: 'Instagram', url: '#' },
      { label: 'Behance', url: '#' },
      { label: 'LinkedIn', url: '#' },
    ],
  },

  projects: [
    {
      title: 'Solène',
      discipline: 'Brand identity',
      client: 'Solène Parfums',
      year: '2026',
      description:
        'A full identity for an independent perfume house: wordmark, bottle labels, boxes and a launch campaign built around a single glowing circle.',
      image: null,
      poster: { style: 'orb', bg: '#efe6d6', fg: '#16130f', accent: '#ff5a36' },
    },
    {
      title: 'Noon Quarterly',
      discipline: 'Editorial design',
      client: 'Noon Press',
      year: '2025',
      description:
        'Art direction and layout for issue twelve of a culture quarterly — 164 pages, a custom grid, and one very loud numeral.',
      image: null,
      poster: { style: 'numeral', bg: '#d7261c', fg: '#f6efe4', accent: '#16130f' },
    },
    {
      title: 'Kiln & Co.',
      discipline: 'Packaging',
      client: 'Kiln & Co. Ceramics',
      year: '2025',
      description:
        'Packaging system for a ceramics studio. Stacked arches echo the shape of the kiln and wrap around every box size.',
      image: null,
      poster: { style: 'arcs', bg: '#c96f4a', fg: '#f3e3cf', accent: '#3b1d12' },
    },
    {
      title: 'Low Tide',
      discipline: 'Poster series',
      client: 'Low Tide Festival',
      year: '2024',
      description:
        'A poster series for a seaside music festival. Each of the nine posters shifts the waveline to match the day’s tide chart.',
      image: null,
      poster: { style: 'waves', bg: '#10225c', fg: '#e9f0ff', accent: '#58d0c2' },
    },
    {
      title: 'Atlas Hotel',
      discipline: 'Visual identity',
      client: 'Atlas Hotel Group',
      year: '2024',
      description:
        'Monogram, signage and printed matter for a forty-room hotel. The rings mark each floor, from lobby to roof.',
      image: null,
      poster: { style: 'rings', bg: '#1f3b2c', fg: '#e8dcc0', accent: '#d9a441' },
    },
    {
      title: 'Marrow',
      discipline: 'Typeface',
      client: 'Self-initiated',
      year: '2023',
      description:
        'A high-contrast display typeface in three weights, drawn for headlines that need to be heard from across the room.',
      image: null,
      poster: { style: 'specimen', bg: '#e4f03a', fg: '#101010', accent: '#101010' },
    },
  ],
}
