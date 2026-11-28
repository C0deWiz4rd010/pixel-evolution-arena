export type StudioPalette = readonly [string, string, string, string, string, string];
export type StudioPalettes = readonly [StudioPalette, StudioPalette];

interface StudioFamily {
  name: readonly [en: string, de: string];
  ids: readonly string[];
  palettes: StudioPalettes;
  marking: { id: string; name: readonly [en: string, de: string] };
  accessory: { id: string; name: readonly [en: string, de: string] };
}

// Each palette orders the contour, shadow, body, lit plane, highlight and accent.
export const STUDIO_FAMILIES = {
  tideglass: {
    name: ['Tideglass', 'Gezeitenglas'],
    ids: ['M001', 'M007', 'M014', 'M023', 'M032', 'M039', 'M063', 'M069', 'M070', 'M071'],
    palettes: [
      ['#0c253a', '#174767', '#267da1', '#44c3cf', '#c6ffef', '#ffb477'],
      ['#211937', '#4b305c', '#7862b9', '#aba6ee', '#fff1d2', '#ff886b'],
    ],
    marking: { id: 'tide-ripple', name: ['Tide ripple', 'Gezeitenwelle'] },
    accessory: { id: 'tide-fin', name: ['Coral fin', 'Korallenflosse'] },
  },
  briar: {
    name: ['Briarwood', 'Dornhain'],
    ids: ['M002', 'M008', 'M015', 'M024', 'M033', 'M040', 'M049'],
    palettes: [
      ['#182a2b', '#365d49', '#62905c', '#a5c86a', '#e6f6b3', '#efab72'],
      ['#2c2029', '#673d54', '#b86366', '#e99569', '#ffe3af', '#a2dc85'],
    ],
    marking: { id: 'briar-vein', name: ['Leaf veins', 'Blattadern'] },
    accessory: { id: 'briar-bloom', name: ['Seed bloom', 'Samenblüte'] },
  },
  cinder: {
    name: ['Cinderforge', 'Glutschmiede'],
    ids: ['M003', 'M009', 'M016', 'M025', 'M034', 'M042', 'M064'],
    palettes: [
      ['#34202b', '#743640', '#bd5147', '#f18852', '#ffe09a', '#fff4cb'],
      ['#322238', '#62406b', '#ad558d', '#f188b2', '#ffded3', '#ffd668'],
    ],
    marking: { id: 'cinder-strike', name: ['Cinder streak', 'Glutstreifen'] },
    accessory: { id: 'cinder-plume', name: ['Flame plume', 'Flammenfeder'] },
  },
  eclipse: {
    name: ['Eclipse', 'Finsternis'],
    ids: ['M004', 'M010', 'M017', 'M026', 'M035', 'M041', 'M047', 'M051', 'M052', 'M053', 'M054', 'M055', 'M056'],
    palettes: [
      ['#1a1734', '#40365d', '#6c5c99', '#ab8dc6', '#ede2f5', '#a3f5d0'],
      ['#17283a', '#255267', '#388bb1', '#61d1d9', '#c6f6ee', '#ffcaa6'],
    ],
    marking: { id: 'eclipse-moon', name: ['Crescent', 'Mondsichel'] },
    accessory: { id: 'eclipse-lantern', name: ['Wisp lantern', 'Irrlichtlaterne'] },
  },
  sunweave: {
    name: ['Sunweave', 'Sonnengeflecht'],
    ids: ['M005', 'M011', 'M018', 'M028', 'M036', 'M043', 'M045', 'M050', 'M057', 'M058', 'M059', 'M060', 'M061', 'M062'],
    palettes: [
      ['#362733', '#73503e', '#bc8452', '#f2ce8b', '#fff4c8', '#90e7de'],
      ['#242740', '#4c527a', '#807db2', '#c0aecf', '#fff1df', '#ffb07f'],
    ],
    marking: { id: 'sun-sigil', name: ['Sun seal', 'Sonnensiegel'] },
    accessory: { id: 'sun-halo', name: ['Halo', 'Lichtring'] },
  },
  stoneheart: {
    name: ['Stoneheart', 'Steinherz'],
    ids: ['M006', 'M022', 'M031', 'M048', 'M066', 'M067'],
    palettes: [
      ['#2b252f', '#50444c', '#897569', '#c9a982', '#fae6b7', '#5fe2ce'],
      ['#242b35', '#414f62', '#647d85', '#abc0ba', '#f2ede3', '#fe988f'],
    ],
    marking: { id: 'stone-fault', name: ['Crystal seam', 'Kristallader'] },
    accessory: { id: 'stone-shard', name: ['Quartz spur', 'Quarzsporn'] },
  },
  foundry: {
    name: ['Iron Foundry', 'Eisenwerk'],
    ids: ['M012', 'M019', 'M027', 'M038', 'M046', 'M068'],
    palettes: [
      ['#152735', '#304758', '#557585', '#8cabb1', '#e5eece', '#ffbd68'],
      ['#241f38', '#4e3b64', '#746599', '#b9a4d0', '#f7e6e5', '#7deadd'],
    ],
    marking: { id: 'iron-stamp', name: ['Foundry stamp', 'Werkstempel'] },
    accessory: { id: 'iron-antenna', name: ['Relay antenna', 'Relaisantenne'] },
  },
  spore: {
    name: ['Spore Circuit', 'Sporenkreis'],
    ids: ['M013', 'M021', 'M029', 'M037', 'M044', 'M065'],
    palettes: [
      ['#1b302c', '#365747', '#62935b', '#a3c86c', '#edeea6', '#f386a4'],
      ['#2b2341', '#573960', '#87588e', '#ce88af', '#ffe1bf', '#abd77a'],
    ],
    marking: { id: 'spore-spots', name: ['Spore cluster', 'Sporenpunkte'] },
    accessory: { id: 'spore-cap', name: ['Mushroom cap', 'Pilzkappe'] },
  },
  moss: {
    name: ['Verdigris', 'Grünspan'],
    ids: ['M020', 'M030'],
    palettes: [
      ['#263032', '#4e564d', '#757e54', '#adc077', '#f3e4aa', '#e29d65'],
      ['#2b252b', '#544337', '#8f6946', '#d7a875', '#f7e8bf', '#77c9a9'],
    ],
    marking: { id: 'moss-spiral', name: ['Shell spiral', 'Gehäusespirale'] },
    accessory: { id: 'moss-rivet', name: ['Copper rivet', 'Kupferniete'] },
  },
} as const satisfies Record<string, StudioFamily>;

export type StudioFamilyId = keyof typeof STUDIO_FAMILIES;
export const FAMILY_BY_FORM = new Map<string, StudioFamilyId>();
for (const id of Object.keys(STUDIO_FAMILIES) as StudioFamilyId[]) {
  for (const formId of STUDIO_FAMILIES[id].ids) FAMILY_BY_FORM.set(formId, id);
}

export const STUDIO_PALETTES = ['original', 'alternate'] as const;
export const STUDIO_MARKINGS = ['freckles', 'stripe', 'signal-stars', 'signal-glyph'] as const;
export const STUDIO_ACCESSORIES = ['pin', 'crest', 'counter-charm', 'counter-crown'] as const;

export function getStudioFamily(formId: string): StudioFamily | undefined {
  const id = FAMILY_BY_FORM.get(formId);
  return id ? STUDIO_FAMILIES[id] : undefined;
}
