import type { Card } from '../../couple/content';

export type ReelKey = 'setting' | 'characters' | 'mood' | 'twist';

export interface ReelCard extends Card {
  reel: ReelKey;
}

/**
 * SETTINGS (30 options):
 * All tagged 'roleplay'. Many work both together and apart (where omitted),
 * plus dedicated 'apart' long-distance settings and 'outside-bedroom' settings.
 * At least 10 heat-1 universal/apart options with no extra limits or props so filters never starve.
 */
export const SETTINGS: readonly ReelCard[] = [
  { id: 'sm-set-01', reel: 'setting', heat: 1, tags: ['roleplay'], text: 'A velvet booth at a quiet hotel bar just before last call' },
  { id: 'sm-set-02', reel: 'setting', heat: 1, tags: ['roleplay'], text: 'An art gallery after hours, with only the security lights glowing' },
  { id: 'sm-set-03', reel: 'setting', heat: 1, tags: ['roleplay'], text: 'A rainy cedar cabin with a crackling fireplace and no cell signal' },
  { id: 'sm-set-04', reel: 'setting', heat: 1, tags: ['roleplay'], text: 'A candlelit masquerade ball in a marble conservatory' },
  { id: 'sm-set-05', reel: 'setting', heat: 1, tags: ['roleplay'], text: 'A private overnight sleeper car on a coastal express train' },
  { id: 'sm-set-06', reel: 'setting', heat: 1, tags: ['roleplay'], text: 'A dimly lit jazz lounge with rain streaking the front window' },
  { id: 'sm-set-07', reel: 'setting', heat: 1, tags: ['roleplay'], text: 'A quiet corner table in an old-world bookshop after closing' },
  { id: 'sm-set-08', reel: 'setting', heat: 1, tags: ['roleplay'], text: 'A rooftop terrace overlooking city lights at midnight' },
  { id: 'sm-set-09', reel: 'setting', heat: 1, tags: ['roleplay'], text: 'A secluded botanical conservatory during a summer thunderstorm' },
  { id: 'sm-set-10', reel: 'setting', heat: 1, tags: ['roleplay'], text: 'A vintage movie palace balcony during a midnight classic screening' },
  { id: 'sm-set-11', reel: 'setting', heat: 1, tags: ['roleplay'], where: 'apart', text: 'Two luxury hotel suites in different cities connected by a late-night video call' },
  { id: 'sm-set-12', reel: 'setting', heat: 1, tags: ['roleplay'], where: 'apart', text: 'A secret late-night radio broadcast where only the two of you are on the line' },
  { id: 'sm-set-13', reel: 'setting', heat: 1, tags: ['roleplay'], where: 'apart', text: 'A private virtual gallery tour across time zones after closing time' },
  { id: 'sm-set-14', reel: 'setting', heat: 2, tags: ['roleplay'], text: 'A luxury penthouse suite overlooking the harbour at dusk' },
  { id: 'sm-set-15', reel: 'setting', heat: 2, tags: ['roleplay'], text: 'A backstage dressing room after an unforgettable opening night' },
  { id: 'sm-set-16', reel: 'setting', heat: 2, tags: ['roleplay'], text: 'A sunlit artist loft filled with half-finished canvases and paint-splattered linen' },
  { id: 'sm-set-17', reel: 'setting', heat: 2, tags: ['roleplay'], text: 'A snowy mountain chalet while a blizzard swirls outside' },
  { id: 'sm-set-18', reel: 'setting', heat: 2, tags: ['roleplay'], text: 'A closed bakery kitchen long after midnight, warm with vanilla and flour' },
  { id: 'sm-set-19', reel: 'setting', heat: 2, tags: ['roleplay'], where: 'apart', text: 'A secret encrypted video channel between two agents on separate continents' },
  { id: 'sm-set-20', reel: 'setting', heat: 2, tags: ['roleplay', 'outside-bedroom'], where: 'together', text: 'A candlelit living-room blanket fort built for two' },
  { id: 'sm-set-21', reel: 'setting', heat: 2, tags: ['roleplay'], props: ['candle'], text: 'A warm candlelit study with heavy velvet curtains drawn shut' },
  { id: 'sm-set-22', reel: 'setting', heat: 2, tags: ['roleplay'], props: ['music'], text: 'A private dance studio with a slow vinyl record spinning in the corner' },
  { id: 'sm-set-23', reel: 'setting', heat: 3, tags: ['roleplay'], text: 'A private VIP lounge behind a velvet curtain in a midnight club' },
  { id: 'sm-set-24', reel: 'setting', heat: 3, tags: ['roleplay'], text: 'A boutique photography studio after the rest of the crew has gone home' },
  { id: 'sm-set-25', reel: 'setting', heat: 3, tags: ['roleplay', 'outside-bedroom'], where: 'together', text: 'A steamy bathroom spa with frosted glass and warm towels waiting' },
  { id: 'sm-set-26', reel: 'setting', heat: 3, tags: ['roleplay'], where: 'apart', text: 'A late-night long-distance call from bed with only bedside lamps lit' },
  { id: 'sm-set-27', reel: 'setting', heat: 3, tags: ['roleplay'], props: ['mirror'], text: 'A gilded dressing suite lined with tall vintage mirrors' },
  { id: 'sm-set-28', reel: 'setting', heat: 4, tags: ['roleplay', 'nudity'], text: 'A secluded oceanfront bungalow where clothes feel completely optional' },
  { id: 'sm-set-29', reel: 'setting', heat: 4, tags: ['roleplay'], where: 'apart', text: 'An unfiltered late-night video rendezvous behind locked bedroom doors' },
  { id: 'sm-set-30', reel: 'setting', heat: 4, tags: ['roleplay', 'nudity'], text: 'A private honeymoon villa with silk sheets and nowhere else to be' },
];

/**
 * CHARACTERS (30 options):
 * All consenting adult peer/mutual dynamics. Never age-play, family, or non-consent roles.
 */
export const CHARACTERS: readonly ReelCard[] = [
  { id: 'sm-chr-01', reel: 'characters', heat: 1, tags: ['roleplay'], text: 'Two strangers meeting by chance who cannot stop glancing across the room' },
  { id: 'sm-chr-02', reel: 'characters', heat: 1, tags: ['roleplay'], text: '{a} is the charming new neighbour; {b} came over to borrow something small' },
  { id: 'sm-chr-03', reel: 'characters', heat: 1, tags: ['roleplay'], text: 'Rival pastry chefs stuck sharing one kitchen counter after hours' },
  { id: 'sm-chr-04', reel: 'characters', heat: 1, tags: ['roleplay'], text: '{a} is the undercover spy; {b} is the sharp target who already suspects' },
  { id: 'sm-chr-05', reel: 'characters', heat: 1, tags: ['roleplay'], text: '{a} is the portrait photographer; {b} is the captivating muse' },
  { id: 'sm-chr-06', reel: 'characters', heat: 1, tags: ['roleplay'], text: 'Two old flames reuniting unexpectedly after five years apart' },
  { id: 'sm-chr-07', reel: 'characters', heat: 1, tags: ['roleplay'], text: '{a} is the mysterious art collector; {b} is the gallery curator' },
  { id: 'sm-chr-08', reel: 'characters', heat: 1, tags: ['roleplay'], text: 'Two solo travellers seated across from each other who decide to skip their stop' },
  { id: 'sm-chr-09', reel: 'characters', heat: 1, tags: ['roleplay'], text: '{a} is the midnight jazz singer; {b} is the admirer in the front row' },
  { id: 'sm-chr-10', reel: 'characters', heat: 1, tags: ['roleplay'], text: 'Two rival novelists trapped together while waiting out a storm' },
  { id: 'sm-chr-11', reel: 'characters', heat: 1, tags: ['roleplay'], where: 'apart', text: 'Two pen-pals hearing each other’s voice live on video for the very first time' },
  { id: 'sm-chr-12', reel: 'characters', heat: 1, tags: ['roleplay'], where: 'apart', text: 'Two astronauts on neighbouring stations sharing a private late-night transmission' },
  { id: 'sm-chr-13', reel: 'characters', heat: 1, tags: ['roleplay'], where: 'apart', text: '{a} is the late-night radio host; {b} is the regular caller with a velvet voice' },
  { id: 'sm-chr-14', reel: 'characters', heat: 2, tags: ['roleplay'], text: '{a} is the tailor taking careful measurements; {b} is the impatient VIP client' },
  { id: 'sm-chr-15', reel: 'characters', heat: 2, tags: ['roleplay'], text: 'Two tango partners rehearsing a duet that keeps getting closer' },
  { id: 'sm-chr-16', reel: 'characters', heat: 2, tags: ['roleplay'], text: '{a} is the suave jewel thief; {b} is the clever detective pretending not to notice' },
  { id: 'sm-chr-17', reel: 'characters', heat: 2, tags: ['roleplay'], text: 'Two best friends finally admitting the crush they both kept quiet for months' },
  { id: 'sm-chr-18', reel: 'characters', heat: 2, tags: ['roleplay'], text: '{a} is the concierge with every key; {b} is the guest checking in under an alias' },
  { id: 'sm-chr-19', reel: 'characters', heat: 2, tags: ['roleplay'], text: 'Two co-stars rehearsing a romantic scene off-book in a quiet trailer' },
  { id: 'sm-chr-20', reel: 'characters', heat: 2, tags: ['roleplay'], where: 'apart', text: 'Two secret admirers matching on an exclusive blind-date video app' },
  { id: 'sm-chr-21', reel: 'characters', heat: 2, tags: ['roleplay'], text: '{a} is the sommelier of tea and spice; {b} is the tough food critic' },
  { id: 'sm-chr-22', reel: 'characters', heat: 2, tags: ['roleplay'], text: 'Two masquerade guests who refuse to take off their masks until midnight' },
  { id: 'sm-chr-23', reel: 'characters', heat: 3, tags: ['roleplay'], text: '{a} is the private spa masseuse; {b} is the stressed guest who booked the late slot' },
  { id: 'sm-chr-24', reel: 'characters', heat: 3, tags: ['roleplay'], text: 'Two rival spies forced to share one suite while keeping their cover' },
  { id: 'sm-chr-25', reel: 'characters', heat: 3, tags: ['roleplay', 'dominance'], text: '{a} is the poised VIP patron; {b} is the charmed host eager to please' },
  { id: 'sm-chr-26', reel: 'characters', heat: 3, tags: ['roleplay'], where: 'apart', text: '{a} is the personal stylist guiding the look; {b} is modelling every outfit change on camera' },
  { id: 'sm-chr-27', reel: 'characters', heat: 3, tags: ['roleplay', 'photos'], where: 'apart', text: 'Two lovers filming a private, playful audition tape for each other' },
  { id: 'sm-chr-28', reel: 'characters', heat: 4, tags: ['roleplay'], text: 'Two long-distance lovers finally reuniting behind a locked hotel door' },
  { id: 'sm-chr-29', reel: 'characters', heat: 4, tags: ['roleplay', 'dominance'], text: '{a} sets every rule for tonight; {b} surrendered the reins for the whole scene' },
  { id: 'sm-chr-30', reel: 'characters', heat: 4, tags: ['roleplay'], where: 'apart', text: 'Two partners playing strangers who meet in an adults-only private video room' },
];

/**
 * MOODS (28 options):
 * Includes slow seduction, playful competition, forbidden glance, power play [dominance], tender reunion, etc.
 */
export const MOODS: readonly ReelCard[] = [
  { id: 'sm-mod-01', reel: 'mood', heat: 1, tags: ['roleplay'], text: 'Slow seduction — unhurried, magnetic, lingering on every word' },
  { id: 'sm-mod-02', reel: 'mood', heat: 1, tags: ['roleplay'], text: 'Playful competition — witty banter where both of you want to win' },
  { id: 'sm-mod-03', reel: 'mood', heat: 1, tags: ['roleplay'], text: 'Forbidden glance — quiet tension as if someone might walk past at any second' },
  { id: 'sm-mod-04', reel: 'mood', heat: 1, tags: ['roleplay'], text: 'Tender reunion — breathless relief, soft smiles, and missed touches' },
  { id: 'sm-mod-05', reel: 'mood', heat: 1, tags: ['roleplay'], text: 'Cozy curiosity — leaning closer to discover each other’s secrets' },
  { id: 'sm-mod-06', reel: 'mood', heat: 1, tags: ['roleplay'], text: 'Classic film-noir charm — sharp wit, warm eyes, and velvet voices' },
  { id: 'sm-mod-07', reel: 'mood', heat: 1, tags: ['roleplay'], text: 'Golden-hour warmth — effortless laughter turning into quiet longing' },
  { id: 'sm-mod-08', reel: 'mood', heat: 1, tags: ['roleplay'], text: 'Shy electricity — pretending to stay composed while hearts race' },
  { id: 'sm-mod-09', reel: 'mood', heat: 1, tags: ['roleplay'], where: 'apart', text: 'Late-night confession — soft voices through headphones in the dark' },
  { id: 'sm-mod-10', reel: 'mood', heat: 1, tags: ['roleplay'], text: 'Sweet devotion — cherishing every small reaction from each other' },
  { id: 'sm-mod-11', reel: 'mood', heat: 2, tags: ['roleplay', 'dominance'], text: 'Power play — {a} calmly takes the lead while {b} tests the edges' },
  { id: 'sm-mod-12', reel: 'mood', heat: 2, tags: ['roleplay'], text: 'Teasing brinkmanship — getting millimetres away and pausing just to smile' },
  { id: 'sm-mod-13', reel: 'mood', heat: 2, tags: ['roleplay'], text: 'Flirtatious interrogation — every answer earns a closer step' },
  { id: 'sm-mod-14', reel: 'mood', heat: 2, tags: ['roleplay'], text: 'Confident swagger — bold compliments and shameless eye contact' },
  { id: 'sm-mod-15', reel: 'mood', heat: 2, tags: ['roleplay'], text: 'Mischievous dare — seeing who breaks character into a grin first' },
  { id: 'sm-mod-16', reel: 'mood', heat: 2, tags: ['roleplay'], where: 'apart', text: 'Long-distance ache — painting every detail with words across the screen' },
  { id: 'sm-mod-17', reel: 'mood', heat: 2, tags: ['roleplay'], text: 'Velvet suspense — lowering your voices so every breath sounds louder' },
  { id: 'sm-mod-18', reel: 'mood', heat: 2, tags: ['roleplay', 'dominance'], text: 'Velvet command — polite requests that leave no doubt who is steering' },
  { id: 'sm-mod-19', reel: 'mood', heat: 3, tags: ['roleplay'], text: 'Breathless urgency — finally dropping the polite distance' },
  { id: 'sm-mod-20', reel: 'mood', heat: 3, tags: ['roleplay'], text: 'Slow-burn worship — savouring every inch and reaction without rushing' },
  { id: 'sm-mod-21', reel: 'mood', heat: 3, tags: ['roleplay', 'dominance'], text: 'High-voltage power play — firm guidance, eager surrender, total trust' },
  { id: 'sm-mod-22', reel: 'mood', heat: 3, tags: ['roleplay', 'dirty-talk'], text: 'Hushed confession — whispering exactly what you want to do next' },
  { id: 'sm-mod-23', reel: 'mood', heat: 3, tags: ['roleplay'], where: 'apart', text: 'Heated showcase — slow reveals and breathless praise over video' },
  { id: 'sm-mod-24', reel: 'mood', heat: 3, tags: ['roleplay'], text: 'Intoxicating focus — locking eyes while hands wander deliberately' },
  { id: 'sm-mod-25', reel: 'mood', heat: 4, tags: ['roleplay'], text: 'Uninhibited passion — trading banter for pure, frank desire' },
  { id: 'sm-mod-26', reel: 'mood', heat: 4, tags: ['roleplay', 'dirty-talk'], text: 'Filthy-sweet devotion — explicit praise mixed with deep affection' },
  { id: 'sm-mod-27', reel: 'mood', heat: 4, tags: ['roleplay', 'dominance'], text: 'Consensual command — {a} directs every touch and pace until {b} begs nicely' },
  { id: 'sm-mod-28', reel: 'mood', heat: 4, tags: ['roleplay'], where: 'apart', text: 'Mutual meltdown — synchronized touch and unfiltered honesty on camera' },
];

/**
 * TWISTS (28 options):
 * Shared scene rules / complications visible to both partners on the Twist reel.
 */
export const TWISTS: readonly ReelCard[] = [
  { id: 'sm-tws-01', reel: 'twist', heat: 1, tags: ['roleplay'], text: 'Only speak in whispers for the first three minutes' },
  { id: 'sm-tws-02', reel: 'twist', heat: 1, tags: ['roleplay'], text: 'Pretend at first that this meeting is strictly business' },
  { id: 'sm-tws-03', reel: 'twist', heat: 1, tags: ['roleplay'], text: 'Every compliment must be disguised as a playful critique' },
  { id: 'sm-tws-04', reel: 'twist', heat: 1, tags: ['roleplay'], text: 'Keep unbroken eye contact whenever you ask a question' },
  { id: 'sm-tws-05', reel: 'twist', heat: 1, tags: ['roleplay'], text: 'Neither of you may use your real names — pick aliases right now' },
  { id: 'sm-tws-06', reel: 'twist', heat: 1, tags: ['roleplay'], text: 'Ask for everything in the form of a polite favour' },
  { id: 'sm-tws-07', reel: 'twist', heat: 1, tags: ['roleplay'], text: 'One of you has to leave in "ten minutes" — make every second count' },
  { id: 'sm-tws-08', reel: 'twist', heat: 1, tags: ['roleplay'], where: 'together', text: 'No hand-to-hand touching until the first escalation prompt or 5 minutes pass' },
  { id: 'sm-tws-09', reel: 'twist', heat: 1, tags: ['roleplay'], where: 'apart', text: 'Keep the camera framed closely — shoulders and eyes only for the opening' },
  { id: 'sm-tws-10', reel: 'twist', heat: 1, tags: ['roleplay'], text: 'Whenever you laugh, you must share one honest confession in character' },
  { id: 'sm-tws-11', reel: 'twist', heat: 1, tags: ['roleplay'], text: 'Treat a small everyday object nearby like a priceless secret clue' },
  { id: 'sm-tws-12', reel: 'twist', heat: 1, tags: ['roleplay'], text: 'Speak 20% slower than usual, leaving long pauses between sentences' },
  { id: 'sm-tws-13', reel: 'twist', heat: 2, tags: ['roleplay'], where: 'together', text: 'Every time someone breaks character, they owe a slow kiss on the neck or wrist' },
  { id: 'sm-tws-14', reel: 'twist', heat: 2, tags: ['roleplay'], text: 'You are both guarding a secret — drop subtle hints without saying it outright' },
  { id: 'sm-tws-15', reel: 'twist', heat: 2, tags: ['roleplay'], where: 'together', text: 'Only touch above the shoulders for the first half of the scene' },
  { id: 'sm-tws-16', reel: 'twist', heat: 2, tags: ['roleplay'], text: 'Address each other by an absurdly dramatic title or pet name' },
  { id: 'sm-tws-17', reel: 'twist', heat: 2, tags: ['roleplay'], where: 'apart', text: 'Take turns muting for 15 seconds while communicating purely with expressions' },
  { id: 'sm-tws-18', reel: 'twist', heat: 2, tags: ['roleplay'], props: ['blindfold'], where: 'together', text: 'One partner wears a blindfold for the first act of the scene' },
  { id: 'sm-tws-19', reel: 'twist', heat: 2, tags: ['roleplay'], props: ['music'], text: 'Let the tempo of a background song dictate how fast or slow you move' },
  { id: 'sm-tws-20', reel: 'twist', heat: 3, tags: ['roleplay'], where: 'together', text: 'Every item of clothing removed requires a one-sentence alibi in character' },
  { id: 'sm-tws-21', reel: 'twist', heat: 3, tags: ['roleplay', 'dominance'], text: 'One partner must ask permission ("May I…?") before each new escalation' },
  { id: 'sm-tws-22', reel: 'twist', heat: 3, tags: ['roleplay'], where: 'apart', text: 'Narrate what your hands would be doing right now if you were in the same room' },
  { id: 'sm-tws-23', reel: 'twist', heat: 3, tags: ['roleplay'], props: ['ice'], where: 'together', text: 'Keep a glass of ice water nearby — one chilly touch raises the stakes' },
  { id: 'sm-tws-24', reel: 'twist', heat: 3, tags: ['roleplay', 'dirty-talk'], text: 'Start completely PG, then shift into boldly direct requests halfway through' },
  { id: 'sm-tws-25', reel: 'twist', heat: 4, tags: ['roleplay'], where: 'together', text: 'Stay in character right up until the climax or finale — no breaking the spell' },
  { id: 'sm-tws-26', reel: 'twist', heat: 4, tags: ['roleplay', 'dominance'], text: '{a} gives three explicit commands during the scene that {b} follows enthusiastically' },
  { id: 'sm-tws-27', reel: 'twist', heat: 4, tags: ['roleplay', 'dirty-talk'], where: 'apart', text: 'Describe every sensation out loud in real time without holding back' },
  { id: 'sm-tws-28', reel: 'twist', heat: 4, tags: ['roleplay', 'nudity'], text: 'Lose the disguises completely by the midpoint and stay skin-to-skin in character' },
];

/**
 * SECRET MOTIVES (44 options):
 * Given privately to each partner in privateView (and via passTo curtain in pass & play).
 * Revealed at the end for "Did they achieve it?".
 * Includes plenty at heat 1, both together and apart, so 2 distinct motives are always available.
 */
export const MOTIVES: readonly Card[] = [
  { id: 'sm-mot-01', heat: 1, tags: ['roleplay'], text: 'Get {b} to say your character’s name at least three times' },
  { id: 'sm-mot-02', heat: 1, tags: ['roleplay'], text: 'Pretend you are trying very hard not to be attracted to {b}' },
  { id: 'sm-mot-03', heat: 1, tags: ['roleplay'], text: 'Make {b} laugh out loud while staying deadpan yourself' },
  { id: 'sm-mot-04', heat: 1, tags: ['roleplay'], text: 'Convince {b} to tell you an invented "deep dark secret" in character' },
  { id: 'sm-mot-05', heat: 1, tags: ['roleplay'], text: 'Mirror {b}’s posture or gestures subtly until {b} catches on' },
  { id: 'sm-mot-06', heat: 1, tags: ['roleplay'], text: 'Work the phrase "Wait, say that again" naturally into the scene twice' },
  { id: 'sm-mot-07', heat: 1, tags: ['roleplay'], text: 'Get {b} to offer you a drink, a seat, or a favour first' },
  { id: 'sm-mot-08', heat: 1, tags: ['roleplay'], text: 'Compliment {b}’s eyes or voice three different ways without repeating adjectives' },
  { id: 'sm-mot-09', heat: 1, tags: ['roleplay'], text: 'Act as though you secretly suspect {b} knows more than {b} let on' },
  { id: 'sm-mot-10', heat: 1, tags: ['roleplay'], text: 'Get {b} to lean in closer purely by dropping your voice to a murmur' },
  { id: 'sm-mot-11', heat: 1, tags: ['roleplay'], text: 'Steer the conversation so {b} asks what you are really doing here tonight' },
  { id: 'sm-mot-12', heat: 1, tags: ['roleplay'], where: 'apart', text: 'Get {b} to move closer to the camera lens at least three times' },
  { id: 'sm-mot-13', heat: 1, tags: ['roleplay'], where: 'apart', text: 'Convince {b} to show you something in {b:their} room as part of the story' },
  { id: 'sm-mot-14', heat: 1, tags: ['roleplay'], where: 'together', text: 'Find an excuse to brush {b}’s fingers three times before anyone leans in' },
  { id: 'sm-mot-15', heat: 1, tags: ['roleplay'], text: 'Drop a dramatic hint about a fictional past mission you and {b} supposedly shared' },
  { id: 'sm-mot-16', heat: 1, tags: ['roleplay'], text: 'Hold a silent 5-second gaze until {b} breaks the silence first' },
  { id: 'sm-mot-17', heat: 2, tags: ['roleplay'], where: 'together', text: 'Get {b} to kiss your wrist, hand, or neck before kissing your lips' },
  { id: 'sm-mot-18', heat: 2, tags: ['roleplay'], where: 'together', text: 'Tease {b} to the brink of a kiss twice and pause for one more line first' },
  { id: 'sm-mot-19', heat: 2, tags: ['roleplay'], text: 'Get {b} to ask you to stay longer than originally planned' },
  { id: 'sm-mot-20', heat: 2, tags: ['roleplay'], text: 'Make {b} blush using only PG words delivered like a secret promise' },
  { id: 'sm-mot-21', heat: 2, tags: ['roleplay'], where: 'together', text: 'Get {b}’s hands onto your waist or shoulders without asking directly' },
  { id: 'sm-mot-22', heat: 2, tags: ['roleplay'], text: 'Turn one of {b}’s questions back around to make {b} confess first' },
  { id: 'sm-mot-23', heat: 2, tags: ['roleplay'], where: 'apart', text: 'Get {b} to bite {b:their} lip or hide a smile on camera' },
  { id: 'sm-mot-24', heat: 2, tags: ['roleplay'], where: 'apart', text: 'Persuade {b} to adjust or loosen one piece of clothing on screen' },
  { id: 'sm-mot-25', heat: 2, tags: ['roleplay'], text: 'Invent a secret code word and get {b} to repeat it back to you' },
  { id: 'sm-mot-26', heat: 2, tags: ['roleplay'], where: 'together', text: 'Keep one hand lightly on {b}’s knee or back for a full minute without breaking dialogue' },
  { id: 'sm-mot-27', heat: 2, tags: ['roleplay', 'dominance'], text: 'Subtly take charge of the pacing so {b} follows every cue you set' },
  { id: 'sm-mot-28', heat: 2, tags: ['roleplay'], text: 'Get {b} to admit out loud that {b:they} came here just to see you' },
  { id: 'sm-mot-29', heat: 3, tags: ['roleplay'], where: 'together', text: 'Convince {b} to unbutton or slip off one garment for you in character' },
  { id: 'sm-mot-30', heat: 3, tags: ['roleplay'], where: 'together', text: 'Draw an audible gasp or shiver from {b} with touch on the neck or ribs' },
  { id: 'sm-mot-31', heat: 3, tags: ['roleplay'], text: 'Make {b} ask "What are you going to do about it?"' },
  { id: 'sm-mot-32', heat: 3, tags: ['roleplay', 'dirty-talk'], text: 'Whisper something wicked enough that {b} loses {b:their} train of thought' },
  { id: 'sm-mot-33', heat: 3, tags: ['roleplay'], where: 'together', text: 'Get {b} onto your lap or pinned gently against the cushions before the midpoint' },
  { id: 'sm-mot-34', heat: 3, tags: ['roleplay'], where: 'apart', text: 'Talk {b} into tracing a slow circle over {b:their} own collarbone while watching you' },
  { id: 'sm-mot-35', heat: 3, tags: ['roleplay'], where: 'apart', text: 'Get {b} to tell you one specific thing {b} wants the moment you reunite' },
  { id: 'sm-mot-36', heat: 3, tags: ['roleplay', 'dominance'], text: 'Get {b} to ask you nicely for your next instruction' },
  { id: 'sm-mot-37', heat: 3, tags: ['roleplay'], where: 'together', text: 'Steal a kiss somewhere unexpected (hip, shoulder blade, inner wrist)' },
  { id: 'sm-mot-38', heat: 4, tags: ['roleplay'], text: 'Get {b} to tell you plainly and explicitly what {b} wants right now' },
  { id: 'sm-mot-39', heat: 4, tags: ['roleplay', 'dirty-talk'], text: 'Make {b} moan or lose {b:their} composure while you stay completely cool' },
  { id: 'sm-mot-40', heat: 4, tags: ['roleplay', 'nudity'], where: 'together', text: 'Have {b} completely undressed before you take off your own last layer' },
  { id: 'sm-mot-41', heat: 4, tags: ['roleplay'], where: 'apart', text: 'Keep {b} focused on your voice and eyes while touching {b:themself} for you' },
  { id: 'sm-mot-42', heat: 4, tags: ['roleplay', 'dominance'], text: 'Hold {b} right on the edge of what {b} wants until you hear "Please"' },
  { id: 'sm-mot-43', heat: 4, tags: ['roleplay', 'climax'], where: 'together', text: 'Bring {b} to the brink (or over it) before you break character' },
  { id: 'sm-mot-44', heat: 4, tags: ['roleplay'], text: 'Get {b} to beg for one more minute without stopping' },
];

/**
 * ESCALATION PROMPTS (32 options — 8 per heat level 1..4):
 * Optional prompts surfaced at heat-level timer checkpoints (or pulled manually).
 */
export const ESCALATIONS: readonly Card[] = [
  // Heat 1 (8)
  { id: 'sm-esc-01', heat: 1, tags: ['roleplay'], where: 'together', text: 'Step closer — close half the physical distance between your characters right now.' },
  { id: 'sm-esc-02', heat: 1, tags: ['roleplay'], text: 'Share one spontaneous compliment in character that also happens to be true in real life.' },
  { id: 'sm-esc-03', heat: 1, tags: ['roleplay'], where: 'together', text: 'Let your hands meet for 15 quiet seconds without breaking eye contact.' },
  { id: 'sm-esc-04', heat: 1, tags: ['roleplay'], where: 'apart', text: 'Dim one light in each room and lean closer to the microphone for the next two minutes.' },
  { id: 'sm-esc-05', heat: 1, tags: ['roleplay'], text: 'Reveal a dramatic "clue" or turning point in the story that shifts why you are here.' },
  { id: 'sm-esc-06', heat: 1, tags: ['roleplay'], where: 'apart', text: 'Tell your partner the very first detail you noticed about them when the scene began.' },
  { id: 'sm-esc-07', heat: 1, tags: ['roleplay'], text: 'Trade seats or angles — look at each other from a brand-new perspective.' },
  { id: 'sm-esc-08', heat: 1, tags: ['roleplay'], where: 'together', text: 'Trace one fingertip lightly along your partner’s forearm while delivering your next line.' },

  // Heat 2 (8)
  { id: 'sm-esc-09', heat: 2, tags: ['roleplay'], where: 'together', text: 'Drop the formal distance: share a slow, lingering kiss without using your hands.' },
  { id: 'sm-esc-10', heat: 2, tags: ['roleplay'], where: 'together', text: 'One partner whispers a bold temptation right against the other’s ear.' },
  { id: 'sm-esc-11', heat: 2, tags: ['roleplay'], where: 'apart', text: 'Show a little more skin — slip a sleeve off one shoulder or unbutton a collar on camera.' },
  { id: 'sm-esc-12', heat: 2, tags: ['roleplay'], text: 'Confess what your character has been wanting to do since the first minute.' },
  { id: 'sm-esc-13', heat: 2, tags: ['roleplay'], where: 'together', text: 'Kiss along your partner’s jaw and collarbone for 20 unhurried seconds.' },
  { id: 'sm-esc-14', heat: 2, tags: ['roleplay'], where: 'apart', text: 'Describe in slow detail how you would pull your partner against you right now.' },
  { id: 'sm-esc-15', heat: 2, tags: ['roleplay', 'dominance'], text: 'One partner gives a clear, gentle command that the other obeys with a smile.' },
  { id: 'sm-esc-16', heat: 2, tags: ['roleplay'], where: 'together', text: 'Pull each other flush together and hold a slow embrace while breathing in sync.' },

  // Heat 3 (8)
  { id: 'sm-esc-17', heat: 3, tags: ['roleplay'], where: 'together', text: 'Help each other out of one piece of clothing without breaking character.' },
  { id: 'sm-esc-18', heat: 3, tags: ['roleplay'], where: 'together', text: 'Switch from dialogue to slow, deliberate touch over hips, thighs, and {b:chest}.' },
  { id: 'sm-esc-19', heat: 3, tags: ['roleplay'], where: 'apart', text: 'Move somewhere comfortable and let your hands wander under your clothes while keeping eye contact.' },
  { id: 'sm-esc-20', heat: 3, tags: ['roleplay', 'dirty-talk'], text: 'Say out loud—in character—the exact fantasy running through your head right now.' },
  { id: 'sm-esc-21', heat: 3, tags: ['roleplay'], where: 'together', text: 'Pin each other softly against the cushions and tease every sensitive spot except the obvious.' },
  { id: 'sm-esc-22', heat: 3, tags: ['roleplay', 'dominance'], where: 'together', text: '{a} guides {b}’s hands right where {a} wants them and sets the rhythm.' },
  { id: 'sm-esc-23', heat: 3, tags: ['roleplay'], where: 'apart', text: 'Give your partner a 30-second guided fantasy: tell them exactly where to touch right now.' },
  { id: 'sm-esc-24', heat: 3, tags: ['roleplay', 'nudity'], where: 'together', text: 'Take off the remaining layers slowly and press skin-to-skin.' },

  // Heat 4 (8)
  { id: 'sm-esc-25', heat: 4, tags: ['roleplay', 'dirty-talk'], text: 'Drop every filter: whisper explicitly what you want done to your body right now.' },
  { id: 'sm-esc-26', heat: 4, tags: ['roleplay'], where: 'together', text: 'Move into your favourite intimate position and stay in character as things heat up.' },
  { id: 'sm-esc-27', heat: 4, tags: ['roleplay', 'oral'], where: 'together', text: 'Reward your partner’s performance with slow, attentive oral pleasure.' },
  { id: 'sm-esc-28', heat: 4, tags: ['roleplay'], where: 'apart', text: 'Touch yourself in full view on camera while your partner watches and talks you through it.' },
  { id: 'sm-esc-29', heat: 4, tags: ['roleplay', 'climax'], where: 'together', text: 'Take turns bringing each other close to the edge—don’t hold back anymore.' },
  { id: 'sm-esc-30', heat: 4, tags: ['roleplay', 'dominance'], text: 'One partner takes full charge of the pace until both of you are breathless.' },
  { id: 'sm-esc-31', heat: 4, tags: ['roleplay', 'dirty-talk'], where: 'apart', text: 'Talk each other all the way through what it feels like right now, unfiltered.' },
  { id: 'sm-esc-32', heat: 4, tags: ['roleplay', 'climax'], where: 'apart', text: 'Try to finish together (or cheer each other over the edge) while staying on camera or voice.' },
];

export const REEL_POOLS: Record<ReelKey, readonly ReelCard[]> = {
  setting: SETTINGS,
  characters: CHARACTERS,
  mood: MOODS,
  twist: TWISTS,
};

export const ALL_REEL_CARDS: readonly ReelCard[] = [...SETTINGS, ...CHARACTERS, ...MOODS, ...TWISTS];

export const REEL_BY_ID = new Map<string, ReelCard>(ALL_REEL_CARDS.map((c) => [c.id, c]));
export const MOTIVE_BY_ID = new Map<string, Card>(MOTIVES.map((c) => [c.id, c]));
export const ESCALATION_BY_ID = new Map<string, Card>(ESCALATIONS.map((c) => [c.id, c]));
