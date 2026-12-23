# Four new people for the town (task AS4, 23 December 2026)

Written by Claude (Opus worker AS4) from `docs/WORLD-BIBLE.md` section 4, `docs/THE-STORY.md` section 2, painting 40 and board 7.
Who they are is Claude's, for Desmic to overrule. Nobody here is modelled on a real person. Thistle was drawn, made and rigged on 23 Dec; the other three wait for Desmic's word on her, and nothing of theirs is ordered.

| name | who | height | outline from across the court | part in CT1's data |
|---|---|---|---|---|
| `lichen` | the made person | 2.00 m | a tall thin tree with one mossy shoulder higher than the other | `madeone` |
| `puffin` | the younger child, about four | 0.98 m | a ball on two boots | `littlekid` |
| `heron` | the older child, about eleven | 1.45 m | a long thin upright line, one plume of hair down the back | `bigkid` |
| `thistle` | the old woman of board 7 | 1.42 m | a small bell with a white brush standing on it | `woman` |

**Order: thistle first**, then lichen, heron, puffin. Thistle has a scene already written that comes close to the lens (his absurd gift, minutes 2 to 4); today the
weaver plays it, and the weaver also sits on the bench a few metres away. Her face is an ordinary painted one, so the build script takes
her as it is. Lichen answers the larger gap ("every person is an ordinary human in a coat") but has the most that can go wrong: two round lenses
where the script expects eyes, and plates that must not bend like rubber. Learn the round trip on her, then spend it on them.

## How to make them

1. Picture: one chat, one picture each, GPT-6.2 Sol, the prompt below pasted whole. Save it in `authoring/concepts/out/` as the next free sheet
   number (60 on, when this was written) with the prompt in a `.txt` of the same name.
2. Look before spending a credit: ten separate fingers; both arms clear of the body; eyes level, open and not under hair; the mouth one
   closed line; daylight between the legs; the three views agree.
3. Crop each view square on the sheet's own grey, 1536 px: `assets/third-party/meshy/in/town/<name>-front.png`, `-side.png` (their left side), `-back.png`.
4. In `authoring/meshy/requests/town-<name>.json` take `FILL-IN-` out of the three file names. Until then the tool stops with "no such file" before it sends anything.
   Run from the game folder: `node tools/meshy.mjs run multi-image-to-3d authoring/meshy/requests/town-<name>.json --name town-<name>`.
5. Put that task's id in `rig-town-<name>.json` over `FILL-IN-...`, then the same way as the others: endpoint `rigging`, `--name rig-town-<name>`.

What made sheets 56 and 57 work, and is in every prompt: a plain mid-grey ground, flat even light, exactly straight-on views on one ground line, an A-pose
with the arms well clear, empty open hands, a closed mouth, eyes to the front. What sheet 56 did less well, and the prompts now ask for: its
fingers lie together, and its grin stretches the painted mouth wide, so the lips part badly. Cloth stops at the knee or is trousers: the gardener's long
dress came back rigged with four chains that had to be undone by hand.

---

## 1. `thistle`, the old woman who laughs

**Who.** She is three hundred and something and has let every year of it show, because she likes how it looks. She was an Asker once, very serious, for about
a century. Then one morning the question itself struck her as funny, and it has stayed funny. She still asks it. Under the laugh lies what the man with the glass flowers carries too: something old that nobody has answered, and no gift reaches it (AS4-R7, board 7).
**After.** Things nobody could have needed. People bring them to her. They go in the pocket.
**Face.** Small, brown, folded like a paper bag used many times: deep laughing lines out from the eyes, high round cheeks, a big nose, a long upper lip. At rest
she looks as if she has just been told something and is deciding whether to let on.
**Build and height.** Tiny, 1.42 m, narrow in the shoulder, straight in the back. Large knuckly hands, the most lively thing on her.
**Hair.** Pure white, fine and dense, standing straight up and out from the head like thistledown.
**Dress.** A bell-shaped coat of stiff folded cloth to the knee, pale rose outside and dusk-violet within, no collar, plain at the chest where her hand goes. Across the
front one very large pocket, sagging a little from use. Narrow cream trousers, bare feet.
**Light on the skin.** Faint pale teal lines, thin as a leaf's veins, fanning over the backs of her hands and out from the corners of her eyes along the
laughing lines. They were once a pattern; she has laughed it into this shape.
**Apart from the others.** The baker is broad and coral with black curls; the weaver is stocky and indigo with black curls and a flat smooth wrap. She is
small, pale and flared, and her white hair adds a hand's height.
**Moves.** Quick small gestures, slow feet. The hand goes flat to the breastbone when a thing gets to her. She talks to objects.

**For the game.** The pocket is real shape, so a kept gift can be hung at its rim. `COURT_CAST.woman` changes from `weaver` to her: one word.

**Prompt**

> One picture, shown here in the chat. Do NOT save it to disk, do not read any other file, and write no commentary. Use exactly this one reference and no other: E:\Projects\VibeLearn\experiments\bellweather-arcade\authoring\concepts\out\40-people-pursuits-chatgpt-20261219.png for the painted style only: the angular painted faces, the palette-knife planes, the folded leaf-like cloth with fine gold edges. The person below is NEW, is not in that picture and must not resemble anyone in it or any real person.
>
> Make a modelling reference sheet of this one character for a 3D modeller: 16:9 landscape, three full-figure views in one row on a plain flat mid-grey background: left, exactly from the front; middle, exactly from her left side in profile; right, exactly from the back. Orthographic, no perspective, all three the same size with the feet on one ground line, clearly separated with empty grey between them, the same person, hair and clothes in all three.
>
> She is a very old, very small woman, about five and a half heads tall, narrow-shouldered and upright, full of life. Warm brown skin with many deep soft wrinkles, fans of laughing lines from the corners of her eyes, high round cheeks, a large nose, a long upper lip. Her white hair is fine and dense and stands straight up and outward from her head in one airy crest like thistledown, about as tall as her face, made of seven or eight large pointed clumps with a clear outline, and it never touches her forehead or eyes. She looks amused at the mouth, with something older and unanswered in the eyes: brown eyes open, level and looking straight ahead, lips closed in one clear, nearly straight line. Eyebrows white and clearly drawn, well above the eyes.
>
> She wears a bell-shaped coat of stiff folded cloth that starts narrow at the shoulders and flares out wide to a pointed, petal-like hem at the knee; pale rose outside with fine gold edges, dusk-violet lining just visible at the hem; no collar, the chest plain and smooth; elbow-length sleeves. Across the front below the waist is one very large, soft, slightly sagging patch pocket in cream, empty. One thin straight seam of teal light runs down the coat beside the pocket. Under it narrow cream trousers to the ankle. Bare feet. Large, bony, expressive hands. On the backs of her hands and beside her eyes a faint pattern of pale teal lines, thin as leaf veins, painted flat on the skin, barely brighter than the skin itself. No jewellery, no flowers, no hat, no glasses, no shawl.
>
> A-pose: feet apart with clear grey between the legs, both arms straight and held away from the body at about forty degrees so that no sleeve touches the coat, hands empty and open, all five fingers of each hand clearly drawn and spread apart with grey between them, palms toward the thighs. Cloth hangs still. She holds and carries nothing, and nothing floats near her. Flat even studio light, no glow, no particles, no cast shadows on the background, no text, no numbers, no labels.

---

## 2. `lichen`, the made person

**Who.** A mind that began as a machine, a long time ago, minding the pressure in a water main under the lake. When minds like that were asked what body
they would like, most took one like everybody's. Lichen asked for something a thing could grow on. They have been a neighbour here for two hundred years. A lichen is two
kinds of life that got on so well they became one.
**After.** Company. They walk at dusk, and whoever falls in beside them finds the conversation already comfortable.
**Face.** A long smooth oval of pale alloy with the slight ridge of a nose, and two large round eyes that are lenses: smoky green glass, set flush in the face, each in
its own thin brass rim. They are the eyes, not goggles: no strap, no bridge between them, nothing worn. Below, one fine level line, the mouth.
**How such a face blinks and speaks.** A lid of the same pale alloy comes down over the glass from the upper rim, slower than a person's, and goes up again.
The line of the mouth parts a little, like a lid lifting on a jar, and never makes a grin; the feeling is in the tilt of the head and the hands. The glass
has a soft dark centre and no sharp pupil, so it seems to look wherever the head is turned: the game's painted eyes cannot turn.
**Build and height.** 2.00 m, seven and a half heads, long in the arm and shin, narrow at the waist, the left shoulder built broader and flatter than the right.
**Surface.** Grown, not built: pale bronze-grey with root-like ridges where it grew, worn smooth at the palms and knees. Moss in the seams, deep on the left shoulder and
down the back of the head like hair, with small white flowers and discs of ochre and grey-green lichen.
**Dress.** One long sash a neighbour wove for them, faded ochre and violet, much mended, over the right shoulder and knotted at the left hip. (Painting 40 has a coral
scarf; Zip wears one now, so they do not.)
**Apart from Zip.** Zip is young, pearl, smooth, with a human face, swept hair and a ring of light in the chest. Lichen is old, half a head and more taller, bronze-grey, overgrown, with
glass eyes and no light in the chest.
**Apart from the Warden.** He has a white mask with shut eyes, many dark lenses with red in them, a robe and a hood. Lichen has two eyes, open and warm; no white, no red, no gloss, no robe.
**Moves.** Starts late, stops slowly. Bends from the hip and knee, joint by joint, to bring the eyes level with whoever is speaking. Can stand so still that birds settle.

**For the build script, later.** Eyes about .026 m in half-width and half-height, twice the height of anyone's so far: `lidPick` samples the ring just round the eye and would
take brass, so it needs the cheek's alloy for this one. `lidLift` a little higher if the glass domes. The parting is `slit: True` with a smaller opening than the ten degrees of the others.
No tint (moss would count as cloth). The motions fit: a head, two arms, two legs, five fingers.

**Prompt**

> One picture, shown here in the chat. Do NOT save it to disk, do not read any other file, and write no commentary. Use exactly this one reference and no other: E:\Projects\VibeLearn\experiments\bellweather-arcade\authoring\concepts\out\40-people-pursuits-chatgpt-20261219.png. The character is the tall made person second from the right (pale plates, moss and white flowers in the seams, round brass-rimmed eyes). Keep the painted style, the proportions and the gentleness of that figure, with the changes below. Ignore every other figure in the picture.
>
> Make a modelling reference sheet of this one character for a 3D modeller: 16:9 landscape, three full-figure views in one row on a plain flat mid-grey background: left, exactly from the front; middle, exactly from their left side in profile; right, exactly from the back. Orthographic, no perspective, all three the same size with the feet on one ground line, clearly separated with empty grey between them, the same figure in all three.
>
> This is a person who was made and not born, very old, kind and unhurried: a tall slender figure about seven and a half heads tall with a human arrangement of head, neck, chest, two arms, two legs, and hands with a thumb and four fingers. The body is grown alloy, pale bronze-grey, matt and weathered, in large smooth overlapping plates with soft edges and shallow root-like ridges, as if it had grown like a shell or a tree and was never assembled: no screws, bolts, pistons, cables, hinges or machine parts. Deep green moss fills the seams at the neck, waist, elbows, hips and knees, so that every joint is moss and not a gap. The left shoulder is broader and flatter than the right and thickly covered in moss with a few small white flowers and round patches of ochre and grey-green lichen. Moss covers the back of the head and falls to the nape like short hair.
>
> The head is a long smooth oval with a slight nose ridge and calm cheeks. The eyes are two large round lenses of smoky green glass, side by side, level, looking straight ahead, each set flush into its own socket in the face with a thin brass rim that belongs to the face. They are the eyes themselves. They are NOT goggles or spectacles: no strap, no band, no bridge joining them, nothing worn on the face. The glass is nearly flat, with a soft darker centre, one small highlight each, no sharp pupil, no glow. A clear smooth band of bare alloy lies above and below each eye. The mouth is one fine, level, closed line, clearly visible. No ears, no hair, no hood, no mask.
>
> The only clothing is one long hand-woven sash, faded ochre and dusk-violet with small mends, lying flat over the right shoulder and knotted at the left hip, its short ends hanging still to mid-thigh. No scarf, no robe, no cape, nothing red or orange. There is no lamp, ring or symbol of light on the chest.
>
> A-pose: feet apart with clear grey between the legs, both arms straight and held away from the body at about forty degrees, hands empty and open, all five fingers of each hand clearly drawn, of solid thickness, spread apart with grey between them, palms toward the thighs. They hold nothing, nothing floats or perches near them. Flat even studio light, no glow, no particles, no cast shadows on the background, no text, no numbers, no labels. Never white porcelain, never shiny, never sinister: someone you would sit down next to.

---

## 3. `heron`, the older child

**Who.** Eleven, and has recently decided to be difficult to impress. It is hard work and they are good at it. They know more about dragons than anyone in the town, and
would rather you did not find out.
**After.** The edge of things: the rail, the end of the bench, the top step. From there you can see all of it.
**Face.** Long and narrow, light olive skin, a straight nose, heavy straight brows, wide-set grey eyes a little hooded, a small mouth held shut on purpose.
**Build and height.** 1.45 m and six and a half heads, nearly all of it leg: high waist, long neck, elbows. Hands and feet already an adult's size.
**Hair.** Straight ink-black, cut by themself, short and uneven, except one long thin lock from the nape to the waist.
**Dress.** A sleeveless wrapped jacket, slate blue with a dusk-violet edge, close at the body; wide cream trousers rolled above the knee; long bare shins; bare feet. On one
knee a neat patch of teal light, an old scrape somebody talked better, kept.
**Apart from the child of the scarf.** Half a head and more taller, long where that one is compact, plain where that one has flower, collar and curls, and not smiling.
**Moves.** Stands on one leg without noticing. Turns the whole head slowly to look. When delighted, forgets for about a second.

**For the game.** The arms are bare and thin so that they can fold (CT1 has them with arms folded at the rail) without a sleeve passing through the chest.

**Prompt**

> One picture, shown here in the chat. Do NOT save it to disk, do not read any other file, and write no commentary. Use exactly this one reference and no other: E:\Projects\VibeLearn\experiments\bellweather-arcade\authoring\concepts\out\40-people-pursuits-chatgpt-20261219.png for the painted style only: the angular painted faces, the palette-knife planes, the folded leaf-like cloth with fine gold edges. The person below is NEW, is not in that picture and must not resemble anyone in it or any real person.
>
> Make a modelling reference sheet of this one character for a 3D modeller: 16:9 landscape, three full-figure views in one row on a plain flat mid-grey background: left, exactly from the front; middle, exactly from their left side in profile; right, exactly from the back. Orthographic, no perspective, all three the same size with the feet on one ground line, clearly separated with empty grey between them, the same child, hair and clothes in all three.
>
> A child of about eleven, neither clearly a boy nor a girl, in the middle of growing: about six and a half heads tall, thin and long, with a long neck, narrow shoulders, sharp elbows, a high waist and very long straight legs; hands and feet a little too large. Light olive skin. A long narrow face with a straight nose, heavy straight dark eyebrows, wide-set grey eyes and a small mouth. Straight ink-black hair, short, uneven and cut by their own hand, lying close to the head with the forehead, eyebrows and eyes completely clear, and one single long thin lock that falls from the nape straight down the back to the waist. The expression is cool and unimpressed but not unkind: eyes open, level and looking straight ahead, lips closed in one clear straight line.
>
> Clothes, plain and loose enough to move in: a sleeveless wrapped jacket to the hip, slate blue with a narrow dusk-violet edge and a fine gold line, fitted close at the chest; one thin straight seam of teal light down its side; wide cream trousers rolled up above the knee; bare arms, long bare shins, bare feet. On the left knee a small neat angular patch of pale teal light painted flat on the skin, like a mended scrape. No jewellery, no flowers, no hat, no glasses, no scarf, no belt pouch.
>
> A-pose: feet apart with clear grey between the legs, both arms straight and held away from the body at about forty degrees, hands empty and open, all five fingers of each hand clearly drawn and spread apart with grey between them, palms toward the thighs. Cloth hangs still. The child holds nothing and nothing floats near them. Flat even studio light, no glow, no particles, no cast shadows on the background, no text, no numbers, no labels.

---

## 4. `puffin`, the younger child

**Who.** Four. Takes everything seriously, walking most of all: whatever walks, Puffin gets in behind it and walks the way it walks. Most things turn out to be called Gerald.
**After.** Whatever is in front.
**Face.** Very round, deep brown skin, round cheeks, a button nose, large dark eyes, faint short brows, and an expression of complete concentration.
**Build and height.** 0.98 m, four heads. No neck to speak of, short straight limbs.
**Hair.** Tight black curls cropped to a smooth round cap, with a small pale streak at the front that everyone has stopped trying to explain.
**Dress.** A round quilted jacket made for somebody larger, deep teal with a cream front, the sleeves turned back in thick cuffs; short dusk-violet trousers; big soft coral boots.
From the front, more or less a puffin, which nobody has mentioned.
**Light on the skin.** A few pale teal freckles across the nose.
**Apart from the child of the scarf.** A head shorter and twice as round; dark where that one is tan; a smooth cap where that one has a mop.
**Moves.** Marches. Stops a moment after whatever stopped. Whispers loudly.

**For the game.** The legs are short: a walk clip made for an adult is scaled by the hips' height and the feet will need watching. The jacket must stand clear of the arms or its sides will be pulled up with them.

**Prompt**

> One picture, shown here in the chat. Do NOT save it to disk, do not read any other file, and write no commentary. Use exactly this one reference and no other: E:\Projects\VibeLearn\experiments\bellweather-arcade\authoring\concepts\out\40-people-pursuits-chatgpt-20261219.png for the painted style only: the angular painted faces, the palette-knife planes, the folded leaf-like cloth with fine gold edges. The person below is NEW, is not in that picture and must not resemble anyone in it or any real person.
>
> Make a modelling reference sheet of this one character for a 3D modeller: 16:9 landscape, three full-figure views in one row on a plain flat mid-grey background: left, exactly from the front; middle, exactly from their left side in profile; right, exactly from the back. Orthographic, no perspective, all three the same size with the feet on one ground line, clearly separated with empty grey between them, the same child, hair and clothes in all three.
>
> A small child of about four, neither clearly a boy nor a girl, about four heads tall, round and sturdy with short straight limbs. Deep brown skin, a very round face with full cheeks, a small button nose, large dark brown eyes, short soft eyebrows clearly visible above them. Black hair in tight tiny curls cropped close into one smooth round cap, the forehead clear, with one small cream-coloured streak at the front. A few tiny pale teal freckles painted flat across the nose and cheeks, barely brighter than the skin. The expression is solemn and completely attentive: eyes open, level and looking straight ahead, small mouth closed in one clear line, not smiling.
>
> Clothes: a round, puffy, quilted jacket a size too large, ending at the hip, deep teal with a broad cream panel down the front and fine gold stitching, a low soft collar that leaves the chin and neck clear, the sleeves turned back at the wrist in thick cream cuffs so the whole hand is free; one thin straight seam of teal light beside the cream panel; short dusk-violet trousers to just below the knee; bare calves; big soft rounded coral boots. No hood, no hat, no scarf, no bag, no toy, no flowers, no jewellery, no writing.
>
> A-pose: feet apart with clear grey between the legs, both arms straight and held well away from the body at about forty-five degrees with clear grey between the sleeves and the jacket's sides, hands empty and open, all five fingers of each hand clearly drawn and spread apart with grey between them, palms toward the thighs. Cloth hangs still. The child holds nothing and nothing floats near them. Flat even studio light, no glow, no particles, no cast shadows on the background, no text, no numbers, no labels.

---

## A second choice, for Desmic: somebody further from human

How far bodies may go is his question (`docs/YEAR-4000.md`, section 7). None of the four waits for it. If he says "far":

**The one who is many.** A person who gave up having one body: some two hundred thin leaves of alloy, the size of a hand, that keep the outline of someone walking. Up close there
is daylight through them. In a wind the outline leans and is a moment late catching up; when they laugh it comes apart and has to be found again. They sit on a bench by
settling on it. No mesh, skin or generation is needed: one leaf drawn many times and following the bones of any clip we have, so it would also cost less than a townsperson.
