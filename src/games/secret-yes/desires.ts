import type { Card } from '../../couple/content';
import type { Heat } from '../../couple/setup';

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

const sym = (id: string, category: DesireCategory, heat: Heat, text: string, extra: Extra = {}): DesireItem => ({
  id,
  category,
  heat,
  text,
  ...extra,
});

const pair = (
  pairId: string,
  category: DesireCategory,
  heat: Heat,
  giveText: string,
  recvText: string,
  matchText: string,
  extra: Omit<Extra, 'matchText' | 'body'> & { giveBody?: Card['body']; recvBody?: Card['body'] } = {},
): [DesireItem, DesireItem] => {
  const { giveBody, recvBody, ...rest } = extra;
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
    { where: 'together' },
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

export const DESIRES: readonly DesireItem[] = [
  ...ROMANCE,
  ...SENSUAL,
  ...FOREPLAY,
  ...ORAL,
  ...POSITIONS,
  ...TOYS,
  ...POWER,
  ...ROLEPLAY,
  ...LOCATIONS,
  ...TALK,
  ...KINKY,
];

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
