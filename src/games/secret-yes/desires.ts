import type { Card, Need } from '../../couple/content';
import { isDirTag, type DirTag, type Heat } from '../../couple/setup';
import type { Dir } from '../../couple/content';

export type DesireCategory =
  | 'romance'
  | 'sensual'
  | 'foreplay'
  | 'oral'
  | 'positions'
  | 'toys'
  | 'power'
  | 'roleplay'
  | 'locations'
  | 'talk'
  | 'kinky';

export interface CategoryMeta {
  id: DesireCategory;
  label: string;
  emoji: string;
}

export const CATEGORIES: readonly CategoryMeta[] = [
  { id: 'romance', label: 'Romance', emoji: '💞' },
  { id: 'sensual', label: 'Sensual', emoji: '🕯️' },
  { id: 'foreplay', label: 'Foreplay', emoji: '🔥' },
  { id: 'oral', label: 'Oral', emoji: '👅' },
  { id: 'positions', label: 'Positions', emoji: '✨' },
  { id: 'toys', label: 'Toys & props', emoji: '🎀' },
  { id: 'power', label: 'Power play', emoji: '👑' },
  { id: 'roleplay', label: 'Role-play', emoji: '🎭' },
  { id: 'locations', label: 'Locations', emoji: '🚪' },
  { id: 'talk', label: 'Talk', emoji: '💬' },
  { id: 'kinky', label: 'Kinky', emoji: '🖤' },
] as const;

export const CATEGORY_MAP: ReadonlyMap<DesireCategory, CategoryMeta> = new Map(CATEGORIES.map((c) => [c.id, c]));

export type DesireRole = 'give' | 'receive';

export interface DesireItem extends Omit<Card, 'props' | 'secs'> {
  category: DesireCategory;
  /** Shared identifier for asymmetric give / receive pairs. */
  pairId?: string;
  role?: DesireRole;
  /** Neutral phrasing shown on the shared reveal screen (uses {a} = giver and {b} = receiver for pairs). */
  matchText?: string;
}

type Extra = Omit<DesireItem, 'id' | 'category' | 'heat' | 'text' | 'pairId' | 'role'>;

/**
 * Explicit direction for every directional tag. Symmetric items are answered by both partners with the same text, so
 * they default to 'mutual' (both give and receive); pass `dir` to override (e.g. 'talk' for pure conversation).
 */
function withDir(tags: DesireItem['tags'], dir: DesireItem['dir'], dflt: Dir): Pick<DesireItem, 'dir'> {
  const out: Partial<Record<DirTag, Dir>> = {};
  for (const t of tags ?? []) if (isDirTag(t)) out[t] = dir?.[t] ?? dflt;
  return Object.keys(out).length > 0 ? { dir: out } : {};
}

const flip = (d: Dir): Dir => (d === 'ab' ? 'ba' : d === 'ba' ? 'ab' : d);

const sym = (id: string, category: DesireCategory, heat: Heat, text: string, extra: Extra = {}): DesireItem => ({
  id,
  category,
  heat,
  text,
  ...extra,
  ...withDir(extra.tags, extra.dir, 'mutual'),
});

/** The receive half of a pair is answered from the other seat, so a's needs / access become b's and vice versa. */
function mirrorAccess(needs: Card['needs'], forAccess: Card['forAccess']): Pick<Card, 'needs' | 'forAccess'> {
  const out: Pick<Card, 'needs' | 'forAccess'> = {};
  if (needs) {
    out.needs = {};
    if (needs.a) out.needs.b = needs.a;
    if (needs.b) out.needs.a = needs.b;
  }
  if (forAccess) {
    out.forAccess = {};
    if (forAccess.a) out.forAccess.b = forAccess.a;
    if (forAccess.b) out.forAccess.a = forAccess.b;
  }
  return out;
}

const pair = (
  pairId: string,
  category: DesireCategory,
  heat: Heat,
  giveText: string,
  recvText: string,
  matchText: string,
  extra: Omit<Extra, 'matchText' | 'body'> & { giveBody?: Card['body']; recvBody?: Card['body'] } = {},
): [DesireItem, DesireItem] => {
  const { giveBody, recvBody, dir: giveDirIn, ...rest } = extra;
  // The give item is answered by the actor who does the act ('ab'); the receive item by the one it is done to ('ba').
  const giveDir = withDir(rest.tags, giveDirIn, 'ab');
  const recvDir: Pick<DesireItem, 'dir'> = giveDir.dir
    ? { dir: Object.fromEntries(Object.entries(giveDir.dir).map(([k, v]) => [k, flip(v)])) as Partial<Record<DirTag, Dir>> }
    : {};
  const recvAccess = mirrorAccess(rest.needs, rest.forAccess);
  return [
    {
      id: `${pairId}g`,
      category,
      heat,
      text: giveText,
      pairId,
      role: 'give',
      matchText,
      ...(giveBody ? { body: giveBody } : {}),
      ...rest,
      ...giveDir,
    },
    {
      id: `${pairId}r`,
      category,
      heat,
      text: recvText,
      pairId,
      role: 'receive',
      matchText,
      ...(recvBody ? { body: recvBody } : {}),
      ...rest,
      ...recvAccess,
      ...recvDir,
    },
  ];
};

// ============================================================================
// ROMANCE (15 items)
// ============================================================================
const ROMANCE: DesireItem[] = [
  sym('r01', 'romance', 1, 'Slow dancing close together in the kitchen or living room', { where: 'together' }),
  sym('r02', 'romance', 1, 'Writing each other a heartfelt love note to read privately'),
  sym('r03', 'romance', 1, 'Long Sunday morning cuddles with zero phones or alarms', { where: 'together' }),
  sym('r04', 'romance', 1, 'Planning a weekend getaway purely for uninterrupted connection'),
  sym('r05', 'romance', 1, 'Making a shared late-night playlist for bedroom evenings'),
  sym('r06', 'romance', 1, 'Recreating your very first kiss in slow motion', { where: 'together' }),
  sym('r07', 'romance', 1, 'Dressing up for a dedicated video-call date night when apart', { where: 'apart' }),
  sym('r08', 'romance', 1, 'Sending a sweet, unexpected midday voice note just to say you miss {b}', {
    matchText: 'Sending unexpected midday voice notes during busy days',
  }),
  sym('r09', 'romance', 2, 'Cooking dinner together wearing only underwear', {
    tags: ['outside-bedroom'],
    where: 'together',
  }),
  sym('r10', 'romance', 2, 'Taking a warm candlelit bath or shower together', {
    tags: ['nudity'],
    where: 'together',
  }),
  sym('r11', 'romance', 2, 'Falling asleep skin-to-skin tangled up after intimacy', {
    tags: ['nudity'],
    where: 'together',
  }),
  sym('r12', 'romance', 2, 'Unhurried pillow talk and gentle forehead kisses afterward', { where: 'together' }),
  sym('r13', 'romance', 2, 'Taking turns naming three things you adore about {b}’s body', {
    matchText: 'Taking turns naming three things you adore about each other’s bodies',
  }),
  sym('r14', 'romance', 1, 'Watching the sunset or stargazing wrapped under one blanket', {
    tags: ['outside-bedroom'],
    where: 'together',
  }),
  sym('r15', 'romance', 2, 'Sending a handwritten postcard or spicy love letter from afar', { where: 'apart' }),
];

// ============================================================================
// SENSUAL (20 items: 6 sym + 7 pairs = 20)
// ============================================================================
const SENSUAL: DesireItem[] = [
  ...pair(
    's01',
    'sensual',
    2,
    'Giving {b} a slow, unhurried full-body oil massage',
    'Receiving a slow, unhurried full-body oil massage from {b}',
    '{a} giving {b} a slow full-body oil massage',
    { where: 'together' },
  ),
  ...pair(
    's02',
    'sensual',
    2,
    'Tracing feather-light fingertips everywhere across {b}’s bare skin',
    'Lying back while {b} traces feather-light fingertips across your bare skin',
    '{a} tracing feather-light fingertips across {b}’s bare skin',
    { where: 'together' },
  ),
  ...pair(
    's03',
    'sensual',
    3,
    'Blindfolding {b} and teasing {b:them} with slow, unpredictable touches',
    'Being blindfolded while {b} touches you slowly',
    '{b} blindfolded while {a} touches {b:them} slowly',
    { tags: ['restraint'], where: 'together' },
  ),
  ...pair(
    's04',
    'sensual',
    3,
    'Tracing an ice cube over {b}’s warm skin and kissing it warm',
    'Having {b} trace ice over your warm skin and kiss it warm',
    '{a} tracing ice over {b}’s skin and kissing it warm',
    { tags: ['temperature'], where: 'together' },
  ),
  ...pair(
    's05',
    'sensual',
    2,
    'Running warm breath and soft kisses down {b}’s neck and spine',
    'Feeling {b}’s warm breath and soft kisses down your neck and spine',
    '{a} kissing down {b}’s neck and spine',
    { where: 'together' },
  ),
  ...pair(
    's06',
    'sensual',
    2,
    'Washing {b}’s hair and body slowly in a steamy shower',
    'Having {b} wash your hair and body slowly in a steamy shower',
    '{a} washing {b} slowly in a steamy shower',
    { tags: ['nudity', 'outside-bedroom'], where: 'together' },
  ),
  ...pair(
    's07',
    'sensual',
    2,
    'Giving {b} a foot and calf massage that drifts slowly up to {b:their} inner thighs',
    'Receiving a foot and calf massage from {b} that drifts to your inner thighs',
    '{a} massaging {b}’s legs up to {b:their} inner thighs',
    { where: 'together' },
  ),
  sym('s08', 'sensual', 3, 'Undressing each other agonisingly slowly with lingering eye contact', {
    tags: ['nudity'],
    where: 'together',
  }),
  sym('s09', 'sensual', 3, 'Drizzling warm low-temp massage candle wax on back and shoulders', {
    tags: ['temperature'],
    where: 'together',
  }),
  sym('s10', 'sensual', 2, 'Feeding each other strawberries, honey, or melted chocolate off bare skin', {
    tags: ['food'],
    where: 'together',
  }),
  sym('s11', 'sensual', 1, 'Holding a long, deep embrace skin-to-skin with synced breathing', {
    tags: ['nudity'],
    where: 'together',
  }),
  sym('s12', 'sensual', 3, 'Guiding each other through slow self-touch over audio or video while apart', {
    where: 'apart',
  }),
  sym('s13', 'sensual', 2, 'Listening to an erotic audio story together in the dark while touching', {
    where: 'together',
  }),
];

// ============================================================================
// FOREPLAY (19 items: 7 sym + 6 pairs = 19)
// ============================================================================
const FOREPLAY: DesireItem[] = [
  sym('f01', 'foreplay', 2, 'Ten solid minutes of deep kissing with clothes still on — no rushing', {
    where: 'together',
  }),
  sym('f02', 'foreplay', 3, 'Grinding together through underwear until you are both breathless', {
    where: 'together',
  }),
  sym('f03', 'foreplay', 2, 'Teasing through fabric with warm breath and palms before removing clothes', {
    where: 'together',
  }),
  sym('f04', 'foreplay', 3, 'Hand-over-hand guidance: showing {b} the exact pressure and rhythm you love', {
    matchText: 'Hand-over-hand guidance showing exact pressure and rhythm',
    where: 'together',
  }),
  sym('f05', 'foreplay', 2, 'Pinning each other playfully against a wall to make out before reaching bed', {
    where: 'together',
  }),
  sym('f06', 'foreplay', 4, 'Mutual masturbation side by side watching each other get off', {
    tags: ['nudity'],
    where: 'together',
  }),
  sym('f07', 'foreplay', 4, 'Mutual masturbation together on a private video call', {
    where: 'apart',
  }),
  ...pair(
    'f08',
    'foreplay',
    4,
    'Edging {b} — bringing {b:them} right to the brink, pausing, and building back up',
    'Being edged by {b} — brought right to the brink and held there',
    '{a} edging {b} and building the tension',
    { tags: ['climax'], where: 'together' },
  ),
  ...pair(
    'f09',
    'foreplay',
    4,
    'Bringing {b} all the way to climax using only your hands',
    'Finishing from {b}’s hands only',
    '{a} bringing {b} to climax with hands only',
    { tags: ['climax'], where: 'together' },
  ),
  ...pair(
    'f10',
    'foreplay',
    3,
    'Focusing slow attention on {b}’s {b:chest} with your mouth and fingertips',
    'Having {b} focus slow attention on your {a:chest} with mouth and fingertips',
    '{a} teasing {b}’s {b:chest} with mouth and fingertips',
    { where: 'together' },
  ),
  ...pair(
    'f11',
    'foreplay',
    4,
    'Focused clitoral teasing on {b}’s {b:clit} with slick fingers and lube',
    'Receiving focused teasing on your {a:clit} with slick fingers and lube',
    '{a} giving {b} focused {b:clit} stimulation with fingers',
    { giveBody: { b: 'vulva' }, recvBody: { a: 'vulva' }, where: 'together' },
  ),
  ...pair(
    'f12',
    'foreplay',
    4,
    'Giving {b} a slow, slick two-handed stroke on {b:their} {b:genitals}',
    'Receiving a slow, slick two-handed stroke from {b}',
    '{a} giving {b} a slow, slick two-handed stroke',
    { giveBody: { b: 'penis' }, recvBody: { a: 'penis' }, where: 'together' },
  ),
  ...pair(
    'f13',
    'foreplay',
    3,
    'Kissing down {b}’s stomach and hips while keeping {b:them} waiting for lower touch',
    'Having {b} kiss your stomach and hips while keeping you waiting',
    '{a} teasing around {b}’s hips to build anticipation',
    { where: 'together' },
  ),
];

// ============================================================================
// ORAL (18 items: 2 sym + 8 pairs = 18)
// ============================================================================
const ORAL: DesireItem[] = [
  ...pair(
    'o01',
    'oral',
    4,
    'Going down on {b} ({b:genitals}) slowly with zero rush',
    'Receiving slow, unhurried oral pleasure from {b}',
    '{a} going down on {b} slowly',
    { tags: ['oral'], where: 'together' },
  ),
  ...pair(
    'o02',
    'oral',
    4,
    'Focusing intently on {b}’s {b:clit} with your tongue and lips',
    'Having {b} focus intently on your {a:clit} with {b:their} tongue and lips',
    '{a} focusing on {b}’s {b:clit} orally',
    { tags: ['oral'], giveBody: { b: 'vulva' }, recvBody: { a: 'vulva' }, where: 'together' },
  ),
  ...pair(
    'o03',
    'oral',
    4,
    'Going down on {b}’s {b:genitals} with deep, steady rhythm',
    'Having {b} go down on your {a:genitals} with deep, steady rhythm',
    '{a} giving {b} deep, rhythmic oral pleasure',
    { tags: ['oral'], giveBody: { b: 'penis' }, recvBody: { a: 'penis' }, where: 'together' },
  ),
  ...pair(
    'o04',
    'oral',
    4,
    'Giving {b} oral all the way to climax without stopping',
    'Finishing completely from {b}’s mouth without switching',
    '{a} giving {b} oral to climax',
    { tags: ['oral', 'climax'], where: 'together' },
  ),
  ...pair(
    'o05',
    'oral',
    4,
    'Waking {b} up softly with morning oral in bed',
    'Waking up in bed to {b} going down on you',
    '{a} waking {b} up with morning oral',
    { tags: ['oral'], where: 'together' },
  ),
  ...pair(
    'o06',
    'oral',
    3,
    'Kissing and licking {b}’s inner thighs and teasing over {b:their} underwear',
    'Having {b} kiss and lick your inner thighs and tease over your underwear',
    '{a} kissing {b}’s inner thighs and teasing through underwear',
    { tags: ['oral'], where: 'together' },
  ),
  ...pair(
    'o07',
    'oral',
    4,
    'Gentle anal oral teasing (rimming) on {b} right after a fresh shower',
    'Receiving gentle anal oral teasing (rimming) from {b} after a fresh shower',
    '{a} giving {b} gentle rimming after a shower',
    { tags: ['oral', 'anal'], where: 'together' },
  ),
  ...pair(
    'o08',
    'oral',
    4,
    'Kneeling while {b} sits on the edge of the bed or couch for oral',
    'Sitting on the edge of the bed or couch while {b} goes down on you',
    '{a} giving {b} oral on the edge of the bed or couch',
    { tags: ['oral'], where: 'together' },
  ),
  sym('o09', 'oral', 4, 'Mutual simultaneous oral (69 position) side-by-side or stacked', {
    tags: ['oral', 'nudity'],
    where: 'together',
  }),
  sym('o10', 'oral', 3, 'Talking through the exact oral speed, pressure, and spots you love most', {
    tags: ['oral'],
    dir: { oral: 'talk' },
  }),
];

// ============================================================================
// POSITIONS (15 items)
// ============================================================================
const POSITIONS: DesireItem[] = [
  sym('p01', 'positions', 4, 'Deep, slow spooning sex from behind with close skin contact', { where: 'together' }),
  sym('p02', 'positions', 4, 'Lotus position: sitting face-to-face wrapped tightly around each other', {
    where: 'together',
  }),
  sym('p03', 'positions', 4, 'From behind on hands and knees with pillows angled for comfort', { where: 'together' }),
  sym('p04', 'positions', 4, 'Lying flat on stomach while {b} presses down close from behind', {
    matchText: 'Prone / lying flat from behind with close body contact',
    where: 'together',
  }),
  sym('p05', 'positions', 4, 'Edge of the bed: one standing while the other lies back with hips at the edge', {
    where: 'together',
  }),
  sym('p06', 'positions', 4, 'High-contact grinding face-to-face (coital alignment) for extra clitoral friction', {
    where: 'together',
  }),
  sym('p07', 'positions', 4, 'Tangled side-by-side scissoring / face-to-face leg-wrap angle', { where: 'together' }),
  sym('p08', 'positions', 4, 'Seated facing each other on a sturdy armchair or sofa', {
    tags: ['outside-bedroom'],
    where: 'together',
  }),
  sym('p09', 'positions', 4, 'Standing against the bedroom wall or doorway with a leg lifted', {
    where: 'together',
  }),
  sym('p10', 'positions', 3, 'Picking a brand-new position from an illustrated guide and trying it together', {
    where: 'together',
  }),
  sym('p11', 'positions', 4, 'Watching yourselves together in a bedroom mirror while switching angles', {
    tags: ['nudity'],
    where: 'together',
  }),
  sym('p12', 'positions', 3, 'Slow-motion intimacy: moving half as fast as usual to heighten every sensation', {
    where: 'together',
  }),
  ...pair(
    'p13',
    'positions',
    4,
    'Climbing on top of {b} and setting the pace and angle yourself',
    'Having {b} climb on top and set the pace and angle',
    '{a} on top of {b} setting the pace',
    { where: 'together' },
  ),
  sym('p14', 'positions', 4, 'Reverse angle on top (facing away toward the foot of the bed)', {
    where: 'together',
  }),
];

// ============================================================================
// TOYS & PROPS (15 items: 11 sym + 2 pairs = 15)
// ============================================================================
const TOYS: DesireItem[] = [
  sym('t01', 'toys', 3, 'Adding a small vibrator during foreplay or partnered intimacy', {
    tags: ['toys'],
    where: 'together',
  }),
  ...pair(
    't02',
    'toys',
    4,
    'Holding a wand or vibrator on {b} while kissing {b:their} neck and {b:chest}',
    'Having {b} hold a wand or vibrator on you while kissing your neck and {a:chest}',
    '{a} using a vibrator on {b} while kissing {b:them}',
    { tags: ['toys'], where: 'together' },
  ),
  sym('t03', 'toys', 3, 'Using an app-controlled toy remotely across the room or over video', {
    tags: ['toys'],
  }),
  sym('t04', 'toys', 4, 'Trying a vibrating couples ring during intimacy', {
    tags: ['toys'],
    where: 'together',
  }),
  sym('t05', 'toys', 2, 'Wearing lingerie or a favourite outfit under everyday clothes just to be unwrapped', {
    matchText: 'Wearing secret lingerie under everyday clothes to unwrap later',
  }),
  sym('t06', 'toys', 2, 'Browsing an adult shop online together and picking one new toy as a team', {
    tags: ['toys'],
    dir: { toys: 'talk' },
  }),
  ...pair(
    't07',
    'toys',
    2,
    'Brushing a soft feather or silk scarf slowly over {b}’s bare skin',
    'Having {b} brush a soft feather or silk scarf over your bare skin',
    '{a} teasing {b} with a soft feather or silk scarf',
    { where: 'together' },
  ),
  sym('t08', 'toys', 4, 'Trying a beginner-friendly anal plug with plenty of lube during foreplay', {
    tags: ['toys', 'anal'],
    where: 'together',
  }),
  sym('t09', 'toys', 3, 'Keeping a favourite sleek toy charged on the nightstand for spontaneous nights', {
    tags: ['toys'],
    dir: { toys: 'talk' },
  }),
  sym('t10', 'toys', 3, 'Using generous warm massage oil or slick lube over your bodies together', {
    where: 'together',
  }),
  sym('t11', 'toys', 3, 'Putting on lingerie or a favourite outfit for a private video-call reveal', {
    where: 'apart',
  }),
  sym('t12', 'toys', 3, 'Taking consensual Polaroids or vault-locked photos to keep just between you', {
    tags: ['photos', 'nudity'],
    where: 'together',
  }),
  sym('t13', 'toys', 2, 'Sending a playful lingerie or shirtless teaser photo during the workday', {
    tags: ['photos'],
  }),
];

// ============================================================================
// POWER PLAY (17 items: 3 sym + 7 pairs = 17)
// ============================================================================
const POWER: DesireItem[] = [
  ...pair(
    'w01',
    'power',
    3,
    'Taking full charge in bed — deciding pace, position, and when to switch',
    'Surrendering control and letting {b} decide pace, position, and switches',
    '{a} taking full charge with {b}',
    { tags: ['dominance'], where: 'together' },
  ),
  ...pair(
    'w02',
    'power',
    3,
    'Softly pinning {b}’s wrists above {b:their} head while kissing {b:them} deeply',
    'Having {b} softly pin your wrists above your head while kissing you deeply',
    '{a} softly pinning {b}’s wrists overhead while kissing',
    { tags: ['dominance', 'restraint'], where: 'together' },
  ),
  ...pair(
    'w03',
    'power',
    3,
    'Telling {b} to keep {b:their} hands off while you take your time pleasuring {b:them}',
    'Being told to keep your hands off while {b} takes {b:their} time pleasuring you',
    '{a} telling {b} "hands off" while pleasuring {b:them}',
    { tags: ['dominance'], where: 'together' },
  ),
  ...pair(
    'w04',
    'power',
    4,
    'Using soft silk ties or cuffs on {b}’s wrists with enthusiastic check-ins',
    'Having your wrists tied with soft silk ties or cuffs by {b}',
    '{a} tying {b}’s wrists softly with silk ties or cuffs',
    { tags: ['dominance', 'restraint'], where: 'together' },
  ),
  ...pair(
    'w05',
    'power',
    3,
    'Guiding {b}’s chin gently toward you to hold eye contact during foreplay',
    'Having {b} gently guide your chin to hold eye contact during foreplay',
    '{a} guiding {b}’s chin for intense eye contact',
    { tags: ['dominance'], where: 'together' },
  ),
  ...pair(
    'w06',
    'power',
    4,
    'Having {b} ask permission before {b:they} climax',
    'Asking {b} for permission right before you climax',
    '{a} granting {b} permission to climax',
    { tags: ['dominance', 'climax'], where: 'together' },
  ),
  ...pair(
    'w07',
    'power',
    3,
    'Giving {b} calm, direct instructions over voice or video while {b:they} follow along',
    'Following {b}’s calm, direct instructions over voice or video',
    '{a} directing {b} over voice or video',
    { tags: ['dominance'], where: 'apart' },
  ),
  sym('w08', 'power', 3, 'Switching who leads halfway through the night so both get to take charge', {
    tags: ['dominance'],
  }),
  sym('w09', 'power', 3, 'Praise & devotion dynamic: showering {b} with adoration while worshipping {b:their} body', {
    tags: ['dominance'],
    matchText: 'Praise & devotion dynamic with enthusiastic body worship',
    where: 'together',
  }),
  sym('w10', 'power', 3, 'Wearing a ribbon, choker, or collar for the evening as a consensual cue', {
    tags: ['dominance'],
  }),
];

// ============================================================================
// ROLE-PLAY (14 items)
// ============================================================================
const ROLEPLAY: DesireItem[] = [
  sym('rp01', 'roleplay', 2, '“Strangers at a hotel bar” — flirting from scratch and taking it back to the room', {
    tags: ['roleplay'],
  }),
  sym('rp02', 'roleplay', 3, 'Masseuse & client — starting strictly relaxing and turning deliciously sensual', {
    tags: ['roleplay'],
    where: 'together',
  }),
  sym('rp03', 'roleplay', 2, 'First-date tension — pretending you haven’t kissed yet and building the spark', {
    tags: ['roleplay'],
  }),
  sym('rp04', 'roleplay', 2, 'Room service / hotel check-in fantasy with playful knocking at the door', {
    tags: ['roleplay'],
    where: 'together',
  }),
  sym('rp05', 'roleplay', 3, 'Photographer & muse — posing and directing a private bedroom shoot', {
    tags: ['roleplay', 'photos'],
    where: 'together',
  }),
  sym('rp06', 'roleplay', 3, '“Secret affair” — sneaking quiet kisses and touches around your own home', {
    tags: ['roleplay'],
    where: 'together',
  }),
  sym('rp07', 'roleplay', 3, 'Reunion roleplay on video — acting out what happens the second you reunite', {
    tags: ['roleplay'],
    where: 'apart',
  }),
  sym('rp08', 'roleplay', 3, 'Strict personal trainer & determined client — heavy on praise and playful rewards', {
    tags: ['roleplay', 'dominance'],
  }),
  sym('rp09', 'roleplay', 3, 'Royalty & devoted admirer roleplay', {
    tags: ['roleplay', 'dominance'],
  }),
  sym('rp10', 'roleplay', 2, 'Texting each other in character all afternoon before coming together', {
    tags: ['roleplay'],
  }),
  sym('rp11', 'roleplay', 3, 'Picking out themed outfits or costumes specifically for a role-play night', {
    tags: ['roleplay'],
  }),
  sym('rp12', 'roleplay', 3, 'Improvising a five-minute spicy scene together with zero phones around', {
    tags: ['roleplay'],
    where: 'together',
  }),
  sym('rp13', 'roleplay', 4, 'Boss & assistant consensual power-switch fantasy', {
    tags: ['roleplay', 'dominance'],
  }),
  sym('rp14', 'roleplay', 2, 'Inventing a brand-new scenario together right before getting into bed', {
    tags: ['roleplay'],
  }),
];

// ============================================================================
// LOCATIONS (14 items)
// ============================================================================
const LOCATIONS: DesireItem[] = [
  sym('l01', 'locations', 3, 'Passionate makeout and foreplay on the living-room couch', {
    tags: ['outside-bedroom'],
    where: 'together',
  }),
  sym('l02', 'locations', 4, 'Steamy shower intimacy or foreplay together', {
    tags: ['outside-bedroom', 'nudity'],
    where: 'together',
  }),
  sym('l03', 'locations', 3, 'Kitchen-counter flirting and handsy foreplay', {
    tags: ['outside-bedroom'],
    where: 'together',
  }),
  sym('l04', 'locations', 3, 'Booking a boutique hotel night purely for uninterrupted intimacy', {
    tags: ['outside-bedroom'],
  }),
  sym('l05', 'locations', 3, 'Private balcony or backyard stargazing with hidden hands under a blanket', {
    tags: ['outside-bedroom'],
    where: 'together',
  }),
  sym('l06', 'locations', 4, 'Spontaneous quickie in another room of your home when the mood hits', {
    tags: ['outside-bedroom'],
    where: 'together',
  }),
  sym('l07', 'locations', 3, 'Starting on soft pillows on the bedroom floor before moving to the bed', {
    where: 'together',
  }),
  sym('l08', 'locations', 2, 'Long, unhurried candlelit soak in the bathtub together', {
    tags: ['outside-bedroom', 'nudity'],
    where: 'together',
  }),
  sym('l09', 'locations', 2, 'Staying in bed all morning with the curtains drawn and nowhere to be', {
    where: 'together',
  }),
  sym('l10', 'locations', 3, 'Dressing up for a quiet dinner date knowing one of you has no underwear on', {
    tags: ['outside-bedroom'],
    where: 'together',
  }),
  sym('l11', 'locations', 2, 'Weekend cabin or private hot-tub getaway focused on connection', {
    tags: ['outside-bedroom'],
  }),
  sym('l12', 'locations', 3, 'Late-night parked car makeout session somewhere completely private', {
    tags: ['outside-bedroom'],
    where: 'together',
  }),
  sym('l13', 'locations', 3, 'Steamy video call from the shower or bath while apart', {
    tags: ['outside-bedroom', 'nudity'],
    where: 'apart',
  }),
  sym('l14', 'locations', 2, 'Drinking morning coffee in bed completely naked together', {
    tags: ['nudity'],
    where: 'together',
  }),
];

// ============================================================================
// TALK (15 items: 11 sym + 2 pairs = 15)
// ============================================================================
const TALK: DesireItem[] = [
  sym('tk01', 'talk', 2, 'Sharing one fantasy you have been shy to mention out loud until now'),
  sym('tk02', 'talk', 1, 'Telling each other honestly what felt best the last time you were intimate'),
  ...pair(
    'tk03',
    'talk',
    4,
    'Whispering explicit dirty talk right into {b}’s ear while you touch {b:them}',
    'Having {b} whisper explicit dirty talk right into your ear while touching you',
    '{a} whispering explicit dirty talk into {b}’s ear',
    { tags: ['dirty-talk'], where: 'together' },
  ),
  ...pair(
    'tk04',
    'talk',
    4,
    'Talking {b} through climax step-by-step with praise and encouragement',
    'Being talked through climax step-by-step by {b} with praise and encouragement',
    '{a} talking {b} through climax with praise',
    { tags: ['dirty-talk', 'climax'] },
  ),
  sym('tk05', 'talk', 3, 'Flirty, explicit sexting back and forth during a busy day', {
    tags: ['dirty-talk'],
  }),
  sym('tk06', 'talk', 4, 'Leaving a breathless, explicit voice note for {b} to play with headphones', {
    tags: ['dirty-talk'],
    matchText: 'Leaving explicit voice notes to play with headphones',
  }),
  sym('tk07', 'talk', 2, 'Asking for what you want in real time (“slower”, “right there”, “keep going”)'),
  sym('tk08', 'talk', 4, 'Phone sex — describing every touch step-by-step while apart', {
    tags: ['dirty-talk'],
    where: 'apart',
  }),
  sym('tk09', 'talk', 1, 'Reading your matched desires aloud together and talking about why you said Yes'),
  sym('tk10', 'talk', 2, 'Sweet verbal reassurance during intimacy (“you feel amazing”, “I love this”)'),
  sym('tk11', 'talk', 2, 'Playing 20 questions in bed about turn-ons and favourite shared memories'),
  sym('tk12', 'talk', 3, 'Whispering what you want to do to {b} later tonight while out at dinner', {
    tags: ['dirty-talk'],
    matchText: 'Whispering bedroom plans while out at dinner',
    where: 'together',
  }),
  sym('tk13', 'talk', 3, 'Letting yourselves make more audible sounds, sighs, and groans instead of holding back'),
  sym('tk14', 'talk', 4, 'Video-call dirty talk session while touching yourselves', {
    tags: ['dirty-talk'],
    where: 'apart',
  }),
];

// ============================================================================
// KINKY (17 items: 7 sym + 5 pairs = 17)
// ============================================================================
const KINKY: DesireItem[] = [
  ...pair(
    'k01',
    'kinky',
    3,
    'Giving {b} playful spanks during foreplay or sex',
    'Receiving playful spanks from {b} during foreplay or sex',
    '{a} giving {b} playful spanks',
    { tags: ['spanking'], where: 'together' },
  ),
  ...pair(
    'k02',
    'kinky',
    3,
    'Gently tugging {b}’s hair at the nape of {b:their} neck while kissing',
    'Having {b} gently tug your hair at the nape of your neck while kissing',
    '{a} gently tugging {b}’s hair while kissing',
    { where: 'together' },
  ),
  ...pair(
    'k03',
    'kinky',
    3,
    'Light consensual nibbling and soft biting along {b}’s neck, shoulders, and thighs',
    'Feeling {b}’s light nibbling and soft biting along your neck, shoulders, and thighs',
    '{a} lightly nibbling {b}’s neck, shoulders, and thighs',
    { where: 'together' },
  ),
  ...pair(
    'k04',
    'kinky',
    4,
    'Slow anal fingering on {b} with plenty of lube and gentle check-ins',
    'Receiving slow anal fingering from {b} with plenty of lube and check-ins',
    '{a} giving {b} slow anal fingering with lube',
    { tags: ['anal'], where: 'together' },
  ),
  ...pair(
    'k05',
    'kinky',
    4,
    'Gentle continuing touch on {b} right after climax (always with a quick check-in)',
    'Overstimulation: gentle continuing touch right after you climax',
    '{a} giving {b} gentle post-climax stimulation',
    { tags: ['climax'], where: 'together' },
  ),
  sym('k06', 'kinky', 4, 'Trying anal sex slowly with plenty of warm-up, lube, and check-ins', {
    tags: ['anal'],
    where: 'together',
  }),
  sym('k07', 'kinky', 3, 'Sensory play: blindfold plus headphones with music while {b} touches you', {
    tags: ['restraint'],
    matchText: 'Sensory play with blindfold and headphones',
    where: 'together',
  }),
  sym('k08', 'kinky', 4, 'Aiming to climax close together at the same time', {
    tags: ['climax'],
    where: 'together',
  }),
  sym('k09', 'kinky', 4, 'Going for round two after catching your breath and sipping water', {
    tags: ['climax'],
    where: 'together',
  }),
  sym('k10', 'kinky', 3, 'Temperature contrast: alternating warm mouth and chilled ice along inner thighs', {
    tags: ['temperature'],
    where: 'together',
  }),
  sym('k11', 'kinky', 4, 'Recording a strictly private video or audio clip just to watch back together', {
    tags: ['photos', 'nudity'],
    where: 'together',
  }),
  sym('k12', 'kinky', 3, 'Keeping a soft silk tie tucked under the mattress for spontaneous restraint play', {
    tags: ['restraint'],
  }),
  sym('k13', 'kinky', 2, 'Sharing a private “wish list” note on your phones to revisit each month'),
  sym('k14', 'kinky', 1, 'Setting aside an evening with zero chores and a locked bedroom door just to play'),
];

// ============================================================================
// EXPANSION (more sweet, more long-distance, more variety) — ids continue per category
// ============================================================================
const ROMANCE_MORE: DesireItem[] = [
  sym('r16', 'romance', 1, 'Holding hands through a long evening walk with no destination', { tags: ['outside-bedroom'], where: 'together' }),
  sym('r17', 'romance', 1, 'Taking turns telling the story of the moment you each knew you were falling'),
  sym('r18', 'romance', 1, 'Planting a kiss on the forehead every time you pass in the hallway for a whole day', { where: 'together' }),
  sym('r19', 'romance', 1, 'Cooking a new recipe side by side and tasting from the same spoon', { tags: ['outside-bedroom'], where: 'together' }),
  sym('r20', 'romance', 1, 'Writing a shared list of ten small dates you would both love, then booking the first one'),
  sym('r21', 'romance', 1, 'Falling asleep with one earbud each, listening to the same album', { where: 'together' }),
  sym('r22', 'romance', 1, 'Eating a slow breakfast in bed with your feet tangled under the covers', { where: 'together' }),
  sym('r23', 'romance', 1, 'Giving a long hug the moment either of you gets home, with no words until it ends naturally', { where: 'together' }),
  sym('r24', 'romance', 2, 'Slow-dancing around the living room in your underwear to a song that means something to you', { tags: ['outside-bedroom'], where: 'together' }),
  sym('r25', 'romance', 2, 'Tracing each other’s freckles, scars, and tattoos and telling the stories behind them', { tags: ['nudity'], where: 'together' }),
  sym('r26', 'romance', 1, 'Watching the same film at the same moment on a video call and swapping reactions', { where: 'apart' }),
  sym('r27', 'romance', 1, 'Sharing a photo of the sky from where you are every evening', { tags: ['photos'], where: 'apart' }),
  sym('r28', 'romance', 1, 'Reading the same chapter of a book each night and discussing it on a call', { where: 'apart' }),
  sym('r29', 'romance', 1, 'Cooking the same recipe over video and eating dinner “together” on screen', { tags: ['outside-bedroom'], where: 'apart' }),
  sym('r30', 'romance', 1, 'Mailing a small surprise parcel with a handwritten note and a favourite snack', { where: 'apart' }),
  sym('r31', 'romance', 2, 'Recording a voice note that whispers everything you adore about each other’s body', { where: 'apart' }),
  sym('r32', 'romance', 1, 'Recording a bedtime voice note of you reading a page of a story aloud', { where: 'apart' }),
];

const SENSUAL_MORE: DesireItem[] = [
  ...pair('s14', 'sensual', 1,
    'Giving {b} a slow scalp and temple massage with just your fingertips',
    'Having {b} give you a slow scalp and temple massage with just {b:their} fingertips',
    '{a} giving {b} a slow scalp and temple massage', { where: 'together' }),
  ...pair('s15', 'sensual', 1,
    'Kissing {b}’s shoulders and the nape of {b:their} neck while wrapped around {b:them} from behind',
    'Being wrapped up from behind while {b} kisses your shoulders and the nape of your neck',
    '{a} kissing {b}’s shoulders and neck from behind', { where: 'together' }),
  sym('s16', 'sensual', 1, 'Lying face to face with noses almost touching, just breathing together for a few minutes', { where: 'together' }),
  sym('s17', 'sensual', 1, 'Holding hands and slowly tracing each other’s palms and fingers', { where: 'together' }),
  ...pair('s18', 'sensual', 2,
    'Caressing and kissing {b}’s bare back slowly from the nape down to the waist',
    'Lying face down while {b} caresses and kisses your bare back from nape to waist',
    '{a} caressing and kissing {b}’s bare back slowly', { tags: ['nudity'], where: 'together' }),
  ...pair('s19', 'sensual', 2,
    'Running your palms slowly over {b}’s thighs and hips through soft fabric',
    'Feeling {b}’s palms run slowly over your thighs and hips through soft fabric',
    '{a} running palms slowly over {b}’s thighs and hips', { where: 'together' }),
  ...pair('s20', 'sensual', 3,
    'Peeling off {b}’s clothes one layer at a time and kissing each newly bare patch',
    'Being undressed one layer at a time while {b} kisses each newly bare patch',
    '{a} undressing {b} layer by layer, kissing each bare patch', { tags: ['nudity'], where: 'together' }),
  sym('s21', 'sensual', 1, 'Falling asleep on a call, hearing each other breathe', { where: 'apart' }),
  sym('s22', 'sensual', 1, 'Describing the long cuddle you will have when you meet again, one sense at a time', { where: 'apart' }),
  sym('s23', 'sensual', 2, 'Leaving a voice note about exactly how you will kiss each other’s neck and shoulders on reunion', { where: 'apart' }),
  sym('s24', 'sensual', 2, 'Describing a slow massage you will give on reunion, one step per message', { where: 'apart' }),
];

const FOREPLAY_MORE: DesireItem[] = [
  sym('f14', 'foreplay', 1, 'Stealing a lingering kiss in the doorway before one of you leaves the house', { where: 'together' }),
  sym('f15', 'foreplay', 1, 'Kissing along each other’s jaw and ears on the sofa, fully clothed', { tags: ['outside-bedroom'], where: 'together' }),
  ...pair('f16', 'foreplay', 1,
    'Kissing {b}’s hands, wrists, and inner elbows one by one',
    'Having {b} kiss your hands, wrists, and inner elbows one by one',
    '{a} kissing {b}’s hands, wrists, and inner elbows', { where: 'together' }),
  sym('f17', 'foreplay', 1, 'Setting a five-minute timer to do nothing but kiss', { where: 'together' }),
  ...pair('f18', 'foreplay', 2,
    'Nuzzling and kissing {b}’s {b:chest} through a thin shirt',
    'Having {b} nuzzle and kiss your {a:chest} through a thin shirt',
    '{a} nuzzling and kissing {b}’s chest through a shirt', { where: 'together' }),
  sym('f19', 'foreplay', 2, 'A kiss for every layer: each long kiss earns one piece of clothing off', { tags: ['nudity'], where: 'together' }),
  ...pair('f20', 'foreplay', 2,
    'Sliding a hand slowly up {b}’s thigh while you sit close on the sofa',
    'Feeling {b}’s hand slide slowly up your thigh while you sit close on the sofa',
    '{a} sliding a hand slowly up {b}’s thigh on the sofa', { tags: ['outside-bedroom'], where: 'together' }),
  sym('f21', 'foreplay', 2, 'Undressing each other from the waist up only, then exploring with hands and lips', { tags: ['nudity'], where: 'together' }),
  sym('f22', 'foreplay', 3, 'Teasing each other through underwear with fingertips until you are both desperate for more', { where: 'together' }),
  sym('f23', 'foreplay', 1, 'Sending one flirty text an hour, building a little story that ends at a kiss', { where: 'apart' }),
  sym('f24', 'foreplay', 1, 'Blowing a kiss at the camera and keeping a tally of how many you owe each other', { where: 'apart' }),
  sym('f25', 'foreplay', 2, 'Texting a teasing “here is exactly what I am wearing right now” description', { where: 'apart' }),
  sym('f26', 'foreplay', 2, 'Sending a countdown text each day before reunion: “in 3 days I will…”', { where: 'apart' }),
  sym('f27', 'foreplay', 2, 'Sending a flirty selfie in a favourite outfit with a wink', { tags: ['photos'], where: 'apart' }),
  sym('f28', 'foreplay', 3, 'Writing a slow-burn sexting story in alternating messages, one line each', { tags: ['dirty-talk'], where: 'apart' }),
  sym('f29', 'foreplay', 3, 'Leaving a low-voiced voicemail about what you are wearing and what you are thinking', { tags: ['dirty-talk'], where: 'apart' }),
  sym('f30', 'foreplay', 3, 'Describing exactly how you will undress each other when you reunite', { tags: ['dirty-talk', 'nudity'], where: 'apart' }),
  sym('f31', 'foreplay', 4, 'Describing the first ten minutes of your reunion in explicit detail, alternating sentences', { tags: ['dirty-talk'], where: 'apart' }),
];

const ORAL_MORE: DesireItem[] = [
  sym('o11', 'oral', 1, 'Long, gentle kisses with no goal but kissing, exploring lips, tongue, and breath', { where: 'together' }),
  sym('o12', 'oral', 1, 'Covering each other’s face in soft kisses: eyelids, nose, cheeks, and chin', { where: 'together' }),
  ...pair('o13', 'oral', 1,
    'Teasing {b}’s lower lip with soft kisses and gentle tugs',
    'Having {b} tease your lower lip with soft kisses and gentle tugs',
    '{a} teasing {b}’s lower lip with soft kisses', { where: 'together' }),
  sym('o14', 'oral', 1, 'Telling each other which kinds of kisses make you melt the most'),
  ...pair('o15', 'oral', 2,
    'Kissing a slow trail down {b}’s neck, collarbone, and {b:chest}',
    'Having {b} kiss a slow trail down your neck, collarbone, and {a:chest}',
    '{a} kissing a slow trail down {b}’s neck and chest', { tags: ['nudity'], where: 'together' }),
  sym('o16', 'oral', 2, 'Sucking gently on a fingertip while holding eye contact', { tags: ['oral'], where: 'together' }),
  ...pair('o17', 'oral', 4,
    'Going down on {b} in the shower with warm water running over you both',
    'Having {b} go down on you in the shower with warm water running over you both',
    '{a} going down on {b} in the shower', { tags: ['oral', 'outside-bedroom', 'nudity'], where: 'together' }),
  sym('o18', 'oral', 4, 'Trading oral for exactly ten minutes each, with a timer and no stopping early', { tags: ['oral'], where: 'together' }),
  ...pair('o19', 'oral', 4,
    'Combining your mouth and your fingers on {b} and building a slow, steady rhythm',
    'Having {b} combine mouth and fingers on you in a slow, steady rhythm',
    '{a} combining mouth and fingers on {b}', { tags: ['oral'], where: 'together' }),
  sym('o20', 'oral', 1, 'Describing the first kiss you will share on reunion in as much detail as you can', { where: 'apart' }),
  sym('o21', 'oral', 3, 'Whispering a voice note about where you will kiss each other first, slowly, all over', { tags: ['dirty-talk'], where: 'apart' }),
  sym('o22', 'oral', 4, 'Describing in explicit detail the oral you will give each other on reunion', { tags: ['oral', 'dirty-talk'], where: 'apart' }),
  ...pair('o23', 'oral', 4,
    'Telling {b} exactly how you would go down on {b:them} while {b:they} listen with eyes closed',
    'Listening with eyes closed while {b} describes exactly how {b:they} would go down on you',
    '{a} describing oral to {b} in detail over a call', { tags: ['oral', 'dirty-talk'], dir: { oral: 'talk', 'dirty-talk': 'ab' }, where: 'apart' }),
];

const POSITIONS_MORE: DesireItem[] = [
  sym('p15', 'positions', 1, 'Cuddling in spoons and swapping big and little spoon halfway through', { where: 'together' }),
  sym('p16', 'positions', 1, 'Resting your head on each other’s chest in turn and listening to the heartbeat', { where: 'together' }),
  sym('p17', 'positions', 1, 'Sitting back to back on the floor, leaning on each other and talking', { tags: ['outside-bedroom'], where: 'together' }),
  sym('p18', 'positions', 2, 'Sitting astride each other’s lap, fully clothed, kissing and rocking slowly', { where: 'together' }),
  sym('p19', 'positions', 2, 'Rolling slowly over one another to swap who is on top while kissing the whole time', { where: 'together' }),
  sym('p20', 'positions', 3, 'Straddling each other and kissing while hands roam under shirts', { where: 'together' }),
  sym('p21', 'positions', 4, 'Standing in the shower with one leg resting up on the edge for support', { tags: ['outside-bedroom', 'nudity'], where: 'together' }),
  sym('p22', 'positions', 1, 'Describing the cuddle position you miss most and promising it for reunion', { where: 'apart' }),
  sym('p23', 'positions', 2, 'Picking, by text and emoji, the embrace you will start with when you see each other', { where: 'apart' }),
  sym('p24', 'positions', 3, 'Taking turns describing the position you would choose in a hotel room on reunion', { tags: ['dirty-talk'], where: 'apart' }),
  sym('p25', 'positions', 4, 'Building a position together in explicit words, each adding one detail at a time', { tags: ['dirty-talk'], where: 'apart' }),
  sym('p26', 'positions', 4, 'Talking in the dark on a voice-only call, each describing where your hands are and what you imagine', { tags: ['dirty-talk'], where: 'apart' }),
];

const TOYS_MORE: DesireItem[] = [
  sym('t14', 'toys', 1, 'Choosing a new scent for the bedroom and making it “your smell” for slow nights'),
  sym('t15', 'toys', 1, 'Making a cosy corner with fairy lights, pillows, and a blanket nest just for the two of you', { where: 'together' }),
  sym('t16', 'toys', 1, 'Treating yourselves to soft new sheets and breaking them in with a long lazy morning', { where: 'together' }),
  sym('t17', 'toys', 1, 'Filling a “date night jar” with slips of paper: cuddles, massage, dancing, movie ideas'),
  sym('t18', 'toys', 2, 'Wearing nothing but each other’s shirts around the house for an evening', { tags: ['nudity'], where: 'together' }),
  sym('t19', 'toys', 2, 'Wearing a favourite perfume or cologne on purpose, to be noticed up close', { where: 'together' }),
  sym('t20', 'toys', 1, 'Sleeping in each other’s hoodie or shirt and confessing it on a call', { where: 'apart' }),
  sym('t21', 'toys', 1, 'Setting up a comfy phone or laptop stand and blankets for proper long video dates', { where: 'apart' }),
  sym('t22', 'toys', 2, 'Trying on outfits over video and asking which one they want to see on reunion', { where: 'apart' }),
  sym('t23', 'toys', 3, 'Wearing lingerie or favourite underwear under work clothes and confessing it on a call', { where: 'apart' }),
  sym('t24', 'toys', 3, 'Sending a covered-up suggestive photo: a bare shoulder, collarbone, or thigh', { tags: ['photos'], where: 'apart' }),
  sym('t25', 'toys', 4, 'Sending an explicit nude photo meant only for their eyes', { tags: ['photos', 'nudity'], where: 'apart' }),
  sym('t26', 'toys', 4, 'Filming a short private clip of yourself just for them to watch alone', { tags: ['photos', 'nudity'], where: 'apart' }),
];

const POWER_MORE: DesireItem[] = [
  ...pair('w11', 'power', 1,
    'Letting {b} choose everything about tonight, from snack to show to cuddle position, while you happily go along',
    'Choosing everything about tonight, from snack to show to cuddle position, while {b} happily goes along',
    '{b} choosing everything about tonight while {a} goes along', { tags: ['dominance'], dir: { dominance: 'ba' }, where: 'together' }),
  sym('w12', 'power', 1, 'Taking turns being “in charge” of a cuddle, choosing where the hands go: back, hair, shoulders', { tags: ['dominance'], where: 'together' }),
  sym('w13', 'power', 1, 'Agreeing on a hand squeeze that means “slower” or “more” and trying it out', { where: 'together' }),
  sym('w14', 'power', 1, 'Trading “yes day” coupons: for one day the other may ask for a small favour and you say yes', { tags: ['dominance'] }),
  ...pair('w15', 'power', 2,
    'Taking {b}’s hands and guiding them exactly where you want them',
    'Having {b} take your hands and guide them exactly where {b:they} want them',
    '{a} guiding {b}’s hands where {a:they} want them', { tags: ['dominance'], where: 'together' }),
  sym('w16', 'power', 2, 'Playing “Simon says” with kisses: one gives commands, the other obeys', { tags: ['dominance'], where: 'together' }),
  ...pair('w17', 'power', 3,
    'Telling {b} exactly where to put {b:their} hands, one instruction at a time, then praising {b:them}',
    'Being told exactly where to put your hands, one instruction at a time, and getting praised for it',
    '{a} directing where {b} puts {b:their} hands', { tags: ['dominance', 'dirty-talk'], where: 'together' }),
  sym('w18', 'power', 1, 'Trading tiny daily dares by text: drink water, stretch, send a smile', { tags: ['dominance'], where: 'apart' }),
  sym('w19', 'power', 2, 'Letting each other choose your outfit for the day and sending proof', { tags: ['dominance', 'photos'], where: 'apart' }),
  sym('w20', 'power', 3, 'A “wait for me” rule: no touching yourself until the other gives the go-ahead on a call', { tags: ['dominance'], where: 'apart' }),
  ...pair('w21', 'power', 4,
    'Controlling {b}’s pace over a call, telling {b:them} when to slow down, stop, and speed up',
    'Letting {b} control your pace over a call: slow down, stop, speed up on command',
    '{a} controlling {b}’s pace over a call', { tags: ['dominance', 'dirty-talk', 'climax'], where: 'apart' }),
  ...pair('w22', 'power', 4,
    'Telling {b} exactly when {b:they} may finish, over a call',
    'Waiting on a call for {b}’s go-ahead before you finish',
    '{a} telling {b} when {b:they} may finish over a call', { tags: ['dominance', 'climax'], where: 'apart' }),
  sym('w23', 'power', 4, 'Edging each other over a call: both stop on a count and resume on command', { tags: ['dominance', 'dirty-talk', 'climax'], where: 'apart' }),
];

const ROLEPLAY_MORE: DesireItem[] = [
  sym('rp15', 'roleplay', 1, 'Pretending to meet for the first time in a cosy bookshop, with a flirty introduction', { tags: ['roleplay'] }),
  sym('rp16', 'roleplay', 1, 'Planning an imaginary trip abroad in character as glamorous strangers on a romantic getaway', { tags: ['roleplay'] }),
  sym('rp17', 'roleplay', 1, 'One dinner as impossibly formal, polite dates who have only just met', { tags: ['roleplay'], where: 'together' }),
  sym('rp18', 'roleplay', 1, 'Playing a pair of old-film lovers and delivering dramatic lines to each other', { tags: ['roleplay'] }),
  sym('rp19', 'roleplay', 2, 'Rival coffee-shop regulars who finally admit the tension', { tags: ['roleplay'], where: 'together' }),
  sym('rp20', 'roleplay', 2, 'Spies at a masked ball passing secrets and stolen kisses', { tags: ['roleplay'], where: 'together' }),
  sym('rp21', 'roleplay', 2, 'Old flames who bump into each other after years and cannot stay away', { tags: ['roleplay'], where: 'together' }),
  sym('rp22', 'roleplay', 1, 'Writing letters in character as pen pals falling for each other', { tags: ['roleplay'], where: 'apart' }),
  sym('rp23', 'roleplay', 2, 'Texting as two strangers who just matched on a dating app', { tags: ['roleplay'], where: 'apart' }),
  sym('rp24', 'roleplay', 3, 'Late-night radio host and caller: one hosts a steamy show by voice note', { tags: ['roleplay', 'dirty-talk'], where: 'apart' }),
  sym('rp25', 'roleplay', 4, 'Anonymous phone call in made-up voices where you describe a fantasy in explicit detail', { tags: ['roleplay', 'dirty-talk'], where: 'apart' }),
  sym('rp26', 'roleplay', 3, 'Secret agents on opposite sides of the world sending coded flirty messages', { tags: ['roleplay'], where: 'apart' }),
];

const LOCATIONS_MORE: DesireItem[] = [
  sym('l15', 'locations', 1, 'Cuddling on a picnic blanket in the park or garden', { tags: ['outside-bedroom'], where: 'together' }),
  sym('l16', 'locations', 1, 'Making out on the sofa with the TV on mute', { tags: ['outside-bedroom'], where: 'together' }),
  sym('l17', 'locations', 1, 'Sharing a hammock or porch swing wrapped in one blanket', { tags: ['outside-bedroom'], where: 'together' }),
  sym('l18', 'locations', 1, 'A long drive with a favourite playlist and a hand on a knee', { tags: ['outside-bedroom'], where: 'together' }),
  sym('l19', 'locations', 1, 'Building a blanket fort on the living-room floor and spending an hour inside it', { tags: ['outside-bedroom'], where: 'together' }),
  sym('l20', 'locations', 2, 'Making out on the stairs, stopping every few steps for another kiss', { tags: ['outside-bedroom'], where: 'together' }),
  sym('l21', 'locations', 2, 'Making out on a rug in front of a heater or fireplace', { tags: ['outside-bedroom', 'temperature'], where: 'together' }),
  sym('l22', 'locations', 2, 'Reading in bed with your legs tangled and one hand always touching', { where: 'together' }),
  sym('l23', 'locations', 3, 'An unhurried afternoon with the curtains drawn while the house is empty', { where: 'together' }),
  sym('l24', 'locations', 1, 'Planning your next reunion down to the first hour: where, what you wear, who kisses first', { where: 'apart' }),
  sym('l25', 'locations', 1, 'Showing each other around the room you sleep in, including the side of the bed you miss them on', { where: 'apart' }),
  sym('l26', 'locations', 1, 'A video-call picnic: blankets on both floors, lunch on screen', { tags: ['outside-bedroom'], where: 'apart' }),
  sym('l27', 'locations', 2, 'Taking a call at the window or balcony at night and describing what you would do under these stars together', { tags: ['outside-bedroom'], where: 'apart' }),
  sym('l28', 'locations', 3, 'Choosing a hotel or hideaway for a future trip and sketching the night there, hour by hour', { tags: ['dirty-talk'], where: 'apart' }),
  sym('l29', 'locations', 4, 'Describing in explicit detail a spot in your home you want to claim on reunion', { tags: ['dirty-talk', 'outside-bedroom'], where: 'apart' }),
];

const TALK_MORE: DesireItem[] = [
  sym('tk15', 'talk', 1, 'Telling each other what you notice first when the other walks into a room'),
  sym('tk16', 'talk', 1, 'Sharing your favourite memory of each other from the last month'),
  sym('tk17', 'talk', 1, 'Telling each other exactly how you like to be kissed, then trying it', { where: 'together' }),
  sym('tk18', 'talk', 1, 'Making a “three yeses” list: three things you would love more of in your intimate life'),
  sym('tk19', 'talk', 1, 'Talking about what makes you feel most wanted'),
  sym('tk20', 'talk', 2, 'Describing in detail what you love most about being kissed on the neck'),
  sym('tk21', 'talk', 2, 'Telling each other your favourite way to be woken up'),
  sym('tk22', 'talk', 2, 'Naming a place you would love to be intimate on a future holiday'),
  sym('tk23', 'talk', 2, 'Admitting which outfit of the other’s catches your attention most and why'),
  sym('tk24', 'talk', 3, 'Describing in detail your favourite moment from the last time you were intimate', { tags: ['dirty-talk'] }),
  sym('tk25', 'talk', 1, 'A nightly five-minute call: one highlight, one thing you miss, one thing to look forward to', { where: 'apart' }),
  sym('tk26', 'talk', 1, 'Leaving a voice note of your laugh or a whispered “good night”', { where: 'apart' }),
  sym('tk27', 'talk', 1, 'Building a playlist of songs that remind you of each other and swapping stories behind each', { where: 'apart' }),
  sym('tk28', 'talk', 1, 'Playing a video-call quiz on how well you know each other', { where: 'apart' }),
  sym('tk29', 'talk', 2, 'Whispering good night with the lights off and describing how you would lie together', { where: 'apart' }),
  sym('tk30', 'talk', 2, 'Sharing a secret thing you daydreamed about the other on the commute today', { where: 'apart' }),
  sym('tk31', 'talk', 3, 'Recording a voice note about one fantasy you had about each other this week', { tags: ['dirty-talk'], where: 'apart' }),
  sym('tk32', 'talk', 3, 'Reading an erotic passage aloud to each other over a call', { tags: ['dirty-talk'], where: 'apart' }),
  ...pair('tk33', 'talk', 4,
    'Praising {b} in explicit detail over the phone while {b:they} touch {b:themself}',
    'Being praised in explicit detail over the phone while you touch yourself',
    '{a} praising {b} over the phone while {b} touches {b:themself}', { tags: ['dirty-talk', 'nudity'], where: 'apart' }),
  sym('tk34', 'talk', 4, 'Trading dirty confessions, each one saying something they have never admitted, escalating each round', { tags: ['dirty-talk'], where: 'apart' }),
  sym('tk35', 'talk', 4, 'Staying on the line afterward for slow, sleepy words and a long goodnight', { where: 'apart' }),
];

const KINKY_MORE: DesireItem[] = [
  sym('k15', 'kinky', 1, 'Agreeing on a safeword and a gentle “pause” signal and practising each once for fun'),
  sym('k16', 'kinky', 1, 'Whispering one curiosity you have into each other’s ear, with no pressure to act on it'),
  sym('k17', 'kinky', 1, 'Keeping a “ask me again in a month” list of curiosities you are not ready for yet'),
  sym('k18', 'kinky', 1, 'Hide and seek around the house with hot-and-cold hints and a kiss as the prize', { tags: ['outside-bedroom'], where: 'together' }),
  sym('k19', 'kinky', 2, 'Whispering a naughty plan for later, then acting totally casual until it happens', { tags: ['dirty-talk'], where: 'together' }),
  sym('k20', 'kinky', 2, 'A “kisses only above the shoulders” rule for a whole evening to build anticipation', { tags: ['dominance'], where: 'together' }),
  sym('k21', 'kinky', 2, 'Keeping the lights on and really looking at each other', { tags: ['nudity'], where: 'together' }),
  sym('k22', 'kinky', 4, 'Whispering a request you have never made out loud, then deciding together what to do with it', { tags: ['dirty-talk'] }),
  sym('k23', 'kinky', 1, 'Filling a “reunion jar” with ten desires and opening one a day while apart', { where: 'apart' }),
  sym('k24', 'kinky', 2, 'Daring each other to say one outrageous thing in the next call', { tags: ['dirty-talk'], where: 'apart' }),
  sym('k25', 'kinky', 3, 'Choosing a safeword and a “pause the call” signal for phone and video play', { where: 'apart' }),
  sym('k26', 'kinky', 3, 'Sending each other a ranked list of five fantasies and comparing them on a call', { where: 'apart' }),
  sym('k27', 'kinky', 4, 'Recording a voice note of the sounds you make when you climax, for headphones only', { tags: ['dirty-talk', 'climax'], where: 'apart' }),
  sym('k28', 'kinky', 4, 'Reading each other a fantasy you wrote in your notes app, in explicit detail', { tags: ['dirty-talk'], where: 'apart' }),
  ...pair('k29', 'kinky', 4,
    'Narrating for {b} in explicit detail what you are doing to yourself, while {b:they} watch on video',
    'Watching {b} on video while {b:they} narrate in explicit detail what {b:they} are doing',
    '{a} narrating self-touch to {b} on video', { tags: ['dirty-talk', 'nudity', 'climax'], where: 'apart' }),
];

// ============================================================================
// ACCESS (written for a partner with a physical access need; pairs only, so the flag sits on one specific seat).
// forAccess is written from the give half's point of view and mirrored onto the receive half.
// ============================================================================
const ACCESS_CARDS: DesireItem[] = [
  // ---- mobility ----
  ...pair('r33', 'romance', 1,
    'Kissing {b} at seated height, pulling a chair or sitting on the bed edge so your faces line up and no one has to stretch',
    'Being kissed at your own height while {b} pulls up close so your faces line up',
    '{a} kissing {b} at seated height', { forAccess: { b: 'mobility' }, where: 'together' }),
  ...pair('r34', 'romance', 1,
    'Planning a date where the route, venue, and seating all work for {b}, so nothing is a worry, then surprising {b:them} with it',
    'Being surprised by a date {b} planned so that the route, venue, and seating all work perfectly for you',
    '{a} planning a fully accessible surprise date for {b}', { forAccess: { b: 'mobility' }, where: 'together' }),
  ...pair('s25', 'sensual', 2,
    'Turning {b}’s transfer from chair to bed into slow foreplay: lingering holds, kisses, and warm hands at every step',
    'Making your transfer from chair to bed slow foreplay, with {b} lingering over kisses and warm hands at every step',
    '{a} turning {b}’s transfer into slow foreplay', { forAccess: { b: 'mobility' }, where: 'together' }),
  ...pair('s26', 'sensual', 2,
    'Giving {b} a slow massage while {b:they} lie on one side propped up with pillows and wedges',
    'Lying on your side, propped on pillows and wedges, while {b} gives you a slow massage',
    '{a} massaging {b} side-lying on pillows', { needs: { a: ['hands'] }, forAccess: { b: 'mobility' }, where: 'together' }),
  ...pair('f32', 'foreplay', 3,
    'Sitting beside {b} on the edge of the bed and making out with wandering hands until you both want to lie back',
    'Sitting on the edge of the bed with {b} beside you, making out with wandering hands until you both want to lie back',
    '{a} making out with {b} on the edge of the bed', { forAccess: { b: 'mobility' }, where: 'together' }),
  ...pair('f33', 'foreplay', 3,
    'Kneeling on cushions in front of {b} to take your time exploring {b:their} hips, thighs, and stomach with lips and hands',
    'Sitting back in your chair or at the bed edge while {b} kneels in front of you, exploring your hips, thighs, and stomach',
    '{a} kneeling to explore {b}’s hips and thighs', { needs: { a: ['kneel'] }, forAccess: { b: 'mobility' }, where: 'together' }),
  ...pair('o24', 'oral', 4,
    'Going down on {b} while {b:they} sit in the chair with the brakes on or at the bed edge, cushions under your knees',
    'Sitting in your chair with the brakes on, or at the bed edge, while {b} goes down on you from a cushioned kneel',
    '{a} going down on {b} while {b} sits at chair or bed height',
    { tags: ['oral'], needs: { a: ['kneel'], b: ['feel-lower'] }, forAccess: { b: 'mobility' }, where: 'together' }),
  ...pair('p27', 'positions', 3,
    'Straddling {b} in the chair with the brakes locked, facing {b:them}, kissing and rocking slowly',
    'Having {b} straddle your lap in the chair with the brakes locked, kissing and rocking slowly',
    '{a} straddling {b} in the chair with the brakes on', { needs: { a: ['straddle'] }, forAccess: { b: 'mobility' }, where: 'together' }),
  ...pair('p28', 'positions', 4,
    'Lying side by side with {b} and using wedges and pillows to find a slow angle that needs no kneeling and no strength',
    'Lying side by side with {b}, wedges and pillows finding you a slow angle that needs no kneeling and no strength',
    '{a} and {b} finding a supported side-lying angle', { needs: { a: ['penetration'], b: ['penetration'] }, forAccess: { b: 'mobility' }, where: 'together' }),
  ...pair('p29', 'positions', 2,
    'Telling {b} on a call exactly how you will arrange pillows and the bed so {b:they} are comfortable and close on reunion',
    'Hearing {b} describe on a call how the bed and pillows will be arranged so you are comfortable and close on reunion',
    '{a} describing how the bed will be set up for {b} on reunion', { forAccess: { b: 'mobility' }, where: 'apart' }),
  ...pair('t27', 'toys', 3,
    'Using a vibrator on {b} from the side of the bed while {b:they} are propped up on pillows, everything within easy reach',
    'Being propped up on pillows while {b} uses a vibrator on you from the side of the bed, everything within reach',
    '{a} using a vibrator on {b} propped on pillows', { tags: ['toys'], needs: { a: ['hands'] }, forAccess: { b: 'mobility' }, where: 'together' }),
  ...pair('w24', 'power', 2,
    'Letting {b} decide where the chair parks and how close you sit, then following {b:their} lead for kisses and touch',
    'Deciding where your chair parks and how close {b} sits, then leading the kisses and touch',
    '{b} deciding where the chair parks and how close {a} sits', { tags: ['dominance'], dir: { dominance: 'ba' }, forAccess: { b: 'mobility' }, where: 'together' }),
  ...pair('tk36', 'talk', 4,
    'Describing to {b} in explicit detail the seated position you will take together in the chair on reunion',
    'Hearing {b} describe in explicit detail the seated position you will take together in your chair on reunion',
    '{a} describing a seated reunion position to {b}', { tags: ['dirty-talk'], forAccess: { b: 'mobility' }, where: 'apart' }),

  // ---- sensation ----
  ...pair('s27', 'sensual', 1,
    'Spending an evening mapping where touch feels best on {b}, trying one spot at a time and asking for a score out of ten',
    'Spending an evening with {b} mapping where touch feels best on you, one spot at a time, giving each a score out of ten',
    '{a} mapping where touch feels best on {b}', { forAccess: { b: 'sensation' }, where: 'together' }),
  ...pair('s28', 'sensual', 2,
    'Finding and naming new favourite spots on {b}: ears, neck, inner arms, scalp, fingertips, and the line where feeling changes',
    'Having {b} find and name new favourite spots on you: ears, neck, inner arms, scalp, fingertips, and the line where feeling changes',
    '{a} finding and naming new favourite spots on {b}', { forAccess: { b: 'sensation' }, where: 'together' }),
  ...pair('s29', 'sensual', 2,
    'Playing with warm breath, a cool fingertip, and a warm palm along {b}’s neck, collarbone, and inner arms',
    'Feeling {b}’s warm breath, a cool fingertip, and a warm palm along your neck, collarbone, and inner arms',
    '{a} playing with temperature on {b}’s neck and arms', { tags: ['temperature'], forAccess: { b: 'sensation' }, where: 'together' }),
  ...pair('s30', 'sensual', 1,
    'Guiding {b} through five minutes of tantra-style breathing, foreheads touching, eyes open, breath in sync',
    'Being guided by {b} through five minutes of tantra-style breathing, foreheads touching, eyes open, breath in sync',
    '{a} guiding {b} through tantra-style breathing', { forAccess: { b: 'sensation' }, where: 'together' }),
  ...pair('s31', 'sensual', 2,
    'Guiding {b} over video through a self-mapping: touch one spot at a time and describe exactly what it feels like',
    'Being guided by {b} over video through a self-mapping: touching one spot at a time and describing what it feels like',
    '{a} guiding {b} through a self-mapping over video', { forAccess: { b: 'sensation' }, where: 'apart' }),
  ...pair('f34', 'foreplay', 3,
    'Kissing and teasing {b}’s ears, neck, and nipples slowly until {b:they} are breathless',
    'Having {b} kiss and tease your ears, neck, and nipples slowly until you are breathless',
    '{a} teasing {b}’s ears, neck, and nipples', { forAccess: { b: 'sensation' }, where: 'together' }),
  ...pair('o25', 'oral', 3,
    'Kissing and sucking slowly on {b}’s fingertips, earlobes, and nipples, finding which ones make {b:them} gasp',
    'Having {b} kiss and suck slowly on your fingertips, earlobes, and nipples, finding which ones make you gasp',
    '{a} kissing and sucking {b}’s fingertips, ears, and nipples', { tags: ['oral'], forAccess: { b: 'sensation' }, where: 'together' }),
  ...pair('tk37', 'talk', 3,
    'Watching {b} closely while you touch {b:them} and narrating every reaction aloud, because it turns you on',
    'Being watched closely while {b} touches you and narrates every reaction aloud',
    '{a} narrating {b}’s reactions while touching {b:them}', { tags: ['dirty-talk'], forAccess: { b: 'sensation' }, where: 'together' }),
  ...pair('tk38', 'talk', 3,
    'Describing to {b} on a call exactly how you will map {b:their} whole body on reunion, one spot per sentence',
    'Hearing {b} describe on a call exactly how {b:they} will map your whole body on reunion, one spot per sentence',
    '{a} describing how they will map {b}’s body on reunion', { forAccess: { b: 'sensation' }, where: 'apart' }),
  ...pair('k30', 'kinky', 4,
    'Edging {b} with lips, hands, and words on every place that feels, building a slow full-body climax',
    'Being edged by {b} with lips, hands, and words on every place you feel, building a slow full-body climax',
    '{a} edging {b} toward a full-body climax', { tags: ['climax'], needs: { a: ['hands'] }, forAccess: { b: 'sensation' }, where: 'together' }),

  // ---- hands ----
  ...pair('s32', 'sensual', 2,
    'Sliding slowly along {b} in a long full-body caress with your arms, hair, and cheek',
    'Lying still while {b} slides along you in a long full-body caress with arms, hair, and cheek',
    '{a} giving {b} a long full-body caress', { forAccess: { b: 'hands' }, where: 'together' }),
  ...pair('f35', 'foreplay', 2,
    'Taking {b}’s hand and guiding it slowly over your skin, showing exactly where and how',
    'Letting {b} take your hand and guide it over {b:their} skin, so you never have to work out where',
    '{a} guiding {b}’s hand over {a:their} skin', { forAccess: { b: 'hands' }, where: 'together' }),
  ...pair('f36', 'foreplay', 3,
    'Using only your mouth, cheeks, and hair to explore {b}’s neck, chest, and stomach',
    'Being explored by {b} with only mouth, cheeks, and hair across your neck, chest, and stomach',
    '{a} exploring {b} with mouth, cheeks, and hair', { forAccess: { a: 'hands' }, where: 'together' }),
  ...pair('t28', 'toys', 3,
    'Setting a hands-free wearable toy on {b} and playing with the app controls from across the bed',
    'Wearing a hands-free toy while {b} plays with the app controls from across the bed',
    '{a} controlling a hands-free wearable toy on {b}', { tags: ['toys'], needs: { a: ['hands'] }, forAccess: { b: 'hands' }, where: 'together' }),
  ...pair('t29', 'toys', 3,
    'Controlling {b}’s hands-free app toy remotely while you talk {b:them} through it',
    'Wearing a hands-free app toy while {b} controls it remotely and talks you through it',
    '{a} controlling {b}’s app toy while talking {b:them} through it', { tags: ['toys', 'dirty-talk'], forAccess: { b: 'hands' }, where: 'apart' }),
  ...pair('w25', 'power', 3,
    'Using only your voice to direct {b}: where to touch, how slowly, how firmly',
    'Following {b}’s voice: where to touch, how slowly, how firmly',
    '{a} directing {b} by voice alone', { tags: ['dominance'], forAccess: { a: 'hands' }, where: 'together' }),

  // ---- stamina ----
  ...pair('s33', 'sensual', 1,
    'Giving {b} a gentle ten-minute massage while {b:they} lie propped on pillows',
    'Lying propped on pillows for a gentle ten-minute massage from {b}',
    '{a} giving {b} a gentle ten-minute massage', { needs: { a: ['hands'] }, forAccess: { b: 'stamina' }, where: 'together' }),
  ...pair('f37', 'foreplay', 2,
    'Leading short bursts of kissing and touch with {b}, with a pause-and-breathe cuddle between each one',
    'Following {b}’s lead in short bursts of kissing and touch, with a pause-and-breathe cuddle between each one',
    '{a} leading short bursts of kissing and touch with {b}', { forAccess: { b: 'stamina' }, where: 'together' }),
  ...pair('p30', 'positions', 1,
    'Holding {b} in a long, slow spoon with no goal, hands drifting wherever {b:they} like',
    'Being held in a long, slow spoon by {b} with no goal, hands drifting wherever you like',
    '{a} holding {b} in a long, slow spoon', { forAccess: { b: 'stamina' }, where: 'together' }),
  ...pair('p31', 'positions', 4,
    'Slow side-lying sex with {b}, a pillow between and under, minimal movement and plenty of breaks',
    'Slow side-lying sex with {b}, a pillow between and under, minimal movement and plenty of breaks, at your pace',
    '{a} and {b} having slow side-lying sex with plenty of breaks', { needs: { a: ['penetration'], b: ['penetration'] }, forAccess: { b: 'stamina' }, where: 'together' }),
  ...pair('w26', 'power', 3,
    'Taking over all the effort, doing all the moving while {b} lies back and does nothing but feel',
    'Lying back and doing nothing but feel while {b} takes over all the effort',
    '{a} doing all the moving while {b} lies back', { tags: ['dominance'], needs: { a: ['long'] }, forAccess: { b: 'stamina' }, where: 'together' }),
  ...pair('tk39', 'talk', 2,
    'Leading a slow lying-down call with {b}: both in bed, camera propped, soft words and sleepy touch at {b:their} pace',
    'Having {b} lead a slow lying-down call: both in bed, camera propped, soft words and sleepy touch at your pace',
    '{a} leading a slow lying-down call with {b}', { forAccess: { b: 'stamina' }, where: 'apart' }),

  // ---- no penetration ----
  ...pair('f38', 'foreplay', 4,
    'Pressing against {b} and sliding together body to body with plenty of lube, bringing you both to the edge',
    'Having {b} press against you and slide together body to body with plenty of lube, bringing you both to the edge',
    '{a} and {b} grinding body to body with lube', { needs: { a: ['feel-lower'] }, forAccess: { b: 'noPenetration' }, where: 'together' }),
  ...pair('f39', 'foreplay', 4,
    'Edging {b} with no penetration at all, using hands, lips, and a toy on the outside only',
    'Being edged by {b} with no penetration at all, using hands, lips, and a toy on the outside only',
    '{a} edging {b} entirely externally', { tags: ['climax', 'toys'], needs: { a: ['hands'], b: ['feel-lower'] }, forAccess: { b: 'noPenetration' }, where: 'together' }),
  ...pair('p32', 'positions', 3,
    'Rubbing slowly against {b}’s thigh while {b:they} grip you close, grinding until you are both gasping',
    'Gripping {b} close while {b:they} rub slowly against your thigh, grinding until you are both gasping',
    '{a} grinding on {b}’s thigh', { needs: { a: ['feel-lower'] }, forAccess: { b: 'noPenetration' }, where: 'together' }),
  ...pair('t30', 'toys', 4,
    'Circling and pressing a vibrator on the outside of {b} only, until {b:they} are begging',
    'Having {b} circle and press a vibrator on the outside only, until you are begging',
    '{a} using a vibrator externally on {b}', { tags: ['toys'], needs: { a: ['hands'], b: ['feel-lower'] }, forAccess: { b: 'noPenetration' }, where: 'together' }),
  ...pair('tk40', 'talk', 4,
    'Telling {b} on a call exactly how you will make each other finish with hands, mouths, and bodies only',
    'Hearing {b} tell you on a call exactly how you will make each other finish with hands, mouths, and bodies only',
    '{a} describing hands-and-mouth-only play to {b}', { tags: ['dirty-talk'], forAccess: { b: 'noPenetration' }, where: 'apart' }),
];

// ============================================================================
// PHYSICAL NEEDS (keyed by item id, or by pairId for give/receive pairs; written from the giver's point of view and
// mirrored onto the receive half). For symmetric items both partners are checked, so `a` alone covers both.
// ============================================================================
type NeedSpec = { a?: Need[]; b?: Need[] };
const NEEDS_TABLE: Record<string, NeedSpec> = {
  r01: { a: ['move'] },
  r09: { a: ['stand'] },
  r16: { a: ['move'] },
  r19: { a: ['stand'] },
  r24: { a: ['move'] },
  r29: { a: ['stand'] },
  s01: { a: ['hands', 'long'] },
  s06: { a: ['stand', 'hands'], b: ['stand'] },
  s07: { a: ['hands'], b: ['feel-lower'] },
  s08: { a: ['hands'] },
  s18: { b: ['roll'] },
  s20: { a: ['hands'] },
  f02: { a: ['feel-lower'] },
  f04: { a: ['hands'] },
  f05: { a: ['stand'] },
  f06: { a: ['hands', 'feel-lower'] },
  f07: { a: ['hands', 'feel-lower'] },
  f08: { a: ['hands'], b: ['feel-lower'] },
  f09: { a: ['hands'], b: ['feel-lower'] },
  f11: { a: ['hands'], b: ['feel-lower'] },
  f12: { a: ['hands'], b: ['feel-lower'] },
  f19: { a: ['hands'] },
  f21: { a: ['hands'] },
  f22: { a: ['feel-lower'] },
  o01: { b: ['feel-lower'] },
  o02: { b: ['feel-lower'] },
  o03: { b: ['feel-lower'] },
  o04: { a: ['long'], b: ['feel-lower'] },
  o05: { b: ['feel-lower'] },
  o06: { b: ['feel-lower'] },
  o07: { b: ['feel-lower'] },
  o08: { a: ['kneel'], b: ['feel-lower'] },
  o09: { a: ['feel-lower'] },
  o17: { a: ['kneel', 'stand'], b: ['stand', 'feel-lower'] },
  o18: { a: ['long', 'feel-lower'] },
  o19: { a: ['hands'], b: ['feel-lower'] },
  p01: { a: ['penetration'] },
  p02: { a: ['straddle', 'penetration'] },
  p03: { a: ['kneel', 'penetration'] },
  p04: { a: ['roll', 'penetration'] },
  p05: { a: ['stand', 'penetration'] },
  p06: { a: ['penetration', 'feel-lower'] },
  p07: { a: ['feel-lower'] },
  p08: { a: ['straddle', 'penetration'] },
  p09: { a: ['stand', 'penetration'] },
  p13: { a: ['straddle', 'penetration'], b: ['penetration'] },
  p14: { a: ['straddle', 'penetration', 'long'] },
  p18: { a: ['straddle'] },
  p19: { a: ['straddle', 'roll'] },
  p20: { a: ['straddle'] },
  p21: { a: ['stand'] },
  t02: { a: ['hands'] },
  t03: { a: ['feel-lower'] },
  t04: { a: ['penetration'] },
  t08: { a: ['penetration'] },
  t12: { a: ['hands'] },
  w02: { a: ['hands'] },
  w04: { a: ['hands'] },
  rp02: { a: ['hands'] },
  rp05: { a: ['hands'] },
  l02: { a: ['stand'] },
  l03: { a: ['stand'] },
  l06: { a: ['move'] },
  l20: { a: ['move'] },
  k02: { a: ['hands'] },
  k04: { a: ['hands', 'penetration'], b: ['penetration'] },
  k05: { a: ['hands'], b: ['feel-lower'] },
  k06: { a: ['penetration'] },
  k08: { a: ['feel-lower'] },
  k09: { a: ['long'] },
  k10: { a: ['feel-lower'] },
  k11: { a: ['hands'] },
  k18: { a: ['move'] },
  t25: { a: ['hands'] },
  t26: { a: ['hands'] },
};

function applyNeeds(items: DesireItem[]): DesireItem[] {
  return items.map((d) => {
    const spec = NEEDS_TABLE[d.pairId ?? d.id];
    if (!spec || d.needs) return d;
    const needs = d.role === 'receive' ? mirrorAccess(spec, undefined).needs : spec;
    return { ...d, needs };
  });
}

export const DESIRES: readonly DesireItem[] = applyNeeds([
  ...ROMANCE,
  ...ROMANCE_MORE,
  ...SENSUAL,
  ...SENSUAL_MORE,
  ...FOREPLAY,
  ...FOREPLAY_MORE,
  ...ORAL,
  ...ORAL_MORE,
  ...POSITIONS,
  ...POSITIONS_MORE,
  ...TOYS,
  ...TOYS_MORE,
  ...POWER,
  ...POWER_MORE,
  ...ROLEPLAY,
  ...ROLEPLAY_MORE,
  ...LOCATIONS,
  ...LOCATIONS_MORE,
  ...TALK,
  ...TALK_MORE,
  ...KINKY,
  ...KINKY_MORE,
  ...ACCESS_CARDS,
]);

export const DESIRE_BY_ID: ReadonlyMap<string, DesireItem> = new Map(DESIRES.map((d) => [d.id, d]));

export interface DesirePair {
  pairId: string;
  give: DesireItem;
  receive: DesireItem;
}

export const PAIRS_BY_ID: ReadonlyMap<string, DesirePair> = (() => {
  const map = new Map<string, Partial<DesirePair>>();
  for (const item of DESIRES) {
    if (!item.pairId) continue;
    const entry = map.get(item.pairId) ?? { pairId: item.pairId };
    if (item.role === 'give') entry.give = item;
    else if (item.role === 'receive') entry.receive = item;
    map.set(item.pairId, entry);
  }
  const out = new Map<string, DesirePair>();
  for (const [k, v] of map) {
    if (v.give && v.receive) out.set(k, v as DesirePair);
  }
  return out;
})();
