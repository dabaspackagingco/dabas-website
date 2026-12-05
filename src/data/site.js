// ─────────────────────────────────────────────────────────────
//  All company content lives here. Values marked TODO are
//  placeholders — replace them with your real details.
// ─────────────────────────────────────────────────────────────

export const SITE = {
  name: 'Dabas Packaging Co',
  short: 'DABAS',
  since: 2007, // 19 years in business as of 2026
  location: 'New Delhi, India',
  phone: '+91 92123 75337',
  whatsapp: '919212375337', // country code + number, digits only
  email: 'dabaspackagingco@gmail.com',
  address: ['72/9, Village Sawda', 'New Delhi — 110081'],
  hours: 'Open 7 days · 8:00 am – 8:00 pm',
  gstin: 'GSTIN: 07AIDPD9918M1ZW',
}

export const STATS = [
  { value: 19, suffix: '+', label: 'Years in corrugation' },
  { value: 1000, suffix: '+', label: 'Boxes made every day' },
  { value: 3, label: 'Core sectors', detail: 'Automobile · Electronics · Machinery' },
  { value: 3, label: 'States served', detail: 'Delhi · Haryana · Uttar Pradesh' },
]

export const INDUSTRIES = [
  ['Automobile', 'Electronics', 'Machinery', 'E-commerce', 'FMCG', 'Pharmaceuticals'],
  ['Auto Parts', 'Industrial Goods', 'Hardware', 'Textiles', 'Food & Beverage', 'Export'],
]

export const PLIES = [
  {
    n: 3,
    name: '3-Ply',
    sub: 'Single wall',
    desc: 'One fluted layer between two flat sheets. Light and low cost. Most retail and online orders ship in 3 ply.',
    load: 'Typical load · up to ~10 kg',
  },
  {
    n: 5,
    name: '5-Ply',
    sub: 'Double wall',
    desc: 'Two fluted layers. Stronger when stacked and harder to puncture. Use it for heavier goods and long transport.',
    load: 'Typical load · ~10–25 kg',
  },
  {
    n: 7,
    name: '7-Ply',
    sub: 'Triple wall',
    desc: 'Three fluted layers. For machinery, auto parts, export cargo and anything heavy.',
    load: 'Typical load · 25 kg and above',
  },
]

export const FLUTES = [
  ['A', '4.7 mm'],
  ['B', '2.5 mm'],
  ['E', '1.5 mm'],
  ['F', '0.8 mm'],
]

export const PRODUCTS = [
  {
    name: 'Universal Shipping Box',
    kind: 'Regular Slotted Container (RSC)',
    dieline: 'rsc',
    ply: '3 · 5 · 7',
    print: 'Plain, single, double or multicolour',
    use: 'Shipping, storage, warehousing',
    blurb: 'The standard four-flap carton. Made in any size and any ply.',
  },
  {
    name: 'E-commerce Mailer',
    kind: 'Die-cut, self-locking',
    dieline: 'mailer',
    ply: '3 · 5',
    print: 'Inside + outside printing',
    use: 'D2C brands, subscriptions, gifting',
    blurb: 'Folds and locks without tape. Popular with online sellers.',
  },
  {
    name: 'Die-Cut Box',
    kind: 'Custom die-cut cartons',
    dieline: 'diecut',
    ply: '3 · 5',
    print: 'Plain, single, double or multicolour',
    use: 'Retail packs, gift boxes, product cartons',
    blurb: 'Cut on a die to any shape, with tuck flaps, handles, windows or locking tabs built in.',
  },
  {
    name: 'Heavy-Duty Export Box',
    kind: 'Double & triple wall',
    dieline: 'heavy',
    ply: '5 · 7',
    print: 'Export markings & handling symbols',
    use: 'Machinery, auto parts, export cargo',
    blurb: 'High bursting strength for heavy loads, long transport and stacking.',
  },
  {
    name: 'Printed Display Tray',
    kind: 'Shelf-ready packaging',
    dieline: 'tray',
    ply: '3 · 5',
    print: 'Multicolour',
    use: 'FMCG, retail counters, POP',
    blurb: 'Opens into a shelf display. Printed with your brand.',
  },
  {
    name: 'Food & Pizza Box',
    kind: 'Food-contact grade',
    dieline: 'pizza',
    ply: '3 (E / B flute)',
    print: 'Single or double colour',
    use: 'QSR, bakeries, cloud kitchens',
    blurb: 'Stiff, grease resistant and easy to stack.',
  },
  {
    name: 'Partitions & Inserts',
    kind: 'Slotted dividers',
    dieline: 'partition',
    ply: '3 · 5',
    print: 'Plain',
    use: 'Glass, bottles, components',
    blurb: 'Slotted dividers that keep bottles and glass apart inside the box.',
  },
  {
    name: 'Corrugated Sheets & Rolls',
    kind: 'Board by the sheet or reel',
    dieline: 'sheet',
    ply: '2 · 3 · 5',
    print: 'Plain',
    use: 'Wrapping, layer pads, furniture',
    blurb: 'For wrapping and layering. Cut to size or supplied as rolls.',
  },
]

export const PROCESS = [
  ['Paper', 'We pick kraft paper by GSM and bursting factor to suit each order.', 'reel', 'Reel stand'],
  ['Corrugation', 'The paper is heated with steam and pressed between fluted rollers to form the wave.', 'corrugator', 'Single-facer corrugator'],
  ['Pasting', 'The fluted paper is glued to flat sheets to make 3, 5 or 7 ply board.', 'paster', 'Sheet pasting machine'],
  ['Cutting and creasing', 'The board is cut to the exact sheet size and creased where the box will fold.', 'rotary', 'Rotary cutter & creaser'],
  ['Printing and slotting', 'Our RS4 prints your design in one or two colours and slots the flaps in a single pass, so every box lines up exactly.', 'rs4', 'RS4 · 2-colour printer slotter'],
  ['Die cutting', 'Special shapes, handles, windows and locking tabs are punched out on a custom die.', 'diecut', 'Die-cutting machine'],
  ['Stitching and gluing', 'The joint is stitched or glued so the box holds under load.', 'stitcher', 'Box stitching machine'],
  ['Testing', 'Every batch is tested in-house for bursting strength, GSM and moisture.', 'tester', 'Bursting strength tester'],
  ['Dispatch', 'Boxes are bundled, strapped and sent to you on the agreed date.', 'truck', 'Loading & dispatch'],
]
