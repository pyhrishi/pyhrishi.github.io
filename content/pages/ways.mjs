// The fifty ways to use this site. Each one: [name, what it does, where it works, a control to try it with].
import { p, ch, table, lab, md, esc, note } from '../kit.mjs';
const sw = (k, on = 'Turn on|Turn off') => `<button class="chip" type="button" data-set="${k}" data-words="${on}" aria-pressed="false">${on.split('|')[0]}</button>`, off = (k) => `<button class="chip" type="button" data-set="${k}" data-not data-words="Turn on|Turn off" aria-pressed="true">Turn off</button>`, ask = (d, t) => `<button class="chip" type="button" data-do="${d}">${t}</button>`, pick = (k, l) => l.map(([v, t]) => `<button class="chip" type="button" data-pick="${k}:${v}" aria-pressed="false">${t}</button>`).join('');
const G = [
  ['With your fingers', 'For phones and tablets. Practise first if you like.', [
    ['Slide in from the left edge', 'Goes back: to the page you came from, or to the building before this one. Let go early and nothing happens.', 'Every page'],
    ['Slide in from the right edge', 'Goes on to the next page, or the next building.', 'Every page'],
    ['Pull down from the top', 'Takes you from a long page back to its building in the city.', 'Long pages'],
    ['Swipe a story sideways', 'Moves to the next step, or the one before.', '[Follow one payment](%B%work/zigram/#follow-one-payment) and the others'],
    ['Swipe a company\'s coloured sign', 'Takes you next door.', 'The city'],
    ['Swipe the numbers board', 'Changes the group: time, speed, scale.', 'The city'],
    ['Swipe the list of skills', 'Sends the lift to the next floor.', 'The city'],
    ['Pinch the city', 'Looks closer at whatever is between your fingers.', 'The city'],
    ['Twist the city with two fingers', 'Turns it, like a model on a table.', 'The city'],
    ['Double-tap open ground', 'Looks closer there. Double-tap again to come back out.', 'The city'],
    ['Press and hold a building', 'Shows the job in five lines, without going there. A right-click on its name does the same.', 'The city'],
    ['Tap the empty part of the top bar', 'Goes to the top.', 'Every page'],
    ['Tap with two fingers', 'Opens Comfort, where all the settings are.', 'Every page', ask('comfort', 'Open Comfort')],
    ['Tap a picture', 'Opens it full screen. Then pinch, double-tap or use the buttons to look closer, and drag to move around.', 'Long pages'],
    ['Pull a picture or a panel down', 'Puts it away.', 'Every page'],
    ['Feel it answer', 'A very small buzz when a gesture works, on phones that allow it. iPhones don\'t let websites do this.', 'Android', off('nobuzz')],
  ]],
  ['With one thumb, or one key', 'For anyone who has a hand full, can\'t swipe, or would rather not touch a mouse.', [
    ['The thumb bar', 'Back, contents, listen and comfort, always at the bottom of a long page where a thumb can reach.', 'Phones'],
    ['Left-handed', 'Moves buttons to the other side.', 'Every page', sw('left')],
    ['Bigger buttons', 'Everything you press grows.', 'Every page', sw('big')],
    ['No swipes at all', 'If slides and swipes happen by accident, switch them off. Everything still has a button.', 'Every page', off('noswipe')],
    ['A list of the shortcuts', 'Press ?', 'Keyboard', ask('keys', 'Show the list')],
    ['Next and previous part', 'Press J or K.', 'Keyboard'],
    ['Next page, or back', 'Press N or B.', 'Keyboard'],
    ['Straight to a company', 'Press 1 to 5.', 'Keyboard'],
    ['Turn and zoom the city', 'The left and right arrows turn it. Plus and minus zoom, and 0 puts it back.', 'Keyboard'],
    ['Search the study map', 'Press / from anywhere.', 'Keyboard'],
    ['No single-key shortcuts', 'If you use voice control, a stray word can press a key. This stops that.', 'Every page', off('nokeys')],
  ]],
  ['With your eyes', 'Change any of these and this page changes with you.', [
    ['Text size', 'Five sizes. The page rearranges itself, so nothing falls off the side.', 'Every page', pick('size', [[90, '90%'], [100, '100%'], [125, '125%'], [150, '150%'], [175, '175%']])],
    ['Light, paper or dark', 'Or whatever your phone is set to.', 'Every page except the résumé', pick('theme', [['auto', 'Like my phone'], ['light', 'Light'], ['sepia', 'Paper'], ['dark', 'Dark']])],
    ['Higher contrast', 'Pure black and white, with stronger edges.', 'Every page', sw('contrast')],
    ['Clearer letters', 'Atkinson Hyperlegible, made by the Braille Institute so that similar letters look different.', 'Every page', sw('letters')],
    ['More space', 'Between letters, words and lines.', 'Every page', sw('space')],
    ['Underline every link', 'So colour isn\'t the only clue.', 'Every page', sw('links')],
    ['A reading ruler', 'One clear strip that follows your finger or mouse, with the rest dimmed.', 'Every page', sw('ruler')],
    ['Softer colours', 'Takes the brightness out of the pictures and the city.', 'Every page', sw('soft')],
    ['A stronger outline', 'Around whatever the keyboard has selected.', 'Every page', sw('focus')],
    ['It follows your phone', 'If your phone asks for dark mode, more contrast or less movement, the site has already listened. Windows contrast themes work too.', 'Every page'],
  ]],
  ['With your ears, or without them', 'And for anyone who finds movement tiring.', [
    ['Read it to me', 'Reads the page aloud with your phone\'s own voice and lights up the paragraph it is on.', 'Long pages', ask('listen', 'Read this page')],
    ['Start from anywhere, at your speed', 'While it reads, tap a paragraph to jump there. Four speeds, and it remembers yours.', 'Long pages'],
    ['Describe what\'s on screen', 'Says in words what the picture shows. In the city that includes the time and the light.', 'Every page', ask('describe', 'Describe this')],
    ['Captions for sounds', 'Horns, chimes and fireworks, written down. They work with the sound off.', 'The city', sw('captions')],
    ['Less movement', 'The city holds still and answers your taps without flying about.', 'Every page', pick('motion', [['auto', 'Like my phone'], ['less', 'Less'], ['full', 'Full']])],
    ['Hold everything still', 'A pause button for the whole site.', 'Every page', ask('pause', 'Hold still, or move again')],
    ['A photo instead of the live city', 'Easier on the battery, on data and on older phones. The games need the live city, so they go too.', 'The city', sw('photo', 'Use the photo|Use the live city')],
  ]],
  ['With less effort', 'Reading should be the easy part.', [
    ['What does that word mean?', 'Words with a dotted line explain themselves when you tap them.', 'Company pages'],
    ['The short version', 'Hides everything except the main point of each part.', 'Long pages', sw('brief')],
    ['How much is left', 'A thin line and the minutes, at the top of the page.', 'Long pages'],
    ['Carry on where you stopped', 'Come back to a long page and it offers to take you there.', 'Long pages'],
    ['Send someone one part', 'The button beside each heading shares a link to exactly that place.', 'Long pages'],
    ['Four ready-made sets', 'One tap for easier reading, low vision, a calmer site, or easier pressing. One more puts it all back.', 'Every page', `<button class="chip" type="button" data-preset="read">Easier to read</button><button class="chip" type="button" data-preset="low">Low vision</button><button class="chip" type="button" data-preset="calm">Calmer</button><button class="chip" type="button" data-preset="hand">Easier to press</button>${ask('reset', 'Put it all back')}`],
  ]],
];
if (G.reduce((n, g) => n + g[2].length, 0) !== 50) throw new Error('The page says fifty, so there have to be fifty');
let n = 0; const list = (rows) => { const from = n + 1; n += rows.length; return `<ol class="ways" start="${from}" style="--from:${from - 1}">${rows.map(([t, x, w, c]) => `<li><b>${esc(t)}</b><p>${md(x)}</p><p class="at">${md(w)}</p>${c ? `<div class="row">${c}</div>` : ''}</li>`).join('')}</ol>`; };
export const comfort = () => { n = 0; return {
  title: 'Fifty ways to use this site', lead: 'With a finger, a thumb, a keyboard, your ears, or very little energy. Your choices stay on your device.',
  desc: 'Fifty gestures, shortcuts and accessibility settings on Hrishikesh Sarode\'s site, each explained with a switch to try it.', c: '#14715a', sign: 'Comfort',
  chapters: [
    ...G.map(([t, x, rows], i) => ch(t, p(x), i ? '' : lab('pad', '<h3>Practice pad</h3><p>Try a gesture in the box. It tells you what it felt, and what that does elsewhere on the site.</p>'), list(rows))),
    ch('Every gesture has a button', p('Swipes are quick, but they are easy to miss and hard for some hands. So nothing here depends on one.'),
      table(['If you can\'t', 'Press'], [['Slide from an edge', 'Back in the thumb bar, or the links at the end of each page'], ['Pull down', '"Play it in the city" at the top of the page'], ['Swipe a story', 'Next and Back above it'], ['Pinch, twist or double-tap', 'Plus, minus and the arrow keys. Nothing in the city needs a closer look to be used.'], ['Press and hold', 'The building\'s name, which takes you there'], ['Tap with two fingers', 'The Comfort button, on every page']])),
    ch('If something doesn\'t work for you', p('I tested this with automated checks, a keyboard and many screen sizes. That isn\'t the same as using it with your hands and your eyes. If something gets in your way, [tell me](mailto:mail.sarodehrishi21@gmail.com) and I\'ll fix it.')),
  ] }; };
