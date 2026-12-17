/**
 * State rules that later screens will need: who may wire the grow-light frame (sheet E-101)
 * and which garden plants a state bans from sale (Flowers tab). Data only for now; Connecticut's
 * versions live on the storyboard sheets and move here when those screens are built.
 *
 * Every line was read from the linked page. This is not legal advice; each note tells people
 * to check with their town.
 */

export type StateSource = { label: string; href: string };
export type StateNote = { text: string; src: string };

export type StateRules = {
  state: string;
  name: string;
  sources: Record<string, StateSource>;
  /** Wiring for the E-101 grow-light frame and any outdoor outlet. */
  electrical: StateNote[];
  /** Common garden and landscape plants the state bars from sale, by scientific name. Empty when no ban is in force. */
  bannedPlants: { common: string; latin: string; note?: string }[];
  invasiveNotes: StateNote[];
};

export const NY_RULES: StateRules = {
  state: "NY",
  name: "New York",
  sources: {
    dosWaiver: { label: "NY Department of State: Master electrician waiver (electricians licensed by a municipality)", href: "https://dos.ny.gov/master-electrician-waiver" },
    dec575: { label: "NY DEC: Invasive species regulations, 6 NYCRR Part 575 (effective March 10, 2015), and exempt cultivars", href: "https://dec.ny.gov/nature/invasive-species/resources-regulations/regulations" },
    decBooklet: { label: "NY DEC: Prohibited and regulated invasive plants booklet", href: "https://extapps.dec.ny.gov/docs/lands_forests_pdf/isprohibitedplants2.pdf" },
  },
  electrical: [
    { text: "New York doesn't license electricians statewide; the state's own licensing page refers to master electricians licensed by a municipality. Ask your city, town or county building department who must do the work and who pulls the permit.", src: "dosWaiver" },
  ],
  bannedPlants: [
    { common: "Japanese barberry", latin: "Berberis thunbergii", note: "Prohibited. DEC lists a few conditionally exempt cultivars, such as 'Aurea' and the UConn 'Cutie' series." },
    { common: "Border privet", latin: "Ligustrum obtusifolium", note: "Prohibited" },
    { common: "Japanese honeysuckle", latin: "Lonicera japonica", note: "Prohibited" },
    { common: "Amur honeysuckle", latin: "Lonicera maackii", note: "Prohibited" },
    { common: "Oriental bittersweet", latin: "Celastrus orbiculatus", note: "Prohibited" },
    { common: "Porcelain berry", latin: "Ampelopsis brevipedunculata", note: "Prohibited" },
    { common: "Autumn olive", latin: "Elaeagnus umbellata", note: "Prohibited" },
    { common: "Smooth (glossy) buckthorn", latin: "Frangula alnus", note: "Prohibited" },
    { common: "Purple loosestrife", latin: "Lythrum salicaria", note: "Prohibited" },
    { common: "Yellow iris", latin: "Iris pseudacorus", note: "Prohibited" },
    { common: "Amur cork tree", latin: "Phellodendron amurense", note: "Prohibited" },
    { common: "Burning bush", latin: "Euonymus alatus", note: "Regulated: may be sold, but must carry an invasive-species warning label" },
    { common: "Chinese silver grass", latin: "Miscanthus sinensis", note: "Regulated (labeled); 'My Fair Maiden' and 'Scout' are conditionally exempt" },
    { common: "Norway maple", latin: "Acer platanoides", note: "Regulated (labeled)" },
    { common: "Winter creeper", latin: "Euonymus fortunei", note: "Regulated (labeled); 'Kewensis' and 'Vanilla Frosting' are conditionally exempt" },
  ],
  invasiveNotes: [
    { text: "Prohibited plants can't be knowingly sold, bought, propagated or brought in. Regulated plants can be sold with a label warning \"Invasive Species - Harmful to the Environment\", but shouldn't be planted where they can escape.", src: "decBooklet" },
  ],
};

export const MA_RULES: StateRules = {
  state: "MA",
  name: "Massachusetts",
  sources: {
    maElec: { label: "Mass. Board of State Examiners of Electricians: Consumer fact sheet", href: "https://www.mass.gov/info-details/electricians-consumer-fact-sheet" },
    maPpl: { label: "MDAR: Massachusetts Prohibited Plant List (151 species as of February 2026; CSV May 2026)", href: "https://www.mass.gov/info-details/massachusetts-prohibited-plant-list" },
  },
  electrical: [
    { text: "Only a master or journeyman electrician licensed by the state Board of State Examiners of Electricians can legally be hired to do electrical work at your home.", src: "maElec" },
    { text: "The board advises having a licensed electrician install GFCI protection outdoors, and asking to see the permit, which means the work will be inspected.", src: "maElec" },
  ],
  bannedPlants: [
    { common: "Japanese barberry", latin: "Berberis thunbergii" },
    { common: "Burning bush", latin: "Euonymus alatus" },
    { common: "Chinese silver grass, maiden grass", latin: "Miscanthus sinensis", note: "Newly listed: all sales end December 31, 2026" },
    { common: "Border privet", latin: "Ligustrum obtusifolium" },
    { common: "Norway maple", latin: "Acer platanoides" },
    { common: "Callery (Bradford) pear", latin: "Pyrus calleryana", note: "Newly listed: all sales end December 31, 2028" },
    { common: "Japanese honeysuckle", latin: "Lonicera japonica" },
    { common: "Amur honeysuckle", latin: "Lonicera maackii" },
    { common: "Asiatic bittersweet", latin: "Celastrus orbiculatus" },
    { common: "Multiflora rose", latin: "Rosa multiflora" },
    { common: "Porcelain berry", latin: "Ampelopsis brevipedunculata" },
    { common: "Glossy buckthorn", latin: "Frangula alnus" },
    { common: "Autumn olive", latin: "Elaeagnus umbellata" },
    { common: "Purple loosestrife", latin: "Lythrum salicaria" },
    { common: "Yellow iris", latin: "Iris pseudacorus" },
    { common: "Creeping Jenny", latin: "Lysimachia nummularia" },
    { common: "Goutweed (bishop's weed)", latin: "Aegopodium podagraria" },
    { common: "Amur cork tree", latin: "Phellodendron amurense" },
    { common: "Jetbead", latin: "Rhodotypos scandens", note: "Newly listed: all sales end December 31, 2027" },
  ],
  invasiveNotes: [
    { text: "Listed species, including all their cultivars, varieties and hybrids, can't be sold, imported, traded, bought, distributed or propagated in Massachusetts.", src: "maPpl" },
  ],
};

export const RI_RULES: StateRules = {
  state: "RI",
  name: "Rhode Island",
  sources: {
    riLicense: { label: "Rhode Island General Laws § 5-6-2: Work for which license required", href: "https://webserver.rilegislature.gov/Statutes/TITLE5/5-6/5-6-2.HTM" },
    riLocal: { label: "Rhode Island General Laws § 5-6-25: Compliance with city or town rules", href: "https://webserver.rilegislature.gov/Statutes/TITLE5/5-6/5-6-25.HTM" },
    rinhs: { label: "RI Natural History Survey: Invasive species (2026 statute; RI Invasive Species Council list)", href: "https://rinhs.org/species/invasive-species/" },
  },
  electrical: [
    { text: "Electrical work for hire needs a license from the state Board of Examiners of Electricians (Department of Labor and Training), and permitted work must be done by a licensed person.", src: "riLicense" },
    { text: "The licensed-person rule doesn't apply to owner-occupied single-family homes, except for removing or reattaching electric meters. You still need your town's permit and must follow its rules.", src: "riLicense" },
    { text: "Electrical work must follow the rules of the city or town where it's done.", src: "riLocal" },
  ],
  bannedPlants: [],
  invasiveNotes: [
    { text: "Rhode Island passed its first invasive plant sales ban in 2026, but it won't take effect until RIDEM writes the rules. Until then there's no state list of banned garden plants; the RI Invasive Species Council keeps an advisory list.", src: "rinhs" },
  ],
};

const RULES: Record<string, StateRules> = { NY: NY_RULES, MA: MA_RULES, RI: RI_RULES };

/** Electrical and invasive-plant rules for a two-letter state code, or null if we have none yet. */
export function rulesFor(state?: string | null): StateRules | null {
  return state ? RULES[state.toUpperCase()] ?? null : null;
}
