STYLE GUIDE: FOLLOW THE LEDGER cartoon money-story pictures (you write each picture as SVG code)

FORMAT: one <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"> ... </svg> per picture, under ~7000 characters. No external images,
no <image>, no <script>, no <foreignObject>, no CSS classes. <defs> with gradients / a blur filter are fine.

LOOK (2D flat cartoon documentary, dark and cinematic):
- Always fill the whole frame first: a background <rect width="1920" height="1080"> with a linearGradient or radialGradient.
- Moody palettes: night navy (#0b1020 -> #1d2b48), deep money green (#0b2418 -> #18402c), warm lamp-lit interior (#1e130c -> #4a2e1c),
  cold office blue-grey (#c9d3dc -> #8e9cab), paper cream for top-down desk shots (#efe6d2), red danger (#3a0b0b -> #7a1616).
- Light: pools of light (radialGradient circles, white/yellow, opacity .15-.45), glowing screens and lamps, light cones (polygons with low opacity), long soft shadows.
- Ink: outlines stroke="#17171f" stroke-width="5" or "6", stroke-linecap/linejoin="round". Flat fills, at most one simple highlight per object.
- Never cover the frame with a dark overlay or a big semi-transparent dark shape; the subject and the people are always well lit and clearly visible.
- Keep people and key objects at least 120 px inside the frame edges (the camera moves a little).
- Everything stands on something: an ellipse shadow (fill #000, opacity .25-.35) under people and objects.
- Simple, bold, readable shapes; one idea per picture; big subject (fills 40-70% of the frame); leave the top 8% and bottom 10% calm. Keep every text at least 80 px inside the frame edges, and make every label fit inside its sign:
  a Block character is ~0.62 x font-size wide, a Hand character ~0.5 x font-size wide.
- Text inside the picture only as in-world labels: signs, tags, sticky notes, screens, file folders, price tags. font-family="Hand" (handwritten) for labels and notes,
  font-family="Block" for big numbers. Max 4 words per label. Every number the narrator says in this shot appears in the picture.

PEOPLE (the cast): never draw people yourself, place them with
  <g data-char="1" transform="translate(X,Y) scale(S)" data-skin="light|tan|brown|dark|pale" data-hair="short|side|bun|long|gray|spiky|cap|hardhat|none"
     data-hair-color="#hex" data-glasses="round|sun|none" data-outfit="#hex" data-shirt="#hex" data-tie="#hex"
     data-pose="stand|point|hold|shock|think|wave|shrug|sit|walk|present" data-face="neutral|smile|happy|shock|sad|worried|angry|smug" data-facing="right|left" data-talk="1"/>
  X,Y = point between the feet. At scale 1 a person is 300 px tall (head radius 62). Typical scale 1.1-2.2 (people should be big and readable, like the main subject); 0.5-0.9 only for crowds and far-away figures. Only for close-ups of a face use scale 2.5-3.5 and let the body leave the frame.
  The story's hero must keep the same skin, hair, hair colour and outfit colour in every picture (the brief tells you which), only age-appropriate changes.
  Hands/arms alone (top-down desk shots): draw a sleeve (rounded rect in outfit colour) + a skin-coloured hand (rounded shape) coming in from the frame edge.

MOTION: give 1-3 elements per picture an entrance or loop with data-anim on a <g> (or shape):
  pop | fade | slide-left | slide-right | slide-up | slide-down | drop | grow-y | grow-x | draw (paths, a line drawing itself) | swing | float | pulse | flicker | spin | shake | rise | fall
  plus data-delay="seconds" (0.2-1.5) so the key idea lands just after the cut. Big numbers can count up: <text data-count="79200" data-prefix="$" ...>0</text>.
  The camera moves by itself; do not animate the whole picture.

SHOT VARIETY (never two of the same kind in a row): wide exterior (houses, city at night, a bank building, a factory), interior with people,
top-down desk (hands, money, papers, a calendar, a phone), close-up object (piggy bank, coin, envelope, TV, cash register, a red button),
visual metaphor (a balance scale, a race, a pie with a slice missing, a staircase of coins, a padlock, a vault, a rocket, a ladder, a cliff edge),
physical chart (bars made of stacked coins, a line drawn on a whiteboard, a thermometer), map or symbolic black frame with one glowing object.
No real logos, brand marks or real people's faces. Never write a product brand on everyday objects (pizza boxes, cups, phones, cars): use generic words (PIZZA, COFFEE). The story's own company names may appear as plain text labels; real place names are fine.
Keep each picture light: at most 2 blur filters with stdDeviation <= 12, no huge repeated patterns (under 150 elements).
