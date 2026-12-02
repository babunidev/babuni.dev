/**
 * Natural pastel ground colour for each project tile (Babuni, 2026-12-02):
 * every project tile gets its own soft, nature-inspired base colour that
 * fits the project, so the grid becomes colourful but stays calm.
 * Keyed by stable project ID, never by recycled tile position.
 */
export const projectTileColors:Readonly<Record<string,string>>={
  'babuni-dev':'hsl(268 30% 79%)',              // lilac heather, the origin's violet
  'button-game':'hsl(8 46% 79%)',               // poppy
  'socialforever':'hsl(345 34% 80%)',           // wild rose
  'roarforever':'hsl(26 44% 78%)',              // lion-mane ochre
  'flourishforever':'hsl(88 34% 78%)',          // spring leaf
  'azeroth-moments':'hsl(220 36% 80%)',         // morning sky
  'anskar-grotzschnapf':'hsl(288 24% 79%)',     // lavender
  'local-ai-workstation':'hsl(205 14% 78%)',    // slate
  'resistforever':'hsl(192 34% 79%)',           // frost
  'favorcraft':'hsl(46 46% 78%)',               // wheat
  'ethera-the-stonewrought':'hsl(38 14% 77%)',  // weathered stone
  'classic-wow-addons':'hsl(74 28% 75%)',       // moss
  'the-great-iceflow-relay':'hsl(182 36% 82%)', // glacier ice
  'gathermap':'hsl(114 24% 77%)',               // fern
  'roar-guild-and-community':'hsl(14 30% 76%)', // red clay
  'amberbrew-story':'hsl(36 54% 78%)',          // amber
  'grimnir':'hsl(138 18% 74%)',                 // pine forest
  'morkahja-rpg':'hsl(58 28% 76%)',             // meadow
  'morkahjaworld':'hsl(154 24% 77%)',           // sea grass
  'arcanitebrothers':'hsl(248 26% 80%)',        // arcane dusk
  'rocket-game-42':'hsl(232 30% 77%)',          // night-sky periwinkle
  'mighty-morkah':'hsl(322 26% 79%)',           // heather
  'babuni-gaming':'hsl(168 28% 77%)',           // lagoon
  'clearviewforever':'hsl(204 40% 83%)',        // clear sky
  'eldgrim':'hsl(302 16% 76%)',                 // dusky plum
  'tidningsrundan':'hsl(44 22% 84%)',           // newsprint
  'babunivibez':'hsl(78 26% 79%)',              // olive grove in morning sun
};

/** A project without a chosen colour still gets a stable soft hue from its ID. */
export function tileColorForProject(id:string):string{
  const chosen=projectTileColors[id];
  if(chosen)return chosen;
  let hash=0;
  for(const char of id)hash=(hash*31+char.charCodeAt(0))>>>0;
  return `hsl(${hash%360} 28% 78%)`;
}

/** Empty filler tiles (Babuni, 2026-12-02: they get a colour too). Quieter than the
 * projects so they still read as empty: pebble, lichen, birch bark. */
export const placeholderTileColors:readonly string[]=['hsl(30 12% 76%)','hsl(96 14% 76%)','hsl(40 18% 81%)'];
export function tileColorForPlaceholder(variant:number):string{
  const count=placeholderTileColors.length;
  return placeholderTileColors[((variant%count)+count)%count];
}
