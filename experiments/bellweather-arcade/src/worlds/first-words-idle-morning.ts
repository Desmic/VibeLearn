// Data only (task IM1): the idle morning. What the town, Mira and Zip do under her last line while the player does nothing. The turns are
// told in the order written; kit/idle-turns.ts keeps the time and src/city/idle-morning.ts acts them. The page to pick from is made out of
// this file (tools/im1-table.mjs page > quality/im1/turns.md).   (task IM1)
//
// How it is written. Zip is standing still; the comedy is that everybody has a use for that, and that he takes it seriously. He can hear
// all of it. Nobody speaks to the player, of the player, or of what might be done next; nobody waits aloud, counts down or asks him
// to move. Zip's own jokes are about himself. Each turn is told once in a morning: when they have all been told, it is quiet.   (task IM1)

/** what a body does. `clip` whole body, `over` arms alone (people/clip-library.ts); `feel`: the face (kit/face-rig.ts; Zip's: worlds/zip-v3-feelings.ts);
 *  `look`: a person's id, zip, mira, animal, sky, lake, feet, hands, line (her writing), or null: let go; `hand`: what is in it;
 *  `seen`: the picture, in words; `needs`: a movement nobody has made yet */
export interface IdleAct { clip?: string; over?: string; loop?: boolean; feel?: string; look?: string | null; hand?: string; speed?: number; seen: string; needs?: string }   // (task IM1)
/** one thing in a turn. It starts `wait` s after the one before it is over (walked, or said); `along`: the next does not wait for this one.
 *  `to`: a place of IDLE_SPOTS, or home; `prop`: something of the turn's own (idle-morning.ts) */
export interface IdleBeat { who: string; wait?: number; along?: boolean; to?: string; act?: IdleAct; say?: string; how?: string; prop?: string }   // (task IM1)
export interface IdleTurn {   // (task IM1)
  id: string; kind: string; beats: IdleBeat[];
  /** turns whose point must have been seen before it */ after?: string[];
  /** once this beat has begun it is told, and what builds on it may come; cut before that, it may come once more, unless they let go with a line */ point: number;
  /** s of quiet after it */ quiet: number;
  /** he stirs in the middle of it: what they do as they let go. `from`, `till`: only if that beat has begun, or has not */ stir: (IdleBeat & { from?: number; till?: number })[]; stirSeen: string;
  /** what is left with the lines cut */ bare: string;
  /** people or things it waits for that are not in the game yet */ waits?: string;
  /** one of the writer's three favourites, and why */ favourite?: string;
}

export const IDLE_TIMES = {   // (task IM1) seconds
  /** THE MINUTE (Desmic, 23 Dec: "restless reactions would come only after 1 minute"): he has truly done nothing for so long before anybody
   *  answers his stillness; and again so long after he has stirred */
  nothingFor: 60,
  /** and her last line has hung whole for so long: it is read first */
  hung: 14,
  /** a line stands at least so long; its length by its text is the town's own reckoning */
  line: 2.2, lineFrom: .7, lineEach: .062,
  /** a walk that has not got there by now is over (somebody stood in the way) */
  walkMost: 22,
  /** a turn cut before its point is told again so many times at the most */
  again: 1,
};   // (task IM1)

/** WHICH ARE IN (24 Dec, on Desmic's leave; his to overrule): the twelve that need nothing new. The rest stay written and are never told; his first
 *  sleep (`nap`) stays out. To put one in, write its id here; the order is the order of IDLE_TURNS. What one needs before it (`after`) must be in too */
export const IDLE_PICK = ['stopped', 'eleven', 'boo', 'nine', 'gate', 'twelve', 'roses', 'up', 'after-you', 'left-at-him', 'arms', 'can'];   // (task IM1)

/** where they stand, in metres from Zip: [toward Mira, toward the open side of the picture]. The lens of her last line is behind his shoulder on the
 *  open side, 1.45 m back and .95 m out, so nobody may stand close by him on that side; and it sees no ground nearer than about 4 m (a sum: not seen yet) */
export const IDLE_SPOTS: Record<string, [number, number]> = {   // (task IM1)
  beside: [.55, -1.15], beside2: [1.5, -1.9], front: [1.25, .65], open: [2.9, 1.9], open2: [3.4, 1.0], row1: [3.6, 1.9], row2: [2.95, 1.5], row3: [2.3, 1.1],
};   // (task IM1)

/** whose voice (first-words-town.ts TOWN_SPEAKERS, the same) */
export const IDLE_SPEAKERS: Record<string, string> = { zip: 'Zip', mira: 'Mira', rider: 'Rider', woman: 'OldWoman', child: 'Kid', baker: 'Baker', bed: 'Gardener', chatA: 'folk0', chatB: 'Garden-rival', stroll1: 'Walker', stroll2: 'folk3', stroll3: 'folk0', madeone: 'MadeOne', bigkid: 'BigKid', littlekid: 'LittleKid' };   // (task IM1)

const go = (who: string, seen = 'goes back to their morning', wait = 0): IdleBeat => ({ who, to: 'home', along: true, wait, act: { seen } });   // (task IM1)

export const IDLE_TURNS: IdleTurn[] = [   // (task IM1)
  { id: 'stopped', kind: 'Zip by himself', point: 1, quiet: 34, beats: [
      { who: 'zip', act: { feel: 'curiosity', look: 'hands', seen: 'his head goes down: one hand, the other hand, both feet' } },
      { who: 'zip', wait: 1.6, say: 'Oh. I’ve stopped.', how: 'noticing it as one notices rain; no alarm yet' },
      { who: 'zip', wait: 1.2, act: { feel: 'calm', look: 'feet', seen: 'waits, to see what happens to a person who stops' } },
      { who: 'zip', wait: 3.4, say: '…Nothing’s fallen off.', how: 'pleased, and a little surprised' },
      { who: 'zip', wait: 1, act: { feel: 'calm', look: null, seen: 'looks up again, and stands a little straighter' } } ],
    stir: [], stirSeen: 'He just goes.', bare: 'He counts his hands and feet, and stands up straighter.' },

  { id: 'eleven', kind: 'somebody walks into the picture', point: 1, quiet: 38,
    favourite: 'With `nine` and `twelve` it is one small story in three visits: a boast, a secret, and the whole court holding its breath for an old man. Somebody who stays gets an ending.', beats: [
      { who: 'rider', to: 'beside', act: { feel: 'determined', look: 'zip', seen: 'breaks off his story, comes over, and looks Zip up and down as one looks at a rival’s board' } },
      { who: 'rider', wait: 1.2, say: 'I did eleven seconds once.', how: 'offhand; it is not offhand at all' },
      { who: 'rider', wait: .6, act: { clip: 'Idle', loop: true, feel: 'pressed', look: 'mira', seen: 'plants himself next to Zip, facing the same way, and stands still. It is dreadful to watch. Something in him is boiling' } },
      { who: 'rider', wait: 6.2, act: { clip: 'JoyArms', feel: 'lit', look: 'sky', seen: 'both arms go off like a cork' } },
      { who: 'zip', wait: .5, along: true, act: { feel: 'surprise', look: 'rider', seen: 'only his head turns to look' } },
      go('rider', 'goes, shaking the arms out, talking to them', 3.6),
      { who: 'zip', wait: 2.5, act: { feel: 'calm', look: null, seen: 'goes back to it' } } ],
    stir: [{ who: 'rider', from: 2, till: 3, say: 'He moved first!', how: 'to the whole square; the happiest moment of his week' }, go('rider')], stirSeen: 'If Zip goes first the old man has won, and says so.',
    bare: 'An old man stands next to him, trying to be still, and explodes.' },

  { id: 'boo', kind: 'a child tries to wake him', point: 5, quiet: 44,
    favourite: 'It is the whole of Zip in one word: he is so polite that he will be frightened on request. It needs three words and a pause, and it plays in the middle of the picture.', beats: [
      { who: 'child', to: 'front', act: { feel: 'asking', look: 'zip', seen: 'comes round in front of him and looks up into his face, from quite close, for a long time' } },
      { who: 'child', wait: 2.6, say: 'Boo.', how: 'flat, businesslike; a test of the equipment' },
      { who: 'child', wait: 3.2, act: { clip: 'CrouchIdle', loop: true, feel: 'determined', look: 'feet', seen: 'gets down and looks at his feet, one and then the other, for whatever is holding them' } },
      { who: 'child', wait: 3, act: { clip: 'HandsOnHips', feel: 'asking', look: 'zip', seen: 'stands up again, hands on hips' } },
      { who: 'child', wait: .6, say: 'Boo, please.', how: 'remembering their manners' },
      { who: 'zip', wait: 1.9, along: true, act: { clip: 'StartleJump', speed: .7, feel: 'surprise', look: 'child', seen: 'jumps: late, and carefully, so as to do it properly' } },
      { who: 'zip', wait: .5, say: 'Aah.', how: 'courteous; a scream held out like a plate of biscuits' },
      { who: 'child', wait: .7, act: { over: 'NodYes', feel: 'beam', look: 'zip', seen: 'one nod: that was in order' } },
      { who: 'child', wait: .3, say: 'Thank you.', how: 'and that is that dealt with' },
      go('child', 'walks back to the old woman like somebody with a job done', .3),
      { who: 'zip', wait: 3, act: { feel: 'calm', look: null, seen: 'takes up standing where he left off' } } ],
    stir: [{ who: 'child', from: 1, till: 5, along: true, act: { clip: 'HappyJump', feel: 'beam', look: 'zip', seen: 'straight up in the air' } }, { who: 'child', from: 1, till: 5, say: 'It WORKS!', how: 'to the entire court' }, go('child', undefined, 1.2)],
    stirSeen: 'If he moves after the first “Boo”, the child has done it, and the court is told.',
    bare: 'A small person inspects him from the front, underneath, and the front again; he jumps, much too late; they nod.' },

  { id: 'nine', kind: 'somebody tells him a secret', after: ['eleven'], point: 1, quiet: 36, beats: [
      { who: 'woman', to: 'beside', act: { feel: 'softLaugh', look: 'rider', seen: 'comes and stands by him, watching the rider tell his wave; she has begun to laugh already' } },
      { who: 'woman', wait: 2.2, say: 'It was nine.', how: 'low, out of the side of her mouth; she has had this for thirty years and never needed it' },
      { who: 'zip', wait: 1, along: true, act: { feel: 'joy', look: 'rider', seen: 'his eyes go to the rider, and his patterns run quickly up his back; the rest of him says nothing' } },
      { who: 'woman', wait: 3, act: { over: 'HandChest', feel: 'softLaugh', look: 'zip', seen: 'a hand to her chest, laughing half a beat late' } }, go('woman', undefined, 2.6),
      { who: 'zip', wait: 2, act: { feel: 'calm', look: null, seen: 'has heard nothing' } } ],
    stir: [go('woman', 'goes back, still laughing')], stirSeen: 'She lets him go and keeps the rest of the laugh.', bare: 'An old woman stands by him and laughs at the rider with her mouth shut.' },

  { id: 'gate', kind: 'two of them discuss him', point: 5, quiet: 48,
    favourite: 'They start on Zip and end on each other. A forty-year argument is lost by accident, in front of him, and he is the only one who heard. What follows from it (`roses`) proves they knew he could.', beats: [
      { who: 'chatB', to: 'open2', along: true, act: { feel: 'plain', look: 'zip', seen: 'strolls up with the other one' } },
      { who: 'chatA', to: 'open', act: { over: 'HandsOnHips', feel: 'proud', look: 'zip', seen: 'stops, and they consider Zip, heads on one side, as people do in front of a fountain' } },
      { who: 'chatA', wait: 1.8, say: 'He’d go nicely by my gate.', how: 'a man with a gate' },
      { who: 'chatB', wait: .9, say: 'He’d only look at my roses.', how: 'mild; the usual winning move' },
      { who: 'chatA', wait: 1.3, along: true, act: { over: 'ShrugM', feel: 'plain', look: 'zip', seen: 'a shrug, without thinking' } },
      { who: 'chatA', wait: .3, say: 'Everybody looks at your roses.', how: 'a plain fact, out before he has heard himself say it' },
      { who: 'chatA', wait: .8, along: true, act: { feel: 'pressed', look: 'feet', seen: 'hears it' } },
      { who: 'zip', wait: .2, along: true, act: { feel: 'surprise', look: 'chatB', seen: 'his eyes go from one to the other' } },
      { who: 'chatB', wait: 3.4, say: '…Do they?', how: 'very quietly; forty years' },
      go('chatA', 'walks off quickly', 2.6), go('chatB', 'follows, a good deal more slowly, and taller', 1.1),
      { who: 'zip', wait: 3, act: { feel: 'calm', look: null, seen: 'looks straight ahead, as a fountain would' } } ],
    stir: [{ who: 'chatA', from: 2, till: 5, say: 'Ah. He goes.', how: 'as of a tree that turns out to be a heron; quite prepared to be pleased' }, go('chatA'), go('chatB')], stirSeen: 'He walks out of the conversation about himself.',
    bare: 'Two men look him over like a statue; one says something, and both of them stop dead; they leave separately.' },

  { id: 'asleep', kind: 'an animal decides he is furniture', point: 3, quiet: 30, waits: 'WL2’s animal (`visit`, `home`)', beats: [
      { who: 'animal', to: 'front', act: { seen: 'hops out from beside Mira’s hem, looks at him, looks round at the court, looks at him; comes on, and out of the bottom of the picture' } },
      { who: 'zip', wait: .8, act: { feel: 'curiosity', look: 'animal', seen: 'his head goes slowly down after it, and stays down' } },
      { who: 'zip', wait: 5, act: { feel: 'calm', look: 'animal', seen: 'his shoulders come up a little, as they do when somebody is trying to weigh less', needs: '`IdleLight`: shoulders up, elbows in, held; 3 s and hold' } },
      { who: 'zip', wait: 1.4, say: 'It’s asleep.', how: 'barely a breath; appalled and honoured' },
      { who: 'zip', wait: 11, say: '…So’s my foot.', how: 'the same whisper, much later' },
      { who: 'animal', wait: 16, to: 'home', act: { seen: 'comes out again at the bottom of the picture, shakes itself, and goes off across the court without a look back' } },
      { who: 'zip', wait: 1, act: { feel: 'sorrow', look: 'animal', seen: 'watches it all the way' } }, { who: 'zip', wait: 6, act: { feel: 'calm', look: null, seen: 'is only standing again' } } ],
    stir: [{ who: 'animal', to: 'home', along: true, act: { seen: 'shoots out of the picture’s edge and away' } }, { who: 'zip', from: 2, say: 'Sorry. Sorry.', how: 'to somebody very small, already on his way' }], stirSeen: 'It bolts; he apologises to it over his shoulder.',
    bare: 'It goes to him, his head goes down, and he does not dare to move until it leaves.' },

  { id: 'easy', kind: 'Mira', point: 3, quiet: 40, waits: 'Mira’s hook (her look, one hand)', beats: [
      { who: 'mira', act: { feel: 'curious', look: 'line', seen: 'looks at what she has written over their heads' } },
      { who: 'mira', wait: 1.8, act: { feel: 'about', look: 'zip', seen: 'looks at him, standing there; at the line; at him' } },
      { who: 'mira', wait: 2.4, act: { over: 'ReachUp', feel: 'about', look: 'line', seen: 'her hand goes up to the end of the line, and stops there' } },
      { who: 'mira', wait: 1.9, say: '…No. Too easy.', how: 'to the line, dry; a poet declining a rhyme' },
      { who: 'mira', wait: .3, act: { feel: 'warm', look: 'zip', seen: 'the hand comes down' } },
      { who: 'zip', wait: 1, act: { feel: 'doubt', look: 'line', seen: 'looks up at the line too, and does not see what she means' } },
      { who: 'zip', wait: 4, act: { feel: 'calm', look: null, seen: 'gives it up' } }, { who: 'mira', act: { look: null, seen: 'is as she was' } } ],
    stir: [{ who: 'mira', act: { look: null, feel: 'warm', seen: 'the hand comes down; only her eyes follow him' } }], stirSeen: 'Her hand comes down.', bare: 'She looks from “one very patient” to him and back, nearly finishes it, and thinks better of it.' },

  { id: 'loaf', kind: 'he is useful', point: 4, quiet: 42, beats: [
      { who: 'baker', to: 'beside', act: { feel: 'determined', look: 'hands', hand: 'loaf', seen: 'comes with a loaf across both palms, looking for somewhere to put it. There is nowhere. There is Zip' } },
      { who: 'baker', wait: .6, say: 'Don’t move.', how: 'a craftswoman, to a shelf' },
      { who: 'baker', wait: .4, prop: 'loaf-on-head', act: { over: 'ReachUp', feel: 'determined', look: 'zip', seen: 'puts the loaf on his head' } },
      { who: 'baker', wait: 1.6, along: true, act: { clip: 'HandsOnHips', feel: 'happy', look: 'zip', seen: 'steps back, hands on hips' } },
      { who: 'baker', wait: 1.5, say: 'Perfect.', how: 'a word she has not used in three hundred years' },
      { who: 'zip', wait: 1.6, say: '…Thank you.', how: 'moved, without moving' },
      { who: 'baker', wait: .8, say: 'The height.', how: 'not unkindly' },
      { who: 'baker', wait: 7, prop: 'loaf-off', act: { over: 'ReachUp', feel: 'determined', look: 'hands', hand: 'loaf', seen: 'takes it down again, and turns it over' } },
      { who: 'baker', wait: 1.6, say: 'No.', how: 'to the crust' }, go('baker', 'is off with it', .8),
      { who: 'zip', wait: 1.5, act: { feel: 'courage', look: null, seen: 'goes on standing at exactly that height', needs: '`IdleShelf`: chin level, neck long; 2 s and hold' } } ],
    stir: [{ who: 'baker', from: 2, till: 7, along: true, prop: 'loaf-off', act: { over: 'ReachOut', feel: 'plain', look: 'hands', hand: 'loaf', seen: 'is there under it as it slides off the back of him, as if every shelf she ever had did this' } }, { who: 'baker', from: 2, till: 7, say: 'It was a no anyway.', how: 'to the loaf' }, go('baker', undefined, 1)],
    stirSeen: 'The loaf slides off and into her hands.',
    bare: 'A woman puts a loaf on his head, admires the arrangement, and takes it away.' },

  { id: 'twelve', kind: 'it adds up', after: ['eleven', 'nine'], point: 8, quiet: 60, favourite: 'The end of the rider’s story (see `eleven`).', beats: [
      { who: 'rider', to: 'beside', act: { feel: 'set', look: 'zip', seen: 'comes back. No boast this time. He nods to Zip' } },
      { who: 'rider', wait: .6, along: true, act: { clip: 'Idle', loop: true, feel: 'set', look: 'mira', seen: 'stands, arms at his sides' } },
      { who: 'child', wait: 2.4, along: true, act: { clip: 'Idle', loop: true, feel: 'pressed', look: 'rider', seen: 'stops hopping in the middle of a hop' } },
      { who: 'baker', wait: 1.2, along: true, act: { clip: 'Idle', loop: true, feel: 'pressed', look: 'rider', seen: 'stops' } },
      { who: 'glass', wait: 1, along: true, act: { clip: 'Idle', loop: true, feel: 'about', look: 'rider', seen: 'takes his hand out of the flowers and is still' } },
      { who: 'stroll1', wait: .8, along: true, act: { clip: 'Idle', loop: true, feel: 'pressed', look: 'rider', seen: 'stops with one foot in front of the other' } },
      { who: 'woman', wait: .8, along: true, act: { over: 'HandChest', loop: true, feel: 'about', look: 'rider', seen: 'has her hand at her chest; she is counting' } },
      { who: 'zip', wait: 1, along: true, act: { feel: 'courage', look: 'rider', seen: 'only his eyes move, to the old man beside him. The whole court is standing still. There is the water, and nothing else' } },
      { who: 'rider', wait: 5.5, say: '…Twelve?', how: 'hardly voiced; his lips have not moved' },
      { who: 'woman', wait: 1.6, say: 'Twelve.', how: 'clear, across the court; she of all people' },
      { who: 'rider', wait: .3, along: true, act: { clip: 'JoyArms', feel: 'lit', look: 'sky', seen: 'both arms, all the way up' } },
      { who: 'child', wait: .2, along: true, act: { clip: 'HappyJump', feel: 'beam', look: 'rider', seen: 'jumps; everybody lets go at once' } },
      { who: 'baker', wait: .1, along: true, act: { over: 'CheerHands', feel: 'laugh', look: 'rider', seen: 'hands over her head' } },
      { who: 'zip', along: true, act: { feel: 'joy', look: 'rider', seen: 'his patterns run gold; he is still standing perfectly still' } },
      go('rider', 'walks home like a man of twenty', 5.5), go('baker'), go('child'), go('glass'), go('stroll1'), go('woman'), { who: 'zip', wait: 3, act: { feel: 'calm', look: null, seen: 'is by himself again' } } ],
    stir: [{ who: 'rider', from: 2, till: 9, along: true, act: { clip: 'JoyArms', feel: 'lit', look: 'zip', seen: 'throws up his arms and laughs at himself' } }, go('child'), go('baker'), go('glass'), go('stroll1'), go('woman'), go('rider', undefined, 2.5)], stirSeen: 'Everybody breathes out and is moving again. Nobody minds.',
    bare: 'The old man stands by him again. One by one the whole court stops with him. Then it all goes off at once.' },

  // ── the second ten minutes, or in place of any above ──
  { id: 'roses', kind: 'it adds up', after: ['gate'], point: 1, quiet: 40, beats: [
      { who: 'chatA', to: 'beside', act: { feel: 'worried', look: 'zip', seen: 'comes back alone, and looks over his shoulder before he stops' } },
      { who: 'chatA', wait: 1.4, say: 'You didn’t hear that.', how: 'very low, man to statue' },
      { who: 'chatA', wait: 1.8, say: 'About the roses.', how: 'in case it was not clear what had not been heard' },
      { who: 'zip', wait: 2.6, say: 'What roses?', how: 'hardly moving his mouth; the best actor in the square' },
      { who: 'chatA', wait: 1, act: { over: 'HandChest', feel: 'fond', look: 'zip', seen: 'a hand to his chest; he nearly bows' } }, go('chatA', 'goes back lighter than he came', 2.2) ],
    stir: [go('chatA', 'is suddenly very interested in the sky, and strolls away')], stirSeen: 'The man pretends to have been passing.', bare: 'He comes back alone, looks round, says something close to Zip’s ear; Zip hardly stirs; he goes away comforted.' },

  { id: 'up', kind: 'the whole court', point: 6, quiet: 46, beats: [
      { who: 'zip', act: { feel: 'calm', look: 'sky', seen: 'a petal goes over; he looks up after it, and forgets to look down' } },
      { who: 'child', wait: 3, along: true, act: { feel: 'asking', look: 'sky', seen: 'looks up where he is looking' } }, { who: 'baker', wait: 1.6, along: true, act: { over: 'ShadeEyes', loop: true, feel: 'curious', look: 'sky', seen: 'looks up, a hand over her eyes' } },
      { who: 'rider', wait: 1.1, along: true, act: { clip: 'Idle', loop: true, feel: 'lit', look: 'sky', seen: 'stops in the middle of his wave and looks up' } }, { who: 'woman', wait: .7, along: true, act: { feel: 'about', look: 'sky', seen: 'looks up' } }, { who: 'stroll1', wait: .5, along: true, act: { clip: 'Idle', loop: true, feel: 'curious', look: 'sky', seen: 'stops, and looks up' } },
      { who: 'zip', wait: 2.6, act: { feel: 'surprise', look: 'rider', seen: 'comes down again and finds the entire town staring at the sky' } },
      { who: 'zip', wait: 1.6, along: true, act: { feel: 'fear', look: 'sky', seen: 'looks up again, fast' } }, { who: 'zip', wait: 1, say: '…What is it?', how: 'a whisper; he does not want to miss it' }, { who: 'rider', wait: .7, say: 'Shh.', how: 'not taking his eyes off it' },
      go('baker', 'gives it up', 5), go('rider', undefined, 1), go('stroll1', undefined, .6), go('child', undefined, .8), { who: 'woman', wait: 2.4, say: 'Well, I saw it.', how: 'last to look down; deeply satisfied' }, go('woman'), { who: 'zip', wait: 1.5, act: { feel: 'calm', look: null, seen: 'looks down, not quite sure' } } ],
    stir: [go('baker', undefined, 4), go('rider', undefined, 1), go('stroll1', undefined, .8), go('child', undefined, .8), go('woman', undefined, 2)], stirSeen: 'He goes. They stay as they are, looking up, for some time.', bare: 'He looks up, so they all look up, so he looks up.' },

  { id: 'after-you', kind: 'manners', point: 6, quiet: 42, beats: [
      { who: 'stroll1', to: 'beside', act: { feel: 'warm', look: 'zip', seen: 'the tall one who walks the same way every day finds Zip standing in it, and stops' } },
      { who: 'stroll1', wait: .5, say: 'After you.', how: 'gracious' }, { who: 'stroll1', wait: 4.5, along: true, act: { over: 'AskHands', feel: 'pressed', look: 'zip', seen: 'a hand toward the way ahead' } }, { who: 'stroll1', wait: .4, say: 'No, please.', how: 'one can go on like this all day, and has' },
      { who: 'zip', wait: 3.6, along: true, act: { feel: 'doubt', look: 'stroll1', seen: 'turns his head to them' } }, { who: 'zip', wait: .5, say: '…I’m not going.', how: 'confessing it' }, { who: 'stroll1', wait: 1.1, say: 'Oh, thank goodness. Nor am I.', how: 'all the breath going out of a very polite person' },
      { who: 'stroll1', wait: .4, act: { clip: 'Idle', loop: true, feel: 'eased', look: 'mira', seen: 'turns to face the way he faces, and stands there with him, happily, going nowhere' } }, { who: 'zip', wait: 1.5, along: true, act: { feel: 'calm', look: null, seen: 'faces front too' } }, { who: 'stroll1', wait: 8, say: 'Well. This has been lovely.', how: 'it has' }, go('stroll1', 'goes back the way they came', .3) ],
    stir: [{ who: 'stroll1', from: 1, till: 6, say: 'So kind.', how: 'released' }, go('stroll1')], stirSeen: 'He goes first; honour is satisfied.', bare: 'Two people wait for each other to go; then neither does.' },

  { id: 'left-at-him', kind: 'he is a landmark', point: 4, quiet: 40, beats: [
      { who: 'stroll2', to: 'open2', along: true, act: { feel: 'asking', look: 'stroll3', seen: 'stops on the open ground; is lost' } }, { who: 'stroll3', to: 'open', act: { over: 'PointFwd', feel: 'warm', look: 'zip', seen: 'points: there; then there' } },
      { who: 'stroll3', wait: .4, say: 'Past the pool, and left at him.', how: 'someone who gives good directions' }, { who: 'stroll2', wait: 1.6, say: 'And coming back?', how: 'reasonable' }, { who: 'stroll3', wait: 3.2, say: '…Right at him.', how: 'having walked it through in their head' },
      { who: 'zip', wait: .6, along: true, act: { feel: 'fear', look: 'feet', seen: 'looks at his feet: he had not known they were holding up a street' } }, { who: 'stroll2', wait: .8, act: { over: 'NodYes', feel: 'plain', look: 'zip', seen: 'nods, fixing him in memory' } }, go('stroll2', 'goes past the pool', 1), go('stroll3'), { who: 'zip', wait: 3, act: { feel: 'courage', look: null, seen: 'stands as a landmark should' } } ],
    stir: [{ who: 'stroll2', from: 4, say: 'Right, then.', how: 'picking one; not surprised' }, go('stroll2', 'turns right'), go('stroll3')], stirSeen: 'The landmark leaves; the lost one makes do.', bare: 'Somebody is given directions, and he is in them.' },

  { id: 'breath', kind: 'Zip by himself', point: 2, quiet: 38, beats: [
      { who: 'zip', act: { clip: 'BreatheLook', feel: 'calm', look: null, seen: 'one great breath: the shoulders go up, and come down', needs: '`IdleBreath`: two breaths big enough to see from behind, then none; 6 s and hold' } }, { who: 'zip', wait: 7, act: { feel: 'curiosity', look: 'hands', seen: 'and then no breath. Nothing whatever happens to him' } },
      { who: 'zip', wait: 3.4, say: 'I don’t have to breathe.', how: 'found out this second' }, { who: 'zip', wait: 3.2, say: '…Everybody was doing it.', how: 'a little embarrassed' }, { who: 'zip', wait: 1.6, act: { clip: 'BreatheLook', feel: 'calm', look: null, seen: 'starts again; he has got used to it' } } ],
    stir: [], stirSeen: 'He goes, breathing.', bare: 'He breathes, stops, waits, and takes it up again.' },

  { id: 'arms', kind: 'Zip by himself', point: 4, quiet: 38, beats: [
      { who: 'zip', act: { feel: 'doubt', look: 'baker', seen: 'looks at the people round him, one after another, below the shoulder' } }, { who: 'zip', wait: 2, say: 'What do they do with the arms?', how: 'to himself; a practical question' },
      { who: 'zip', wait: .4, act: { clip: 'HandsOnHips', feel: 'courage', look: null, seen: 'hands on hips, like the baker. No' } }, { who: 'zip', wait: 3.6, act: { clip: 'FoldArms', loop: true, feel: 'courage', look: null, seen: 'arms folded. No' } }, { who: 'zip', wait: 3.2, act: { clip: 'JoyArms', speed: .5, feel: 'joy', look: 'sky', seen: 'both arms straight up, like the rider; and he stays like that a good while, thinking' } },
      { who: 'zip', wait: 6.5, act: { feel: 'calm', look: null, seen: 'lets go of them, and they find their own way' } }, { who: 'zip', wait: 1.2, say: '…Down. They go down.', how: 'solved' } ],
    stir: [], stirSeen: 'Whatever the arms were doing, they run with him.', bare: 'He tries on everybody else’s arms.' },

  { id: 'can', kind: 'he is mistaken for something', point: 4, quiet: 40, beats: [
      { who: 'bed', to: 'beside', act: { feel: 'plain', look: 'feet', seen: 'comes along with her eyes on the ground, bed by bed; the next thing along is Zip' } }, { who: 'bed', wait: .5, along: true, act: { clip: 'Watering', feel: 'plain', look: 'feet', hand: 'watering can', seen: 'waters him, at the foot, quite thoroughly' } }, { who: 'bed', wait: .3, say: 'Can.', how: 'her own word for it; the can is there as she says it' },
      { who: 'zip', wait: 2.4, say: '…Thank you.', how: 'it seems the thing to say' }, { who: 'bed', wait: .9, say: 'Give it a week.', how: 'kind, brisk; not looking up' }, go('bed', 'goes on to the next', .6), { who: 'zip', wait: 2, act: { feel: 'joy', look: 'feet', seen: 'looks down to see if anything is happening yet' } }, { who: 'zip', wait: 5, act: { feel: 'calm', look: null, seen: 'a week, then' } } ],
    stir: [{ who: 'bed', from: 1, say: 'Bolted.', how: 'a gardener’s word, and a gardener’s sigh' }, go('bed')], stirSeen: 'He is one of those that bolt.', bare: 'A woman waters him and moves on.' },

  { id: 'glass-1', kind: 'nobody says a word', point: 1, quiet: 34, waits: 'the glass lily, handed out by its owner (`src/court-scene.ts`)', beats: [
      { who: 'glass', to: 'row1', act: { feel: 'far', look: 'zip', seen: 'gets up from the water and comes across with one of his flowers' } }, { who: 'glass', wait: .6, prop: 'lily-1', act: { clip: 'KneelFix', speed: .8, feel: 'inward', look: 'feet', seen: 'sets it in the paving, and turns it a hair’s breadth' } }, { who: 'glass', wait: 5.6, act: { clip: 'Idle', loop: true, feel: 'about', look: 'zip', seen: 'looks from the flower to Zip, as along a line' } }, go('glass', undefined, 3) ],
    stir: [{ who: 'glass', wait: .6, act: { feel: 'fond', look: 'zip', seen: 'watches where he goes' } }, go('glass', undefined, 2)], stirSeen: 'A flower that has been set stays.', bare: 'It has no lines.' },
  { id: 'glass-2', kind: 'nobody says a word', after: ['glass-1'], point: 1, quiet: 34, waits: 'the glass lily', beats: [
      { who: 'glass', to: 'row2', act: { feel: 'far', look: 'zip', seen: 'comes with another' } }, { who: 'glass', wait: .5, prop: 'lily-2', act: { clip: 'KneelFix', speed: .8, feel: 'inward', look: 'feet', seen: 'sets a second one, nearer to Zip: it is a row, and it is coming this way' } }, go('glass', undefined, 6) ],
    stir: [go('glass', undefined, 1)], stirSeen: 'The flowers stay.', bare: 'It has no lines.' },
  { id: 'glass-3', kind: 'nobody says a word', after: ['glass-2'], point: 2, quiet: 60, waits: 'the glass lily', beats: [
      { who: 'glass', to: 'row3', act: { feel: 'far', look: 'zip', seen: 'comes with the last' } }, { who: 'glass', wait: .5, prop: 'lily-3', act: { clip: 'KneelFix', speed: .8, feel: 'inward', look: 'feet', seen: 'sets a third' } }, { who: 'glass', wait: 5.8, act: { clip: 'Idle', loop: true, feel: 'eased', look: 'zip', seen: 'looks along it, and now it is plain: Zip is the last of the row. He is content' } }, { who: 'zip', wait: 2, act: { feel: 'joy', look: 'glass', seen: 'his patterns answer the glass' } }, go('glass', undefined, 4), { who: 'zip', wait: 4, act: { feel: 'calm', look: null, seen: 'stands in his place in it' } } ],
    stir: [go('glass', undefined, 2)], stirSeen: 'The row stays, pointing at where he stood.', bare: 'It has no lines.' },

  { id: 'lean', kind: 'Mira', point: 3, quiet: 38, waits: 'Mira’s hook (a clip, her look)', beats: [
      { who: 'mira', act: { over: 'FoldArms', loop: true, feel: 'eased', look: 'lake', seen: 'folds her arms, thinking of something else' } }, { who: 'zip', wait: 3.2, act: { clip: 'FoldArms', loop: true, feel: 'calm', look: 'mira', seen: 'folds his' } }, { who: 'mira', wait: 2.6, act: { over: 'HandsOnHips', loop: true, feel: 'curious', look: 'zip', seen: 'sees it; tries him with hands on hips' } }, { who: 'zip', wait: 1.6, act: { clip: 'HandsOnHips', loop: true, feel: 'joy', look: 'mira', seen: 'hands on hips' } },
      { who: 'mira', wait: 2.2, act: { feel: 'softLaugh', look: 'zip', seen: 'does nothing at all, and waits' } }, { who: 'zip', wait: 3, act: { feel: 'doubt', look: 'mira', seen: 'does nothing, extremely well' } }, { who: 'mira', wait: 3, act: { over: 'HeadShake', feel: 'happy', look: 'zip', seen: 'shakes her head, laughing' } }, { who: 'zip', wait: 1, act: { feel: 'calm', look: null, seen: 'is as he was' } }, { who: 'mira', wait: 1, act: { look: null, seen: 'is as she was' } } ],
    stir: [{ who: 'mira', act: { look: null, feel: 'happy', seen: 'laughs and lets it go' } }], stirSeen: 'She has won.', bare: 'It has no lines.' },

  { id: 'nap', kind: 'Zip by himself', point: 2, quiet: 60, beats: [
      { who: 'zip', act: { clip: 'Doze', feel: 'calm', look: 'feet', seen: 'his patterns dim and slow; his head sinks, and sinks', needs: '`IdleNod`: asleep on his feet, head and shoulders going down over 6 s, then up with a jerk (the stand-in, `Doze`, was made for somebody sitting)' } }, { who: 'zip', wait: 8, act: { feel: 'surprise', look: 'mira', seen: 'comes up with a jerk, all lit' } }, { who: 'zip', wait: 1.4, say: 'I went somewhere.', how: 'wide awake, quietly amazed; his first sleep' }, { who: 'zip', wait: 4, act: { feel: 'curiosity', look: 'lake', seen: 'looks about at the court, the tree, the wall of water' } }, { who: 'zip', wait: 2.4, say: '…It was here.', how: 'content' }, { who: 'zip', wait: 3, act: { feel: 'calm', look: null, seen: 'stands' } } ],
    stir: [], stirSeen: 'He wakes as he goes.', bare: 'He nods off standing, wakes with a start, and looks at everything as if it were new.' },

  // ── written for people who are not in the town yet (AS4) ──
  { id: 'tensing', kind: 'an expert', point: 2, quiet: 44, waits: 'the made person (AS4)', beats: [
      { who: 'madeone', to: 'beside', act: { feel: 'warm', look: 'zip', seen: 'of moss and brass, has stood so still this morning that a bird sleeps on them; comes over; it takes a while; the bird does not wake' } }, { who: 'madeone', wait: 3, along: true, act: { clip: 'WaitIdle', loop: true, feel: 'fond', look: 'zip', seen: 'watches him stand' } }, { who: 'madeone', wait: 4, say: 'You’re tensing.', how: 'a master, to a promising beginner' }, { who: 'zip', wait: 1.8, act: { feel: 'calm', look: null, seen: 'his shoulders come down by an inch he had not known about', needs: '`IdleDrop`: shoulders up, then let go; 3 s' } }, { who: 'madeone', wait: 2.4, say: 'There.', how: 'into the jug; much moved' }, go('madeone', 'goes, no faster', 6) ],
    stir: [{ who: 'madeone', from: 3, say: 'Better.', how: 'after him, entirely sincere' }, go('madeone')], stirSeen: 'He runs off, and is told that it is better.', bare: 'Someone who is very good at it stands with him.' },
  { id: 'helping', kind: 'two of them discuss him', point: 3, quiet: 44, waits: 'the two children (AS4)', beats: [
      { who: 'littlekid', to: 'beside', act: { feel: 'beam', look: 'zip', seen: 'walks behind whatever walks, and has found something that does not; stands next to him exactly as he stands' } }, { who: 'bigkid', wait: 5, to: 'beside2', act: { over: 'FoldArms', loop: true, feel: 'plain', look: 'littlekid', seen: 'arrives, arms folded' } }, { who: 'bigkid', wait: .8, say: 'He’s not doing anything.', how: 'bored for both of them' }, { who: 'littlekid', wait: 1.6, say: 'I know. I’m helping.', how: 'a whisper you could hear across a square; not moving' }, { who: 'bigkid', wait: 3.2, act: { clip: 'Idle', loop: true, feel: 'plain', look: 'mira', seen: 'looks round to see who is watching. Unfolds the arms. Stands there as well' } }, go('bigkid', 'is gone first, as if it had never happened', 9), go('littlekid', undefined, 2.4) ],
    stir: [go('littlekid', 'goes too, two steps behind him, walking as he walks'), go('bigkid')], stirSeen: 'The small one goes with him.', bare: 'Two children stand next to him the way he stands.' },
];   // (task IM1)

/** for the voice worker: only what is picked. The baker's "No." and the gardener's "Can." are in first-words-town.ts already */
export const VOICE_LINES: { speaker: string; text: string; direction: string }[] = IDLE_TURNS.filter(t => IDLE_PICK.includes(t.id)).flatMap(t => [...t.beats, ...t.stir]).filter(b => b.say && !(b.who === 'baker' && b.say === 'No.') && !(b.who === 'bed' && b.say === 'Can.'))   // (task IM1)
  .map(b => ({ speaker: IDLE_SPEAKERS[b.who], text: b.say!, direction: b.how ?? '' }));   // (task IM1)
