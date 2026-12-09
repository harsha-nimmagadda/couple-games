import type { Card } from '../../couple/content';

export type DeckId = 'spark' | 'us' | 'deeper' | 'desire' | 'tiny-acts' | 'future';
export type ArcStage = 'light' | 'deep' | 'warm';

export interface CloserCard extends Card {
  deck: DeckId;
  arc: ArcStage;
}

export interface DeckMeta {
  id: DeckId;
  name: string;
  emoji: string;
  desc: string;
}

export const DECKS: readonly DeckMeta[] = [
  { id: 'spark', name: 'Spark', emoji: '✨', desc: 'Light, fun, getting to know you again' },
  { id: 'us', name: 'Us', emoji: '💞', desc: 'Memories, your story, appreciation' },
  { id: 'deeper', name: 'Deeper', emoji: '🌙', desc: 'Dreams, fears, values, vulnerability' },
  { id: 'desire', name: 'Desire', emoji: '🔥', desc: 'Attraction, intimacy, feeling wanted' },
  { id: 'tiny-acts', name: 'Tiny Acts', emoji: '🤍', desc: 'Small tender actions and quiet moments' },
  { id: 'future', name: 'Future', emoji: '🌱', desc: 'Plans, adventures, growing together' },
];

export const DECK_IDS: readonly DeckId[] = DECKS.map((d) => d.id);
export const DECK_BY_ID = new Map<DeckId, DeckMeta>(DECKS.map((d) => [d.id, d]));

const card = (
  deck: DeckId,
  id: string,
  arc: ArcStage,
  heat: 1 | 2 | 3 | 4,
  text: string,
  extra: Omit<CloserCard, 'id' | 'deck' | 'arc' | 'heat' | 'text'> = {},
): CloserCard => ({
  id,
  deck,
  arc,
  heat,
  text,
  ...extra,
});

// ============================================================================
// SPARK (44 cards) — light, fun, getting to know you again
// ============================================================================

export const SPARK_CARDS: CloserCard[] = [
  card('spark', 'sp-01', 'light', 1, 'What tiny moment from this week gave you an unexpected boost of joy?'),
  card('spark', 'sp-02', 'light', 1, 'If we had a completely free afternoon tomorrow with zero chores, how would you spend it with {b}?'),
  card('spark', 'sp-03', 'light', 1, 'What small habit of yours has changed since you and {b} got together?'),
  card('spark', 'sp-04', 'light', 1, 'Which song right now makes you want to turn the volume up in the car?'),
  card('spark', 'sp-05', 'light', 1, 'What was a mild obsession you had as a kid that still makes you smile?'),
  card('spark', 'sp-06', 'light', 1, 'If you could invite {b} into any fictional world for a weekend, where would you go?'),
  card('spark', 'sp-07', 'light', 1, 'What is something silly that always makes you laugh even when you are trying to stay serious?'),
  card('spark', 'sp-08', 'light', 1, 'Which meal could you happily eat twice a week for the rest of the year?'),
  card('spark', 'sp-09', 'light', 1, 'What is a hobby or weird skill you secretly want to pick up just for fun?'),
  card('spark', 'sp-10', 'light', 1, 'When did you last feel completely like your playful self?'),
  card('spark', 'sp-11', 'light', 1, 'What outfit or colour does {b} wear that always catches your eye?'),
  card('spark', 'sp-12', 'light', 1, 'If the two of you started a cosy little cafe or bookstore, what would you call it?'),
  card('spark', 'sp-13', 'light', 1, 'What is a small luxury under twenty bucks that makes your day noticeably better?'),
  card('spark', 'sp-14', 'light', 1, 'Which season of the year brings out the best version of you, and why?'),
  card('spark', 'sp-15', 'light', 1, 'What is something {b} introduced you to that you now genuinely love?'),
  card('spark', 'sp-16', 'light', 1, 'If you had to cook a signature dish to impress {b} tonight, what would be on the plate?'),
  card('spark', 'sp-17', 'light', 1, 'What movie or show could you rewatch with {b} every single year?'),
  card('spark', 'sp-18', 'light', 1, 'What is one playful hill you will happily die on?'),
  card('spark', 'sp-19', 'light', 1, 'What sound around the house or outdoors instantly helps you unwind?'),
  card('spark', 'sp-20', 'light', 1, 'What surprised you most about {b} after you knew {b:them} for a few months?'),
  card('spark', 'sp-21', 'light', 1, 'If we packed one carry-on bag tonight and caught a train, what kind of place are we heading to?'),
  card('spark', 'sp-22', 'light', 1, 'What is a small ritual in your morning or evening that feels sacred to you?'),
  card('spark', 'sp-23', 'light', 1, 'Which compliment from {b} still pops into your head on ordinary days?'),
  card('spark', 'sp-24', 'light', 1, 'What was your very best impulsive decision?'),
  card('spark', 'sp-25', 'light', 1, 'If {b} had a secret superpower based on {b:their} personality, what would it be?'),
  card('spark', 'sp-26', 'light', 1, 'What is a story from your life you love telling when you are with people you trust?'),
  card('spark', 'sp-27', 'light', 1, 'What kind of weather puts you in the best mood?'),
  card('spark', 'sp-28', 'light', 1, 'What is one harmless quirk of {b:theirs} that you find quietly endearing?'),
  card('spark', 'sp-29', 'deep', 1, 'What part of your personality do you think only {b} really gets to see?'),
  card('spark', 'sp-30', 'deep', 1, 'What is something new you have learned about yourself in the past year?'),
  card('spark', 'sp-31', 'deep', 1, 'When you feel totally drained, what actually refills your tank fastest?'),
  card('spark', 'sp-32', 'deep', 1, 'What kind of curiosity or daydream has been living in the back of your mind lately?'),
  card('spark', 'sp-33', 'deep', 1, 'What is something you used to be shy about that you feel much freer with now?'),
  card('spark', 'sp-34', 'deep', 1, 'Which version of your life would your younger self be happiest to see right now?'),
  card('spark', 'sp-35', 'warm', 1, 'What is one small thing {b} did recently that made your day feel lighter?'),
  card('spark', 'sp-36', 'warm', 1, 'What expression on {b:their} face do you never get tired of seeing?'),
  card('spark', 'sp-37', 'warm', 1, 'What is a tiny everyday moment with {b} that feels richer than people realize?'),
  card('spark', 'sp-38', 'warm', 1, 'How does {b} make ordinary errands or quiet nights feel more fun?'),
  card('spark', 'sp-39', 'warm', 1, 'What is your favourite way to make {b} smile without saying a word?'),
  card('spark', 'sp-40', 'warm', 1, 'What is one playful memory with {b} you hope you are still laughing about in twenty years?'),
  card('spark', 'sp-41', 'light', 1, 'What scent or flavour instantly brings back a vivid happy memory?'),
  card('spark', 'sp-42', 'light', 2, 'What non-obvious look or gesture from {b} across a room still gives you butterflies?'),
  card('spark', 'sp-43', 'light', 2, 'What playful flirtation from {b} always works on you, no matter how busy the day was?'),
  card('spark', 'sp-44', 'warm', 1, 'If tonight had a one-word theme for the two of us, what word would you pick?'),
];

// ============================================================================
// US (42 cards) — memories, the relationship, appreciation
// ============================================================================

export const US_CARDS: CloserCard[] = [
  card('us', 'us-01', 'light', 1, 'What is your favourite memory of the two of you laughing until it hurt?'),
  card('us', 'us-02', 'light', 1, 'What was going through your mind right before or during our first real date?'),
  card('us', 'us-03', 'light', 1, 'Which inside joke between you and {b} still catches you off guard?'),
  card('us', 'us-04', 'light', 1, 'What is a small habit we picked up together that feels uniquely ours?'),
  card('us', 'us-05', 'light', 1, 'Which photo of the two of you is your favourite, and what happened right before it was taken?'),
  card('us', 'us-06', 'light', 1, 'What was the moment you first realised {b} was someone genuinely special?'),
  card('us', 'us-07', 'light', 1, 'What is the funniest minor disaster we turned into a good story?'),
  card('us', 'us-08', 'light', 1, 'Which meal, trip, or late-night drive together stands out brightest in your memory?'),
  card('us', 'us-09', 'light', 1, 'How did you describe {b} to a friend when you first started getting close?'),
  card('us', 'us-10', 'light', 1, 'What song or movie feels permanently tied to an early chapter of us?'),
  card('us', 'us-11', 'light', 1, 'If you could press replay on any ordinary weekend we shared, which one would you choose?'),
  card('us', 'us-12', 'light', 1, 'What is the best unexpected surprise {b} has ever pulled off for you?'),
  card('us', 'us-13', 'deep', 1, 'What hard day or storm did we weather together that quietly made us stronger?'),
  card('us', 'us-14', 'deep', 1, 'How have you seen {b} grow since the early days of your relationship?'),
  card('us', 'us-15', 'deep', 1, 'How have you personally grown because of being loved by {b}?'),
  card('us', 'us-16', 'deep', 1, 'When do you feel most like a true team with {b}?'),
  card('us', 'us-17', 'deep', 1, 'What is one way we communicate better now than we used to?'),
  card('us', 'us-18', 'deep', 1, 'When did {b} show up for you in a way you will never forget?'),
  card('us', 'us-19', 'deep', 1, 'What part of our relationship are you proudest of protecting even when life gets hectic?'),
  card('us', 'us-20', 'deep', 1, 'What is a misunderstanding we worked through that helped you understand {b} more deeply?'),
  card('us', 'us-21', 'deep', 1, 'What do you think is the quiet superpower of the two of us together?'),
  card('us', 'us-22', 'deep', 1, 'When do you feel closest to {b} without either of you having to explain anything?'),
  card('us', 'us-23', 'deep', 1, 'What small shift in how we spend evenings or weekends together would nourish us right now?'),
  card('us', 'us-24', 'deep', 1, 'What is something you used to hold back in relationships that feels safe with {b}?'),
  card('us', 'us-25', 'deep', 1, 'Which shared value keeps the two of us grounded when things feel noisy outside?'),
  card('us', 'us-26', 'deep', 1, 'What is a memory from our first year together that still feels warm when you think of it?'),
  card('us', 'us-27', 'warm', 1, 'What is one thing {b} does every week that you appreciate more than you usually say?'),
  card('us', 'us-28', 'warm', 1, 'What quality of {b:theirs} makes you feel proud to be {b:their} partner?'),
  card('us', 'us-29', 'warm', 1, 'When does {b} make you feel most deeply seen and cared for?'),
  card('us', 'us-30', 'warm', 1, 'What small gesture from {b} feels like home to you every single time?'),
  card('us', 'us-31', 'warm', 1, 'What is one thing you have never thanked {b} enough for?'),
  card('us', 'us-32', 'warm', 1, 'How does {b} love you in a way nobody else ever has?'),
  card('us', 'us-33', 'warm', 1, 'What is your favourite thing about the way {b} greets you after time apart?'),
  card('us', 'us-34', 'warm', 1, 'Which detail about {b} are you most grateful to get to witness up close?'),
  card('us', 'us-35', 'warm', 1, 'What moment from the last month made you silently think, "I am really glad it is us"?'),
  card('us', 'us-36', 'warm', 1, 'What kindness does {b} offer others that makes you admire {b:them} even more?'),
  card('us', 'us-37', 'warm', 1, 'If you wrote {b} a short thank-you note for this season of life, what would the first line say?'),
  card('us', 'us-38', 'warm', 1, 'What makes resting next to {b} feel different from being anywhere else?'),
  card('us', 'us-39', 'warm', 1, 'What is one way {b} softens the hard edges of your day without even trying?'),
  card('us', 'us-40', 'warm', 1, 'Which part of {b:their} heart do you hope {b:they} always stays proud of?'),
  card('us', 'us-41', 'warm', 1, 'When have you felt most cherished by {b} recently?'),
  card('us', 'us-42', 'warm', 1, 'What three words best capture how being with {b} feels to you right now?'),
];

// ============================================================================
// DEEPER (42 cards) — dreams, fears, values, vulnerability
// ============================================================================

export const DEEPER_CARDS: CloserCard[] = [
  card('deeper', 'dp-01', 'light', 1, 'What is a belief or priority you hold now that would surprise you five years ago?'),
  card('deeper', 'dp-02', 'light', 1, 'When do you feel most grounded and honest with yourself?'),
  card('deeper', 'dp-03', 'light', 1, 'What kind of conversation makes you lose track of time?'),
  card('deeper', 'dp-04', 'light', 1, 'What lesson took you the longest to learn, and how does it shape you today?'),
  card('deeper', 'dp-05', 'light', 1, 'What kind of praise feels genuinely meaningful to you versus awkward to hear?'),
  card('deeper', 'dp-06', 'light', 1, 'What part of your daily life brings you quiet pride that few people notice?'),
  card('deeper', 'dp-07', 'light', 1, 'What is a dream you shelved once that still tugs at your sleeve sometimes?'),
  card('deeper', 'dp-08', 'light', 1, 'What makes you feel emotionally safe enough to take off your armour?'),
  card('deeper', 'dp-09', 'light', 1, 'When you are overwhelmed, what kind of support helps more than advice?'),
  card('deeper', 'dp-10', 'light', 1, 'What value from your upbringing do you cherish, and which one did you intentionally leave behind?'),
  card('deeper', 'dp-11', 'deep', 1, 'What quiet fear or worry have you been carrying lately that you do not voice much?'),
  card('deeper', 'dp-12', 'deep', 1, 'Where in your life right now do you feel like you are still figuring things out as you go?'),
  card('deeper', 'dp-13', 'deep', 1, 'What does feeling truly known by someone mean to you?'),
  card('deeper', 'dp-14', 'deep', 1, 'When you doubt yourself, what voice or old story usually tries to take the mic?'),
  card('deeper', 'dp-15', 'deep', 1, 'What is a vulnerable truth about what you need in love that took courage to admit?'),
  card('deeper', 'dp-16', 'deep', 1, 'What kind of hurt or disappointment still makes you guard your heart a little?'),
  card('deeper', 'dp-17', 'deep', 1, 'If you could let go of one pressure you put on yourself this year, what would it be?'),
  card('deeper', 'dp-18', 'deep', 1, 'What does a genuinely meaningful life look like to you at its core?'),
  card('deeper', 'dp-19', 'deep', 1, 'What is something you wish people understood about your quiet or tired moods?'),
  card('deeper', 'dp-20', 'deep', 1, 'When have you felt proudest of yourself for choosing integrity over convenience?'),
  card('deeper', 'dp-21', 'deep', 1, 'What part of being vulnerable with {b} still feels a tiny bit scary—and worth doing anyway?'),
  card('deeper', 'dp-22', 'deep', 1, 'What personal dream feels big enough that saying it out loud makes your stomach flutter?'),
  card('deeper', 'dp-23', 'deep', 1, 'How do you usually signal that you need reassurance when words feel hard to find?'),
  card('deeper', 'dp-24', 'deep', 1, 'What old mistake have you finally learned to forgive yourself for—or are still learning to?'),
  card('deeper', 'dp-25', 'deep', 1, 'When you imagine looking back on this decade, what do you hope you gave your energy to?'),
  card('deeper', 'dp-26', 'deep', 1, 'What kind of loneliness or disconnection hits you hardest, and what brings you back?'),
  card('deeper', 'dp-27', 'deep', 1, 'What is one boundary that protects your peace more than almost anything else?'),
  card('deeper', 'dp-28', 'deep', 1, 'What part of your inner world would you love {b} to ask about more often?'),
  card('deeper', 'dp-29', 'deep', 1, 'When was the last time you cried or felt deeply moved, and what stirred it?'),
  card('deeper', 'dp-30', 'deep', 1, 'What do you hope never changes about your own heart, no matter how busy life gets?'),
  card('deeper', 'dp-31', 'deep', 1, 'What kind of courage do you most admire in other people—and where do you see it in {b}?'),
  card('deeper', 'dp-32', 'deep', 1, 'What unspoken expectation do you sometimes put on yourself when trying to care for people you love?'),
  card('deeper', 'dp-33', 'warm', 1, 'What has {b} helped heal or soften in you just by being steady?'),
  card('deeper', 'dp-34', 'warm', 1, 'When do you feel most accepted by {b}, flaws and rough edges included?'),
  card('deeper', 'dp-35', 'warm', 1, 'What gentleness do you want to offer yourself—and {b}—more often this month?'),
  card('deeper', 'dp-36', 'warm', 1, 'What is one truth about how much {b} matters to you that you never want to leave unsaid?'),
  card('deeper', 'dp-37', 'warm', 1, 'How does {b} make hard conversations feel safer than you ever expected?'),
  card('deeper', 'dp-38', 'warm', 1, 'What do you hope {b} feels whenever {b:they} leans on you at the end of a rough day?'),
  card('deeper', 'dp-39', 'warm', 1, 'What piece of trust between us feels precious enough to honour carefully?'),
  card('deeper', 'dp-40', 'warm', 1, 'What is one thing you want {b} to remember on any day {b:they} doubts {b:themself}?'),
  card('deeper', 'dp-41', 'warm', 1, 'Where do you feel most at peace right here and now with {b}?'),
  card('deeper', 'dp-42', 'warm', 1, 'What quiet thank-you sits in your chest after sharing honestly tonight?'),
];

// ============================================================================
// DESIRE (45 cards: 15 heat 2, 15 heat 3, 15 heat 4)
// ============================================================================

export const DESIRE_CARDS: CloserCard[] = [
  // Heat 2 — Flirty, attraction, feeling wanted (15)
  card('desire', 'ds-01', 'light', 2, 'What non-obvious physical detail about {b} do you find irresistibly attractive?'),
  card('desire', 'ds-02', 'light', 2, 'When did {b} recently make you think, "Wow, I really want {b:them}"?'),
  card('desire', 'ds-03', 'light', 2, 'What kind of kiss from {b} immediately wakes up your whole body?'),
  card('desire', 'ds-04', 'light', 2, 'What small gesture makes you feel unmistakably desired before anything even gets physical?'),
  card('desire', 'ds-05', 'light', 2, 'Where on your neck, shoulders, or back do you love slow kisses most?'),
  card('desire', 'ds-06', 'light', 2, 'What tone of voice or look from {b} tells you {b:they} wants you right now?'),
  card('desire', 'ds-07', 'light', 2, 'What kind of build-up or anticipation earlier in the day gets in your head in the best way?'),
  card('desire', 'ds-08', 'light', 2, 'What outfit, texture, or lack of clothes on {b} turns your head every time?'),
  card('desire', 'ds-09', 'light', 2, 'What compliment about your body from {b} always makes you melt?'),
  card('desire', 'ds-10', 'light', 2, 'What kind of slow, unhurried touch do you crave more of when you are winding down together?'),
  card('desire', 'ds-11', 'warm', 2, 'What makes kissing {b} feel different from any kiss you have known before?'),
  card('desire', 'ds-12', 'warm', 2, 'What is your favourite part of holding {b} close right after intimacy?'),
  card('desire', 'ds-13', 'warm', 2, 'How does {b} make you feel confident and completely comfortable in your own skin?'),
  card('desire', 'ds-14', 'warm', 2, 'What flirtatious text or voice note from {b} during the day still lingers in your mind?'),
  card('desire', 'ds-15', 'warm', 2, 'What makes you feel most wanted by {b} on an ordinary weeknight?'),

  // Heat 3 — Steamy, foreplay, turn-ons, sensual curiosity (15)
  card('desire', 'ds-16', 'deep', 3, 'What slow foreplay move from {b} makes you lose your train of thought fastest?', { tags: ['nudity'] }),
  card('desire', 'ds-17', 'deep', 3, 'What pace and pressure do you secretly love most when {b} explores your body with {b:their} hands?'),
  card('desire', 'ds-18', 'deep', 3, 'What sound or reaction from {b} in bed turns you on more than almost anything else?'),
  card('desire', 'ds-19', 'deep', 3, 'Is there a mild power dynamic—taking charge or letting go—you want to play with more?', { tags: ['dominance'] }),
  card('desire', 'ds-20', 'deep', 3, 'What kind of whispered encouragement or dirty talk makes you feel electric rather than self-conscious?', { tags: ['dirty-talk'] }),
  card('desire', 'ds-21', 'deep', 3, 'What overlooked spot on your body deserves way more attention next time you undress together?', { tags: ['nudity'] }),
  card('desire', 'ds-22', 'deep', 3, 'What setting outside the usual bedtime routine sparks your imagination for the two of us?', { tags: ['outside-bedroom'] }),
  card('desire', 'ds-23', 'deep', 3, 'What fantasy or playful scenario have you daydreamed about starring in with {b}?', { tags: ['roleplay'] }),
  card('desire', 'ds-24', 'deep', 3, 'What kind of teasing—stopping just short or slowing way down—drives you pleasantly wild?'),
  card('desire', 'ds-25', 'deep', 3, 'When you are apart, what memory of touching {b} do you replay most when you miss {b:them}?'),
  card('desire', 'ds-26', 'deep', 3, 'What kind of oral attention or teasing makes you shudder in the best way?', { tags: ['oral'] }),
  card('desire', 'ds-27', 'deep', 3, 'What sensory detail—music, candlelight, silk, or cool air on bare skin—heightens pleasure for you?', { tags: ['nudity'] }),
  card('desire', 'ds-28', 'warm', 3, 'What makes physical intimacy with {b} feel deeply connected rather than rushed?'),
  card('desire', 'ds-29', 'warm', 3, 'When do you feel boldest asking {b} for exactly the touch you want?'),
  card('desire', 'ds-30', 'warm', 3, 'What about {b:their} desire for you makes you feel most cherished?'),

  // Heat 4 — Explicit, frank consensual sexual intimacy (15)
  card('desire', 'ds-31', 'deep', 4, 'Describe in detail how you love {b} touching your {a:genitals} when you want a slow build to climax.', { tags: ['climax', 'nudity'] }),
  card('desire', 'ds-32', 'deep', 4, 'What specific oral rhythm or technique from {b} makes your knees go weak every time?', { tags: ['oral', 'nudity'] }),
  card('desire', 'ds-33', 'deep', 4, 'Which sex position lets you feel {b} deepest—physically and eye-to-eye—at the same time?', { tags: ['nudity'] }),
  card('desire', 'ds-34', 'deep', 4, 'What explicit phrase whispered in your ear during sex pushes you right over the edge?', { tags: ['dirty-talk', 'climax'] }),
  card('desire', 'ds-35', 'deep', 4, 'If we devoted a whole hour purely to your pleasure tonight, what is the exact script from start to finish?', { tags: ['climax', 'nudity'] }),
  card('desire', 'ds-36', 'deep', 4, 'What toy or extra sensation would you love {b} to bring into bed while watching your face?', { tags: ['toys', 'nudity'] }),
  card('desire', 'ds-37', 'deep', 4, 'How do you love being edged—held right near climax and brought back—before {b} finally lets you finish?', { tags: ['climax'] }),
  card('desire', 'ds-38', 'deep', 4, 'What kind of morning or late-night quickie with {b} hits the spot when you want pure urgent heat?', { tags: ['nudity'] }),
  card('desire', 'ds-39', 'deep', 4, 'What do you love watching or feeling when {b} is right on the brink of coming?', { tags: ['climax', 'nudity'] }),
  card('desire', 'ds-40', 'deep', 4, 'Is there an explicit act or angle you are curious to try slowly together with lots of check-ins?', { tags: ['nudity'] }),
  card('desire', 'ds-41', 'deep', 4, 'How do you feel about light anal touch or teasing mixed into foreplay or sex?', { tags: ['anal', 'nudity'] }),
  card('desire', 'ds-42', 'deep', 4, 'What kind of gentle restraint—having your wrists pinned above your head while {b} takes {b:their} time—excites you?', { tags: ['restraint', 'dominance'] }),
  card('desire', 'ds-43', 'warm', 4, 'What kind of skin-on-skin aftercare right after orgasm makes you feel safest and closest to {b}?', { tags: ['climax', 'nudity'] }),
  card('desire', 'ds-44', 'warm', 4, 'What makes making love with {b} feel both wildly hot and completely trusting?'),
  card('desire', 'ds-45', 'warm', 4, 'Tell {b} one explicit thing about {b:their} body that you still crave just as fiercely as the first time.', { tags: ['nudity'] }),
];

// ============================================================================
// TINY ACTS (46 cards) — small actions, timers, together + apart coverage
// ============================================================================

export const TINY_ACTS_CARDS: CloserCard[] = [
  // Together + universal (32 cards)
  card('tiny-acts', 'ta-01', 'light', 1, 'Hold hands and tell {b} three things you noticed about {b:them} today.', { where: 'together' }),
  card('tiny-acts', 'ta-02', 'deep', 1, "Look into each other's eyes without speaking for 2 minutes.", { secs: 120, where: 'together' }),
  card('tiny-acts', 'ta-03', 'light', 1, 'Share a slow, unhurried hug for 30 seconds and notice how your shoulders drop.', { secs: 30, where: 'together' }),
  card('tiny-acts', 'ta-04', 'light', 1, 'Take three slow, deep breaths in sync together before speaking.', { secs: 25 }),
  card('tiny-acts', 'ta-05', 'light', 1, 'Give {b} a warm 45-second hand and forearm massage.', { secs: 45, where: 'together' }),
  card('tiny-acts', 'ta-06', 'light', 1, 'Name three tiny details in this room or moment that you are grateful for right now.'),
  card('tiny-acts', 'ta-07', 'light', 1, 'Let {b} rest {b:their} head on your shoulder or chest for 45 seconds in quiet comfort.', { secs: 45, where: 'together' }),
  card('tiny-acts', 'ta-08', 'light', 1, 'Give {b} a playful high-five followed immediately by squeezing {b:their} hand and smiling.', { where: 'together' }),
  card('tiny-acts', 'ta-09', 'light', 1, 'Tell {b} one small thing {b:they} did this week that made you proud of {b:them}.'),
  card('tiny-acts', 'ta-10', 'light', 1, 'Trace the outline of a heart lightly on the back of {b:their} hand.', { where: 'together' }),
  card('tiny-acts', 'ta-11', 'light', 1, 'Trade phones down and sit shoulder-to-shoulder for 30 quiet seconds.', { secs: 30, where: 'together' }),
  card('tiny-acts', 'ta-12', 'light', 1, 'Share one genuine compliment about {b:their} laugh or voice right now.'),
  card('tiny-acts', 'ta-13', 'deep', 1, 'Rest your foreheads gently together and match your breathing for 45 seconds.', { secs: 45, where: 'together' }),
  card('tiny-acts', 'ta-14', 'deep', 1, 'Hold both of {b:their} hands and tell {b:them} one way {b:they} makes your life steadier.', { where: 'together' }),
  card('tiny-acts', 'ta-15', 'deep', 1, 'Sit quietly for 30 seconds, then share one honest feeling you brought into tonight.', { secs: 30 }),
  card('tiny-acts', 'ta-16', 'deep', 1, 'Give {b} a slow 60-second shoulder and neck rub while {b:they} simply receives.', { secs: 60, where: 'together' }),
  card('tiny-acts', 'ta-17', 'deep', 1, 'Ask {b}, "How can I make tomorrow ten percent gentler for you?" and really listen.'),
  card('tiny-acts', 'ta-18', 'deep', 1, 'Place one hand gently over {b:their} heart and take five quiet breaths together.', { secs: 30, where: 'together' }),
  card('tiny-acts', 'ta-19', 'deep', 1, 'Look at {b} for 20 seconds and name three words you see in {b:their} eyes tonight.', { secs: 20 }),
  card('tiny-acts', 'ta-20', 'deep', 1, 'Kiss each of {b:their} knuckles slowly without rushing.', { where: 'together' }),
  card('tiny-acts', 'ta-21', 'deep', 2, 'Give {b} one slow, intentional ten-second kiss—and pause an inch apart right after.', { secs: 15, where: 'together' }),
  card('tiny-acts', 'ta-22', 'deep', 2, 'Whisper one thing you love about {b:their} body right against {b:their} ear.', { where: 'together' }),
  card('tiny-acts', 'ta-23', 'warm', 1, 'Tell {b} two specific reasons you are glad you chose each other.'),
  card('tiny-acts', 'ta-24', 'warm', 1, 'Give {b} a gentle kiss on the forehead and say thank you for something small from today.', { where: 'together' }),
  card('tiny-acts', 'ta-25', 'warm', 1, 'Wrap your arms around {b} from behind for 30 quiet seconds.', { secs: 30, where: 'together' }),
  card('tiny-acts', 'ta-26', 'warm', 1, 'Look at {b} and finish this sentence out loud: "Right now, I appreciate how you…"'),
  card('tiny-acts', 'ta-27', 'warm', 1, 'Gently brush {b:their} hair back from {b:their} face and tell {b:them} what you adore about {b:them}.', { where: 'together' }),
  card('tiny-acts', 'ta-28', 'warm', 1, 'Spend 60 seconds sitting in comfortable silence, just enjoying being in the same space.', { secs: 60, where: 'together' }),
  card('tiny-acts', 'ta-29', 'warm', 1, 'Make one tiny, realistic promise for the next 24 hours that shows {b} you are thinking of {b:them}.'),
  card('tiny-acts', 'ta-30', 'warm', 1, 'Give {b} a warm palm-to-palm press and hold it for 20 seconds while keeping eye contact.', { secs: 20, where: 'together' }),
  card('tiny-acts', 'ta-31', 'warm', 1, 'Say one thing out loud that you usually only think affectionately to yourself about {b}.'),
  card('tiny-acts', 'ta-32', 'warm', 1, 'Close your eyes for 30 seconds while {b} gently strokes your hand or arm, then switch.', { secs: 60, where: 'together' }),

  // Apart-friendly physical replacements (14 cards)
  card('tiny-acts', 'ta-33', 'light', 1, 'Send {b} a short voice note right now sharing three things you noticed or thought about {b:them} today.', { where: 'apart' }),
  card('tiny-acts', 'ta-34', 'deep', 1, "Look into each other's eyes on camera without speaking for 2 minutes.", { secs: 120, where: 'apart' }),
  card('tiny-acts', 'ta-35', 'light', 1, 'Wrap your arms around yourself for 20 seconds as a stand-in hug from {b} while looking at each other.', { secs: 20, where: 'apart' }),
  card('tiny-acts', 'ta-36', 'light', 1, 'Send {b} one heartfelt text message right now that {b:they} can re-read tomorrow morning.', { where: 'apart' }),
  card('tiny-acts', 'ta-37', 'light', 1, 'Show {b} one small object near you right now that somehow reminds you of {b:them}.', { where: 'apart' }),
  card('tiny-acts', 'ta-38', 'deep', 1, 'Stay on the line together in peaceful silence for 60 seconds, just listening to each other breathe.', { secs: 60, where: 'apart' }),
  card('tiny-acts', 'ta-39', 'deep', 1, 'Describe in warm detail the exact hug or kiss you want to give {b} first when you reunite.', { where: 'apart' }),
  card('tiny-acts', 'ta-40', 'deep', 1, 'Place a hand over your own heart, hold {b:their} gaze on screen, and share one honest hope for tomorrow.', { where: 'apart' }),
  card('tiny-acts', 'ta-41', 'deep', 2, 'Blow {b} a slow kiss or whisper what you wish your hands were doing if you were side by side.', { where: 'apart' }),
  card('tiny-acts', 'ta-42', 'warm', 1, 'Tell {b} one detail about {b:their} face or voice right now that makes the distance feel smaller.', { where: 'apart' }),
  card('tiny-acts', 'ta-43', 'warm', 1, 'Watch {b} smile on screen for 20 silent seconds without breaking eye contact.', { secs: 20, where: 'apart' }),
  card('tiny-acts', 'ta-44', 'warm', 1, 'Share one little ritual you want to keep doing across the distance until your next visit.', { where: 'apart' }),
  card('tiny-acts', 'ta-45', 'warm', 1, 'Read one kind text or memory about {b} aloud over the call so {b:they} hears it in your voice.', { where: 'apart' }),
  card('tiny-acts', 'ta-46', 'warm', 1, 'End this moment by saying out loud one thing you are grateful to carry into sleep tonight.', { where: 'apart' }),
];

// ============================================================================
// FUTURE (42 cards) — plans, adventures, growing old together
// ============================================================================

export const FUTURE_CARDS: CloserCard[] = [
  card('future', 'fu-01', 'light', 1, 'What is one place neither of us has been yet that you want to explore together?'),
  card('future', 'fu-02', 'light', 1, 'What new weekend tradition would you love to start with {b} this year?'),
  card('future', 'fu-03', 'light', 1, 'If we took a slow two-week road or train trip with no rush, what kind of stops are we making?'),
  card('future', 'fu-04', 'light', 1, 'What hobby, sport, or class would be fun to be total beginners at together?'),
  card('future', 'fu-05', 'light', 1, 'What kind of celebration or milestone trip do you want to plan for us one day?'),
  card('future', 'fu-06', 'light', 1, 'Picture our living space five years from now: what tiny detail makes it feel unmistakably like us?'),
  card('future', 'fu-07', 'light', 1, 'What concert, festival, or live show do you want to see side by side?'),
  card('future', 'fu-08', 'light', 1, 'If we hosted a dream dinner for our favourite people, what is the vibe and what is cooking?'),
  card('future', 'fu-09', 'light', 1, 'What spontaneous micro-adventure can we actually pull off sometime in the next month?'),
  card('future', 'fu-10', 'light', 1, 'When we are eighty, what playful quirk do you bet {b} will still have?'),
  card('future', 'fu-11', 'light', 1, 'What seasonal ritual—first snow, summer picnic, autumn bake—do you want to keep forever?'),
  card('future', 'fu-12', 'light', 1, 'What book, film series, or project would you love for us to dive into together soon?'),
  card('future', 'fu-13', 'deep', 1, 'What kind of rhythm between work, rest, and play do you want our life together to protect?'),
  card('future', 'fu-14', 'deep', 1, 'When big changes come along in the next few years, how do you want us to make decisions as partners?'),
  card('future', 'fu-15', 'deep', 1, 'What kind of home—in feeling, not just walls—do you want to keep building with {b}?'),
  card('future', 'fu-16', 'deep', 1, 'What personal goal of yours do you hope {b} gets to cheer you on through?'),
  card('future', 'fu-17', 'deep', 1, 'What personal dream of {b:theirs} are you most excited to watch {b:them} chase?'),
  card('future', 'fu-18', 'deep', 1, 'How do you hope we keep curiosity and romance alive when routine tries to take over?'),
  card('future', 'fu-19', 'deep', 1, 'What is one fear about the future that feels smaller when you picture facing it beside {b}?'),
  card('future', 'fu-20', 'deep', 1, 'What kind of community or friendships do you want around the two of us as we grow?'),
  card('future', 'fu-21', 'deep', 1, 'If one year from tonight we sit down and toast to something we achieved, what would make you proudest?'),
  card('future', 'fu-22', 'deep', 1, 'What promise to future-us feels important to make while things are calm and clear?'),
  card('future', 'fu-23', 'deep', 1, 'How do you want us to handle seasons when one of us is stretched thin or stressed?'),
  card('future', 'fu-24', 'deep', 1, 'What kind of generosity or warmth do you want our partnership to put out into the world?'),
  card('future', 'fu-25', 'deep', 1, 'What old pattern do you want to leave behind as we step into our next chapter?'),
  card('future', 'fu-26', 'deep', 1, 'What does growing old together look like on an ordinary Tuesday morning in your mind?'),
  card('future', 'fu-27', 'deep', 1, 'If you could freeze one piece of who we are today and carry it into our seventies, what would it be?'),
  card('future', 'fu-28', 'deep', 1, 'What big conversation about the next chapter have you been looking forward to having together?'),
  card('future', 'fu-29', 'warm', 1, 'What are you most excited to experience for the first time together with {b}?'),
  card('future', 'fu-30', 'warm', 1, 'What makes you feel hopeful when you picture the next ten years with {b}?'),
  card('future', 'fu-31', 'warm', 1, 'How do you want {b} to feel on {b:their} birthdays for all the years ahead?'),
  card('future', 'fu-32', 'warm', 1, 'What simple evening ritual do you hope we are still doing twenty years from now?'),
  card('future', 'fu-33', 'warm', 1, 'What kind of steady love do you want to keep showing {b} as life evolves?'),
  card('future', 'fu-34', 'warm', 1, 'When you picture us grey-haired and holding hands on a porch or bench, what are we talking about?'),
  card('future', 'fu-35', 'warm', 1, 'What is one adventure from your bucket list that gets twice as good purely because {b} is coming too?'),
  card('future', 'fu-36', 'warm', 1, 'What hope do you hold for {b:their} own happiness in the years ahead?'),
  card('future', 'fu-37', 'warm', 1, 'What will make next month feel a little sweeter for the two of us?'),
  card('future', 'fu-38', 'warm', 1, 'What part of our future feels bright even without having every detail mapped out?'),
  card('future', 'fu-39', 'warm', 1, 'If future-us could send a postcard back to tonight, what one sentence would it say?'),
  card('future', 'fu-40', 'warm', 1, 'What is one small trip, walk, or date you want to put on the calendar this week?'),
  card('future', 'fu-41', 'warm', 1, 'What kind of laughter do you hope fills our home years from now?'),
  card('future', 'fu-42', 'warm', 1, 'Why does the idea of growing older with {b} feel comforting instead of scary?'),
];

export const CARDS: CloserCard[] = [
  ...SPARK_CARDS,
  ...US_CARDS,
  ...DEEPER_CARDS,
  ...DESIRE_CARDS,
  ...TINY_ACTS_CARDS,
  ...FUTURE_CARDS,
];

export const CARDS_BY_DECK: Record<DeckId, readonly CloserCard[]> = {
  spark: SPARK_CARDS,
  us: US_CARDS,
  deeper: DEEPER_CARDS,
  desire: DESIRE_CARDS,
  'tiny-acts': TINY_ACTS_CARDS,
  future: FUTURE_CARDS,
};

export const CARD_BY_ID = new Map<string, CloserCard>(CARDS.map((c) => [c.id, c]));
