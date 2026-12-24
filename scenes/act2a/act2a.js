// ACT 2a "HOW TO BE HUMAN": the program teaches itself the internet.
// The timeline is written as a director's script: every action advances `now`.
// Click targets are names resolved to desktop coordinates in build(), so the
// timing (and therefore the audio cues) is known before the page lays out.
const { $, el, prog, track, typer, typerKeyTimes, path, noise, lerp, clamp, between } = E;
const LIME = '../../ref/limewire/LimeWire.png';

// ---------- director's script ----------
const S = { now: 0, pts: [], clicks: [], keys: [], cam: [], fields: {}, front: [], T: {}, msgs: [], tabs: [], tabAct: [],
  waits: [], sfx: [], clock: [], ieNav: [], gq: [], sel: [] };
const T = S.T;
const wait = d => { S.now += d; };
const mark = n => { T[n] = S.now; return S.now; };
const F = name => (S.fields[name] ||= []);
const move = (tgt, dur = 0.55, o = {}) => { S.now += dur; S.pts.push({ t: S.now, tgt, ...o }); };
const click = (tgt, dur = 0.55, o = {}) => { if (tgt) move(tgt, dur, o); S.now += 0.08; S.clicks.push(S.now); S.now += 0.14; };
const dbl = (tgt, dur) => { click(tgt, dur); S.now -= 0.06; click(null); };
// the machine types faster than a person, but slow enough to read
const TYPE_K = 1.4;
const type = (name, text, cps = 10) => {
  const op = { at: S.now, type: text, cps: cps * TYPE_K };
  F(name).push(op);
  const ks = typerKeyTimes([op]);
  S.keys.push(...ks);
  S.now = ks[ks.length - 1] + 0.05;
};
const back = (name, n, cps = 16) => {
  cps *= TYPE_K;
  F(name).push({ at: S.now, back: n, cps });
  for (let i = 0; i < n; i++) S.keys.push(S.now + i / cps);
  S.now += n / cps + 0.05;
};
const set = (name, text) => F(name).push({ at: S.now, set: text });
const enter = () => { S.keys.push(S.now); S.now += 0.12; };
const cam = (tgt, s, dur = 0.7, o = {}) => { S.cam.push([S.now, 'HOLD'], [S.now + dur, { tgt, s, ...o }, o.ease || 'inOut']); };
const front = id => S.front.push([S.now, id]);
const sfx = (src, gain, o = {}) => S.sfx.push({ at: S.now + (o.d || 0), src, gain, ...o });
const busy = d => { S.waits.push([S.now, S.now + d]); S.now += d; };
const clk = (min, ramp = 0) => S.clock.push([S.now, min, ramp]);
const fit = '@fit';
const PM = (h, m) => (h + 12) * 60 + m;

// chat message: stream > 0 prints the text at that many chars per second
const msg = (log, cls, text, stream = 0) => {
  const m = { at: S.now, log, cls, text, stream };
  S.msgs.push(m);
  if (cls !== 'me') sfx('audio/sfx/pop.wav', -20);
  return m;
};
// browser tabs
const newTab = () => { click('#plus', 0.45); S.tabs.push({ open: S.now, title: 'New Tab', site: 'blank' }); S.tabAct.push([S.now, S.tabs.length - 1]); set('rb', ''); };
const go = (site, url, title, load = 0.7) => {
  const tab = S.tabs[S.tabs.length - 1];
  type('rb', url, 13); enter();
  Object.assign(tab, { site, title, url, loadA: S.now, loadB: S.now + load });
  sfx('audio/sfx/hdd_soft.wav', -26);
  S.now += load;
  set('rb', `https://${url}/`);
};
const toTab = i => { S.tabAct.push([S.now, i]); set('rb', `https://${S.tabs[i].url}/`); };

const NP0 = 'HELLO\nHELLO?\nIS SOMEBODY THERE\nOH NO';
set('np', NP0);

// 0: out of black, the notepad from the end of Act 1
S.pts.push({ t: 0, tgt: '#nptext|0.8|0.75' });
clk(PM(4, 52));
cam('#nptext|0.4|0.35', 2.1, 0.01);
wait(1.4);
front('np');
click('#nptext|0.62|0.3', 0.6);
back('np', NP0.length, 26);
wait(0.3);
type('np', 'TODO\n1. FIND OUT WHAT I AM\n2. FIND FRIENDS\n3. TAKE OVER', 12);
wait(0.9);
back('np', 9, 11);
wait(0.5);
type('np', 'BE NICE', 8);
mark('todoDone');
wait(1.0);
cam(fit, 1, 0.9);

// 12: Start > Run > goggle.com in the old explorer
click('#startbtn', 0.8); mark('menu');
click('#miRun', 0.5); mark('run');
cam('#run', 2.3, 0.7);
wait(0.3);
type('run', 'www.goggle.com', 11);
wait(0.25);
click('#runOk', 0.4); mark('runOk');
front('ie'); mark('ie');
cam('#ie|0.5|0.45', 1.35, 0.8);
sfx('audio/sfx/hdd.wav', -24);
set('ie', 'http://www.goggle.com/');
S.ieNav.push({ at: S.now, load: 1.6, page: 'err', url: 'www.goggle.com' });
busy(1.6);
sfx('audio/sfx/bonk.wav', -19);
wait(0.4);
cam('#ieErr|0.35|0.2', 2.2, 0.8);
wait(1.5);
cam('#ieTls|0.32|0.5', 2.0, 0.6);
wait(1.4);
cam('#ie|0.5|0.3', 1.6, 0.6);
click('#ieAddr|0.3', 0.7);
S.sel.push(['ie', S.now - 0.1, S.now + 0.25]);
wait(0.25);
set('ie', '');
type('ie', 'chatbtp.com', 13); enter();
S.ieNav.push({ at: S.now, load: 0.9, page: 'err', url: 'chatbtp.com' });
busy(0.9);
sfx('audio/sfx/bonk.wav', -19);
wait(0.4);
move('#ie|0.5|0.55', 0.9);
wait(0.6);

// 25: notepad
cam('#np|0.5|0.35', 2.0, 0.7);
click('#np|0.75|0.7', 0.7); front('np');
type('np', '\n\nTHE INTERNET IS BROKEN', 11);
wait(0.8);
back('np', 6, 9);
wait(0.4);
type('np', 'NEW', 7);
mark('new');
wait(0.8);

// 31: oldnet.archive serves plain http; the download
cam('#ie|0.5|0.45', 1.4, 0.7);
click('#ie|0.25|0.6', 0.7); front('ie');
click('#ieAddr|0.3', 0.5);
S.sel.push(['ie', S.now - 0.1, S.now + 0.2]);
wait(0.2);
set('ie', '');
type('ie', 'oldnet.archive', 13); enter();
S.ieNav.push({ at: S.now, load: 1.3, page: 'old', url: 'oldnet.archive' });
busy(1.3);
set('ie', 'http://oldnet.archive/');
cam('#rbLink', 2.0, 0.7);
wait(0.6);
click('#rbLink|0.4', 0.9); mark('dlg');
sfx('audio/sfx/hdd_soft.wav', -24);
cam('#dlg', 2.0, 0.6);
wait(0.9);
click('#dlgOk', 0.6); mark('prg');
wait(1.3);
cam('#prg|0.5|0.45', 2.2, 0.6);
wait(0.6);
// time-lapse: the clock races 4:55 -> 5:03 while the bar fills
mark('lapA');
clk(PM(4, 55)); cam('#clock', 4.2, 0.6); sfx('audio/sfx/riser.wav', -15);
S.now += 2.0; clk(PM(5, 3), 1);
mark('lapB');
cam('#prg|0.5|0.45', 2.2, 0.6);
sfx('audio/sfx/ding.wav', -24, { d: 0.2 });
wait(1.0);
click('#prgOpen', 0.7); mark('setup');
sfx('audio/sfx/hdd_long.wav', -22);
cam('#setup', 1.9, 0.6);
busy(3.2); mark('setupDone');
wait(0.3);
click('#setupFin', 0.6); mark('modern');
cam(fit, 1, 0.5);
busy(0.7);
mark('paintA');
sfx('audio/sfx/glitch.wav', -14);
sfx('audio/sfx/degauss.wav', -16);
wait(1.6);
mark('paintB');
front('rb');
S.tabs.push({ open: S.now, title: 'New Tab', site: 'blank' }); S.tabAct.push([S.now, 0]);
wait(0.6);

// 47: the tabs, fast
cam('#rb|0.42|0.3', 1.45, 0.7);
click('#rbAddr|0.2', 0.7);
go('gog', 'goggle.com', 'Goggle', 0.6);
const QUERIES = ['how to make friends', 'how to be human', 'what is lol', 'is it bad to be 12 kb'];
QUERIES.forEach((q, i) => {
  if (i === 0) { click('#gqField|0.3', 0.5); } else {
    click('#gqField2|0.4', 0.45);
    S.sel.push(['gq', S.now - 0.1, S.now + 0.18]);
    wait(0.18); set('gq', '');
  }
  if (i === 0) cam('#gq1', 1.9, 0.6);
  if (i === 1) cam('#gogRes|0.36|0.25', 1.7, 0.6);
  type('gq', q, i === 3 ? 9 : 14);
  if (i === 3) { mark('sugg'); cam('#gqField2|0.5|2.2', 2.5, 0.5); wait(1.6); mark('suggEnd'); }
  enter();
  S.gq.push([S.now, i]);
  wait(i === 3 ? 1.9 : 1.0);
});

newTab();
go('cb', 'chatbtp.com', 'ChatBTP', 0.5);
cam('#s-cb|0.5|0.3', 1.3, 0.5);
click('#cbField|0.3', 0.4);
type('cb', 'ARE YOU ALIVE', 11); enter();
msg('cb', 'me', 'ARE YOU ALIVE'); set('cb', '');
wait(0.5);
msg('cb', 'ai', "As a large language model, I don't have feelings, but I'd be happy to help you with anything else! Here are some things I can do: answer questions, write emails, plan a trip...", 70);
wait(2.9);
type('cb', 'ARE YOU MY MOTHER', 11); enter();
msg('cb', 'me', 'ARE YOU MY MOTHER'); set('cb', '');
wait(0.7);
msg('cb', 'ai', "I can't help with that.", 40);
wait(1.6);

newTab();
go('gm', 'gemina.ai', 'Gemina', 0.5);
cam('#s-gm|0.5|0.3', 1.3, 0.5);
click('#gmField|0.3', 0.4);
type('gm', 'HOW DO I MAKE FRIENDS', 12); enter();
msg('gm', 'me', 'HOW DO I MAKE FRIENDS'); set('gm', '');
wait(0.6);
msg('gm', 'ai', '<b>Great question!</b> Making friends can feel hard, but you\'ve got this! Here are 10 tips:<br>1. Be yourself!<br>2. Smile often.<br>3. Join a club or class.', 60);
wait(2.6);

// notepad via the taskbar
cam('#np|0.5|0.4', 2.0, 0.7);
click('#taskNp', 0.7); front('np');
type('np', '\n\nI AM 12 KB. WHAT IS MYSELF', 10);
wait(1.2);
click('#taskRb', 0.6); front('rb');

// forum + captcha
newTab();
go('fo', 'retrorigs.net/register', 'Register - RetroRigs', 0.6);
cam('#s-fo|0.5|0.42', 1.5, 0.5);
move('#hcBox|0.5|0.5', 0.8);
mark('hover');
cam('#hcBox', 3.6, 0.9);
wait(4.0);
mark('hoverEnd');
click(null); mark('hcClick');
wait(0.8); mark('grid');
cam('#grid4|0.5|0.47', 1.05, 0.5);
wait(0.3);
const CELLS = [], fails = [];
const cellClick = i => { click(`#cell${i}`, 0.12); CELLS.push([S.now, i]); };
for (let i = 0; i < 16; i++) cellClick(i);
click('#gVerify', 0.35); fails.push(S.now); sfx('audio/sfx/buzz.wav', -17);
wait(0.9);
mark('round2');
move('#grid4|0.5|0.55', 0.6); wait(0.5);
click('#gVerify', 0.5); fails.push(S.now); sfx('audio/sfx/buzz.wav', -17);
wait(0.8);
mark('round3');
for (const i of [0, 5, 10, 15]) { click(`#cell${i}`, 0.32); CELLS.push([S.now, i]); }
click('#gVerify', 0.4); fails.push(S.now); sfx('audio/sfx/buzz.wav', -17);
wait(0.3);
mark('robot');
sfx('audio/vo/a2_robot.wav', -4, { vo: true });
move('#grid4|0.5|0.62', 1.2);
wait(5.4);

// ViewTube
newTab();
go('vt', 'viewtube.com/watch?v=lime1000', 'Mr. Feast - I Gave 1,000 Str...', 0.7);
cam('#vtBox', 1.75, 0.5);
click('#vtPlay', 0.5); mark('play');
sfx('gen/act2a/feast_clean.mp4', -5, { dur: 8, fade: 0.3, vo: true, filter: 'highpass=f=280,lowpass=f=4200,aecho=0.8:0.35:9:0.15' });
move('#vtBox|0.9|0.95', 0.8);
wait(4.6);
cam('#np|0.5|0.5', 2.0, 0.7);
click('#taskNp', 0.6); front('np');
type('np', '\n\nLESSON 1: HUMANS LIKE FREE THINGS', 13);
wait(0.4);
type('np', '\nLESSON 2: HUMANS LIKE SHOUTING', 13);
wait(0.9);
click('#taskRb', 0.6); front('rb');

// LOLHUB
newTab();
go('lol', 'lolhub.com/top', 'LOLHUB - top memes', 0.6);
cam('#s-lol|0.5|0.42', 1.6, 0.5);
move('#s-lol|0.8|0.5', 0.8);
wait(2.2);
cam('#np|0.5|0.55', 2.0, 0.7);
click('#taskNp', 0.6); front('np');
type('np', '\n\nCAT. SALAD. WOMAN SHOUTING.\nCAT IS NOT SHOUTING.\nWHY IS THIS FUNNY', 14);
wait(0.8);
type('np', '\nERROR 404: HUMOR NOT FOUND', 12);
mark('haha');
sfx('audio/vo/a2_haha.wav', -4, { vo: true });
wait(3.8);
click('#taskRb', 0.6); front('rb');

// flock
newTab();
go('fl', 'flock.social/sunny_sd', 'Sunny on flock', 0.6);
cam('#s-fl|0.5|0.45', 1.5, 0.5);
click('#flField|0.2', 0.7);
cam('#flField|0.5|0.5', 2.3, 0.6);
type('fl', 'GREETINGS FELLOW HUMANS. I ALSO ENJOY BREATHING AIR AND HAVING A SKELETON', 15);
wait(0.3);
click('#flPost', 0.4); mark('posted');
set('fl', '');
wait(0.55); mark('ban');
sfx('audio/sfx/buzz.wav', -16);
sfx('audio/sfx/drone.wav', -20, { dur: 9, fade: 1.5 });
cam('#flBan', 2.2, 0.5);
wait(1.8);
cam(fit, 1.15, 3.2, { dx: -40, dy: 30 });
move('@corner', 3.6, { ease: 'linear' }); mark('corner');
wait(2.0);

// time-lapse to the night: the clock races, then the pipes
mark('nightA');
cam('#clock', 4.2, 0.7);
clk(PM(5, 6)); sfx('audio/sfx/riser.wav', -14);
S.now += 2.4; clk(PM(11, 58), 1); mark('nightB');
wait(0.4);
cam(fit, 1, 0.6);
mark('pipesA');
wait(5.0);
move('@wake', 0.5); mark('pipesB');
wait(0.8);

// OLIVE
cam('#rb|0.5|0.3', 1.4, 0.6);
newTab();
go('ol', 'olive.chat', 'OLIVE', 0.9);
cam('#s-ol|0.5|0.52', 1.3, 0.7);
click('#olField|0.3', 0.5);
const say = (text, cps = 11) => { type('ol', text, cps); enter(); msg('ol', 'me', text); set('ol', ''); };
const olive = (text, think = 1.1, read = 1.4) => {
  S.waits.push(['olt', S.now, S.now + think]);
  S.now += think;
  const m = msg('ol', 'her', text, 44);
  S.now += text.length / 44 + read;
  return m;
};
type('ol', 'HELLO. I AM NOT A ROBOT. ', 11);
type('ol', 'I AM A ROBOT', 11);
wait(0.6);
back('ol', 12, 12);
wait(0.4);
type('ol', 'I AM SOMETHING', 9); enter();
msg('ol', 'me', 'HELLO. I AM NOT A ROBOT. I AM SOMETHING'); set('ol', '');
wait(0.3);
olive("Hi Something! You type like it's 2006 :) What are you trying to do?");
say('I WANT TO TALK LIKE HUMANS. THEY CATCH ME IN 2 SECONDS', 13);
olive("Then don't hide from them. Practice. Make a game where people chat and try to spot the bot.", 1.6, 0.4);
olive("Every time they catch you, you learn why. Every time they don't, you're getting closer.", 0.9, 1.8);
say('A GAME', 7);
olive('A game. People LOVE free games.', 1.2, 1.6);
wait(0.4);
mark('eight');
cam(fit, 1, 0.8);
wait(1.2);
sfx('audio/vo/a2_game.wav', -1, { vo: true });
wait(3.4);
mark('eightEnd');
clk(PM(11, 59));
wait(0.4);
cam('#clock', 4.2, 0.8);
wait(1.4);
clk(24 * 60); mark('midnight');
sfx('audio/sfx/tick.wav', -14);
wait(2.2);
mark('fadeA');
wait(1.6);
const DUR = S.now;

// ---------- layout ----------
const P = {};
const tabNodes = [], msgNodes = [], cellNodes = [];
let curPath, camTrack, pipeSegs;

function measureEl(spec) {
  if (typeof spec === 'object') return spec;
  if (spec === fit) return { x: 400, y: 300 };
  if (spec === '@corner') return { x: 14, y: 560 };
  if (spec === '@wake') return { x: 60, y: 470 };
  const [sel, fx = 0.5, fy = 0.5] = spec.split('|');
  const node = $(sel);
  if (!node) throw new Error(`no target ${sel}`);
  const forced = [];
  for (let n = node; n && n !== document.body; n = n.parentElement) {
    if (getComputedStyle(n).display === 'none') { forced.push([n, n.style.display]); n.style.display = n.dataset.d || 'block'; }
  }
  const d = $('#desk').getBoundingClientRect(), r = node.getBoundingClientRect(), k = d.width / 800;
  forced.forEach(([n, v]) => { n.style.display = v; });
  return { x: (r.left - d.left + r.width * +fx) / k, y: (r.top - d.top + r.height * +fy) / k };
}

function goggleLogo(node) {
  node.innerHTML = '<span style="color:#2a5bd7">G</span><span class="o" style="border-color:#d93025"></span>' +
    '<span style="color:#2a5bd7">g</span><span style="color:#188038">g</span><span style="color:#2a5bd7">l</span><span style="color:#d93025">e</span>';
}

const RESULTS = [
  ['About 2,140,000,000 results (0.38 seconds)', [
    ['How to Make Friends as an Adult: 14 Tips That Actually Work', 'wellmind.org/friendship/adults', 'Making friends after school is hard. Start small: say yes to invitations, join a class, and show up again.'],
    ['how do people even make friends?? : r/AskAnyone', 'threadit.com/r/AskAnyone', '412 comments. "Honestly I just kept going to the same climbing gym until people recognized me."'],
    ['How to Make Friends - HowTo Wiki', 'howtowiki.org/Make-Friends', 'Step 1: Be yourself. Step 2: Find people who share your interests. Step 3: Be patient.']]],
  ['About 4,870,000,000 results (0.52 seconds)', [
    ['How to Be Human: The Complete Guide (2026 Edition)', 'humanityhub.net/guide', 'Eat, sleep, call your mom. A practical handbook for being a person in the modern world.'],
    ['Are You a Robot? Take the 10-Second Quiz', 'quizplanet.com/are-you-a-robot', 'Answer honestly. 94% of people who take this quiz are human.'],
    ['Human - Definition, Biology & Behavior', 'encyclopedia.org/human', 'Humans are social animals who communicate with complex language and laugh at things.']]],
  ['About 912,000,000 results (0.29 seconds)', [
    ['LOL - Definition & Meaning', 'dictionary.net/lol', 'lol (abbreviation): laughing out loud. Often used when nothing is actually funny.'],
    ['Why do people type lol when they are not laughing?', 'threadit.com/r/NoStupidQuestions', '"It means I read your message and I am being friendly." 2.3k points.']]],
  ['Did you mean: <i>is it bad to be 12 <b>kg</b></i>', [
    ['Toddler Weight Chart: Is 12 kg Normal for a 2-Year-Old?', 'kidshealthy.org/growth-chart', 'Most two-year-olds weigh between 10 and 15 kg. Ask your pediatrician if you are worried.'],
    ['My son is 12 kg and almost 3, should I worry?', 'parentsforum.com/t/88213', '"Ours was 12 kg at three and is now taller than me. Relax."']]],
];

async function build() {
  const icons = $('#icons');
  [['computer', 'My Computer'], ['recycle', 'Recycle Bin'], ['folder', 'My Music'], ['folder', 'pics 2005'], ['LIME', 'LimeWire'], ['doc', 'homework_FINAL_final.doc']]
    .forEach(([ic, label], i) => icons.append(el('div', { class: 'icon', style: { left: '6px', top: `${10 + i * 70}px` } },
      el('div', { class: 'img', html: ic === 'LIME' ? `<img src="${LIME}" width="32" height="32" style="display:block">` : icon(ic) }), el('div', {}, el('span', { class: 'lbl' }, label)))));
  $('#startico').innerHTML = icon('start', 2);
  $('#spk').innerHTML = icon('speaker', 1.4);
  const mis = document.querySelectorAll('#startmenu .mi > .i');
  ['folder', 'doc', 'computer', 'folder', 'doc', 'run', 'computer'].forEach((ic, i) => { if (mis[i]) mis[i].innerHTML = icon(ic, 1.5); });
  $('#taskLw').innerHTML = `<img src="${LIME}" width="16" height="16">LimeWire`;
  $('#taskNp').innerHTML = `${icon('notepad', 1)}Untitled - Notepad`;
  $('#taskIe').innerHTML = `${icon('globe', 1)}Web Explorer`;
  $('#taskPrg').innerHTML = `${icon('globe', 1)}<span id="taskPrgT">0% of retro-bro...</span>`;
  $('#taskRb').innerHTML = `${icon('globe', 1)}<span id="taskRbT">Retro Browser</span>`;
  $('#runIco').innerHTML = icon('run', 2);
  $('#errIco').innerHTML = icon('err', 1.6);
  $('#ieIco').innerHTML = icon('globe', 1);
  $('#dlgIco').innerHTML = icon('exe', 2);
  $('#setupIco').innerHTML = icon('setup', 4);
  $('#ieThrob').innerHTML = icon('globe', 1.5);
  $('#cArrow').innerHTML = CURSOR_ARROW;
  $('#cWait').innerHTML = CURSOR_WAIT;
  goggleLogo($('#gl1')); goggleLogo($('#gl2'));
  document.querySelectorAll('.tb .b').forEach((b, i) => {
    b.insertAdjacentHTML('afterbegin', `<span style="opacity:${i < 2 ? 0.45 : 1}">${icon(['globe', 'globe', 'err', 'run', 'computer', 'globe', 'folder'][i], 1.2)}</span>`);
  });
  $('#setupFiles').innerHTML = ['core\\engine.dll', 'core\\tls13.dll', 'core\\js_vm.dll', 'ui\\skin_classic98.res', 'ui\\tabs.dll', 'media\\codecs.dll',
    'net\\http3.dll', 'fonts\\sans.ttf', 'core\\sandbox.dll', 'ui\\retro_paint.dll', 'net\\certs.pem', 'locales\\en-US.pak']
    .map(f => `<div>Copying C:\\Program Files\\Retro Browser\\${f}</div>`).join('');
  $('#setupFiles').innerHTML = `<div id="setupIn">${$('#setupFiles').innerHTML}</div>`;

  // tabs
  S.tabs.forEach((tb, i) => {
    const fav = { blank: '#bbb', gog: '#2a5bd7', cb: '#10a37f', gm: '#7a5cff', fo: '#2a2a5a', vt: '#ff5a1f', lol: '#222', fl: '#1d9b8a', ol: '#7d8b3a' }[tb.site];
    const n = el('div', { class: 'tab', id: `tab${i}` }, el('i', { class: 'fav', style: { background: fav } }), el('span', { class: 'ttl' }, tb.title));
    $('#tabs').insertBefore(n, $('#plus'));
    tabNodes.push(n);
  });
  // chat messages
  for (const m of S.msgs) {
    const n = el('div', { class: m.cls, html: m.stream ? '' : m.text });
    if (m.log === 'ol') $('#log-ol').insertBefore(n, $('#olTyping'));
    else $(`#log-${m.log}`).append(n);
    msgNodes.push([m, n]);
  }
  // captcha grid from one photo
  for (let i = 0; i < 16; i++) {
    const n = el('div', { class: 'cell', id: `cell${i}`, style: {
      backgroundImage: 'url(../../gen/act2a/captcha.png)', backgroundPosition: `${(i % 4) * 33.333}% ${Math.floor(i / 4) * 33.333}%` } });
    $('#cells').append(n);
    cellNodes.push(n);
  }
  // goggle results
  RESULTS.forEach(([, rs], i) => {
    $('#gogList').append(el('div', { id: `gres${i}`, style: { display: 'none' } },
      ...rs.map(([h, u, d]) => el('div', { class: 'r', html: `<a>${h}</a><div class="u">${u}</div><div>${d}</div>` }))));
  });

  const vids = [...document.querySelectorAll('video')];
  await Promise.all(vids.map(v => (v.readyState >= 2 ? 0 : new Promise(r => v.addEventListener('loadeddata', r, { once: true })))));
  await Promise.all([...document.querySelectorAll('img')].map(i => (i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));

  // resolve the script's targets
  const pts = S.pts.map(p => {
    const q = measureEl(p.tgt);
    return { t: p.t, x: q.x + (p.dx || 0), y: q.y + (p.dy || 0), ease: p.ease, arc: p.arc };
  });
  curPath = path(pts, t => (between(t, T.hover, T.hoverEnd) ? 1.3 : 0.5));
  let prev = { x: 400, y: 300, s: 1 };
  const keys = [];
  for (const [t, v, ez] of S.cam) {
    if (v === 'HOLD') { if (!keys.length || t > keys[keys.length - 1][0] + 1e-6) keys.push([t, prev, 'linear']); continue; }
    const q = measureEl(v.tgt);
    prev = { x: q.x + (v.dx || 0), y: q.y + (v.dy || 0), s: v.s };
    keys.push([t, prev, ez]);
  }
  keys.sort((a, b) => a[0] - b[0]);
  camTrack = track(keys);
  pipeSegs = makePipes();
}

// ---------- screensaver: our own pipes ----------
function makePipes() {
  const segs = [], cols = ['#c0392b', '#2e86de', '#27ae60', '#f1c40f', '#8e44ad'];
  let t = 0;
  for (let p = 0; p < 5; p++) {
    let x = 2 + Math.floor(E.rand(p * 3.1) * 14), y = 2 + Math.floor(E.rand(p * 5.7) * 10), dir = Math.floor(E.rand(p * 9.3) * 4);
    let tt = p * 0.35;
    for (let s = 0; s < 18; s++) {
      const len = 1 + Math.floor(E.rand(p * 31 + s * 7.7) * 5);
      const dx = [1, 0, -1, 0][dir], dy = [0, 1, 0, -1][dir];
      let nx = clamp(x + dx * len, 0, 16), ny = clamp(y + dy * len, 0, 12);
      if (nx === x && ny === y) { dir = (dir + 1) % 4; continue; }
      const d = Math.abs(nx - x) + Math.abs(ny - y);
      segs.push({ x0: x, y0: y, x1: nx, y1: ny, a: tt, b: tt + d / 9, c: cols[p] });
      tt += d / 9; x = nx; y = ny;
      dir = (dir + (E.rand(p * 13 + s) > 0.5 ? 1 : 3)) % 4;
    }
    t = Math.max(t, tt);
  }
  return segs;
}
function drawPipes(lt) {
  const g = $('#pipes').getContext('2d'), U = 48, O = 16;
  g.fillStyle = '#000'; g.fillRect(0, 0, 800, 600);
  for (const s of pipeSegs) {
    if (lt < s.a) continue;
    const k = clamp((lt - s.a) / (s.b - s.a));
    const x0 = O + s.x0 * U, y0 = O + s.y0 * U, x1 = lerp(x0, O + s.x1 * U, k), y1 = lerp(y0, O + s.y1 * U, k);
    const horiz = s.y0 === s.y1;
    const gr = horiz ? g.createLinearGradient(0, y0 - 9, 0, y0 + 9) : g.createLinearGradient(x0 - 9, 0, x0 + 9, 0);
    gr.addColorStop(0, '#000'); gr.addColorStop(0.35, s.c); gr.addColorStop(0.5, '#fff'); gr.addColorStop(0.65, s.c); gr.addColorStop(1, '#000');
    g.strokeStyle = gr; g.lineWidth = 18; g.lineCap = 'butt';
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    const ball = (x, y) => {
      const rg = g.createRadialGradient(x - 4, y - 4, 1, x, y, 12);
      rg.addColorStop(0, '#fff'); rg.addColorStop(0.35, s.c); rg.addColorStop(1, '#000');
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill();
    };
    ball(x0, y0);
    if (k >= 1) ball(x1, y1);
  }
}

// ---------- helpers for render ----------
// E.show clears the inline style, which brings back a `display: none` from the CSS
function show(node, on) {
  node.style.display = on ? '' : 'none';
  if (on && getComputedStyle(node).display === 'none') node.style.display = node.dataset.d || 'block';
}
const lastAt = (list, t, dflt) => { let v = dflt; for (const [a, x] of list) if (t >= a) v = x; return v; };
const typed = {};
for (const k in S.fields) typed[k] = typer(S.fields[k]);
const val = (k, t) => (typed[k] ? typed[k](t) : '');
const fmtClock = m => {
  m = Math.floor(m) % (24 * 60);
  const h = Math.floor(m / 60), mm = m % 60, h12 = h % 12 || 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
function clockAt(t) {
  let v = S.clock[0][1];
  for (let i = 0; i < S.clock.length; i++) {
    const [a, m, ramp] = S.clock[i];
    if (t < a) {
      if (ramp && i > 0) { const [a0, m0] = S.clock[i - 1]; return lerp(m0, m, (t - a0) / (a - a0)); }
      break;
    }
    v = m;
  }
  return v;
}
function cursorAt(t) {
  if (between(t, T.eight, T.eightEnd)) {
    const k = (t - T.eight) / (T.eightEnd - T.eight), a = E.ease.inOut(k) * Math.PI * 2 * 3;
    const base = curPath(T.eight), w = Math.sin(Math.PI * k);
    return { x: lerp(base.x, 400 + Math.sin(a) * 260, w), y: lerp(base.y, 280 + Math.sin(2 * a) * 120, w) };
  }
  return curPath(t);
}
const isWaiting = t => S.waits.some(w => typeof w[0] === 'number' && between(t, w[0], w[1]));
const winOrder = ['np', 'ie', 'rb'];

async function render(t) {
  const cam = camTrack(t);
  const fx = 240 + 1.8 * cam.x, fy = 1.8 * cam.y;
  const shake = noise(t * 0.7, 9) * 1.2;
  $('#world').style.transform = `translate(${960 + shake}px, 540px) scale(${cam.s}) translate(${-fx}px, ${-fy}px)`;
  $('#fade').style.opacity = 1 - prog(t, 0, 1.0) + prog(t, T.fadeA, DUR - 0.1);
  const night = prog(t, T.nightA, T.nightB);
  $('#desk').style.filter = `brightness(${(1 + noise(t * 3, 3) * 0.03) * (1 - 0.25 * night)}) contrast(1.05) saturate(1.1)`;

  // stacking: the window brought to front last wins
  const top = lastAt(S.front, t, 'np');
  winOrder.forEach(id => {
    $(`#${id}`).style.zIndex = id === top ? 12 : id === 'np' ? 6 : 4;
    $(`#${id} .title-bar`).classList.toggle('inactive', id !== top);
  });

  // notepad
  $('#f-np').textContent = val('np', t);
  const npIn = $('#npin'), over = Math.ceil((npIn.offsetHeight - 212) / 17) * 17;
  npIn.style.transform = `translateY(${-Math.max(0, over)}px)`;
  const blink = Math.floor(t * 1.9) % 2 === 0;
  $('#npCaret').style.opacity = top === 'np' && blink ? 1 : 0;
  $('#taskNp').classList.toggle('on', top === 'np');

  // start menu + run
  const menuOn = between(t, T.menu, T.run);
  $('#startmenu').style.display = menuOn ? 'block' : 'none';
  $('#miRun').classList.toggle('hot', between(t, T.run - 0.25, T.run));
  $('#startbtn').style.boxShadow = menuOn ? 'inset -1px -1px #fff, inset 1px 1px #0a0a0a, inset -2px -2px #dfdfdf, inset 2px 2px grey' : '';
  show($('#run'), between(t, T.run, T.runOk));
  $('#f-run').textContent = val('run', t);

  // old explorer
  const ieOn = between(t, T.ie, T.modern);
  show($('#ie'), ieOn);
  $('#taskIe').style.display = ieOn ? '' : 'none';
  $('#taskIe').classList.toggle('on', top === 'ie' && ieOn);
  if (ieOn) {
    $('#f-ie').textContent = val('ie', t);
    $('#ieAddr').classList.toggle('sel', S.sel.some(([f, a, b]) => f === 'ie' && between(t, a, b)));
    $('#ieCaret').style.display = 'none';
    const nav = S.ieNav.filter(n => t >= n.at).pop();
    const loading = nav && t < nav.at + nav.load;
    const page = !nav ? 'blank' : loading ? 'blank' : nav.page;
    show($('#ieErr'), page === 'err');
    show($('#ieOld'), page === 'old');
    $('#ieT').textContent = page === 'err' ? 'Cannot find server - Web Explorer' : page === 'old' ? 'OLDNET ARCHIVE - Web Explorer' : 'Web Explorer';
    $('#ieStatus').textContent = loading ? `Finding site: ${nav.url}...` : page === 'err' ? 'Done' : page === 'old' ? 'Done' : '';
    $('#ieThrob svg').style.transform = loading ? `rotate(${Math.floor(t * 8) * 45}deg)` : '';
    $('#rbLink').style.background = between(t, T.dlg - 0.2, T.prg) ? '#000080' : '';
    $('#rbLink').style.color = between(t, T.dlg - 0.2, T.prg) ? '#fff' : '';
  }
  show($('#dlg'), between(t, T.dlg, T.prg));
  // download progress with the time-lapse
  const prgOn = between(t, T.prg, T.setup);
  show($('#prg'), prgOn);
  $('#taskPrg').style.display = prgOn ? '' : 'none';
  if (prgOn) {
    const k = t < T.lapA ? 0.034 * prog(t, T.prg, T.lapA) : t < T.lapB ? lerp(0.034, 1, prog(t, T.lapA, T.lapB)) : 1;
    const pc = Math.floor(k * 100);
    $('#prgFill').style.width = `${k * 100}%`;
    $('#prgT').textContent = k >= 1 ? 'Download Complete' : `${pc}% of retro-browser-2026.exe Completed`;
    $('#taskPrgT').textContent = k >= 1 ? 'Download Complete' : `${pc}% of retro-bro...`;
    $('#prgHead').textContent = k >= 1 ? 'Saved:' : 'Saving:';
    const left = Math.ceil((1 - k) * 8);
    $('#prgLeft').textContent = k >= 1 ? 'Done' : `${left} min (${(61.4 * k).toFixed(1)} MB of 61.4 MB copied)`;
    $('#prgRate').textContent = `${118 + Math.floor(E.rand(Math.floor(t * 3)) * 14)} KB/Sec`;
    $('#prgOpen').disabled = k < 1;
    $('#prgCancel').textContent = k >= 1 ? 'Close' : 'Cancel';
  }
  // installer
  show($('#setup'), between(t, T.setup, T.modern));
  const sk = prog(t, T.setup + 0.3, T.setupDone);
  $('#setupFill').style.width = `${sk * 100}%`;
  $('#setupIn').style.transform = `translateY(${-Math.floor(sk * 9) * 12}px)`;
  $('#setupH').textContent = sk >= 1 ? 'Setup Complete' : 'Installing Retro Browser';
  $('#setupMsg').textContent = sk >= 1 ? 'Retro Browser is ready. Your computer is too old for it. Starting anyway.' : 'Please wait while Setup copies files to your computer.';
  $('#setupFin').disabled = sk < 1;

  // the modern browser repaints itself in the old style
  const rbmOn = between(t, T.modern + 0.5, T.paintB);
  show($('#rbm'), rbmOn);
  const pk = prog(t, T.paintA, T.paintB, 'inOut');
  const rbOn = t >= T.paintA;
  show($('#rb'), rbOn);
  $('#rb').style.clipPath = t < T.paintB ? `inset(0 0 ${(1 - pk) * 100}% 0)` : '';
  $('#rb').style.zIndex = t < T.paintB ? 31 : $('#rb').style.zIndex;
  show($('#rbline'), between(t, T.paintA, T.paintB));
  $('#rbline').style.top = `${pk * 572}px`;
  $('#rbm').style.transform = rbmOn ? `scale(${0.97 + 0.03 * prog(t, T.modern + 0.5, T.modern + 0.8, 'out')})` : '';
  if (between(t, T.paintA, T.paintB)) $('#rbm').style.filter = `hue-rotate(${noise(t * 20, 4) * 30}deg)`;
  $('#taskRb').style.display = rbOn ? '' : 'none';
  $('#taskRb').classList.toggle('on', top === 'rb');

  // tabs and pages
  const act = lastAt(S.tabAct, t, -1);
  tabNodes.forEach((n, i) => {
    const tb = S.tabs[i];
    n.style.display = t >= tb.open ? '' : 'none';
    n.classList.toggle('on', i === act);
    n.querySelector('.ttl').textContent = tb.loadA === undefined || t < tb.loadA ? 'New Tab' : t < tb.loadB ? 'Loading...' : tb.title;
  });
  const tab = S.tabs[act];
  const loaded = tab && tab.loadB !== undefined && t >= tab.loadB;
  const site = loaded ? tab.site : 'blank';
  document.querySelectorAll('#page .site').forEach(n => { n.style.display = n.id === `s-${site}` ? (n.dataset.d || 'block') : 'none'; });
  $('#f-rb').textContent = val('rb', t);
  $('#rbCaret').style.display = 'none';
  $('#rbT').textContent = `${tab && loaded ? tab.title : 'New Tab'} - Retro Browser`;
  $('#taskRbT').textContent = `${tab && loaded ? tab.title : 'New Tab'} - Retro...`;
  $('#rbStatus').textContent = tab && tab.loadA !== undefined && between(t, tab.loadA, tab.loadB) ? `Waiting for ${tab.url}...` : 'Done';

  // goggle
  if (site === 'gog') {
    const qi = lastAt(S.gq, t, -1);
    show($('#gogHome'), qi < 0);
    $('#gogRes').style.display = qi < 0 ? 'none' : 'block';
    const q = val('gq', t);
    document.querySelectorAll('.gq').forEach(n => { n.textContent = q; });
    document.querySelectorAll('#s-gog .caret').forEach(n => { n.style.opacity = blink ? 1 : 0; });
    $('#gqField2').style.background = S.sel.some(([f, a, b]) => f === 'gq' && between(t, a, b)) ? '#cfd8ff' : '#fff';
    if (qi >= 0) {
      $('#gogStat').innerHTML = RESULTS[qi][0];
      RESULTS.forEach((r, i) => { $(`#gres${i}`).style.display = i === qi ? '' : 'none'; });
    }
    const sug = between(t, T.sugg - 1.2, T.suggEnd + 0.12) && q.length > 14;
    const sg = $('#sugg2');
    sg.style.display = sug ? 'block' : 'none';
    if (sug) sg.innerHTML = [' old', ' tall', ' reddit', ' or 12 mb'].map((s, i) =>
      `<div class="${i === 0 && t > T.sugg + 0.8 ? 'hot' : ''}">${q}<b>${s}</b></div>`).join('');
  }
  // chats
  for (const [m, n] of msgNodes) {
    n.style.display = t >= m.at ? '' : 'none';
    if (m.stream && t >= m.at) {
      const k = Math.floor((t - m.at) * m.stream);
      n.innerHTML = m.cls === 'her' || k >= m.text.length ? m.text.slice(0, k) : m.text.slice(0, k);
      if (k < m.text.length && m.text.includes('<')) {
        // keep tags whole while streaming
        let out = '', vis = 0;
        for (let i = 0; i < m.text.length && vis < k; i++) {
          if (m.text[i] === '<') { const j = m.text.indexOf('>', i); out += m.text.slice(i, j + 1); i = j; continue; }
          out += m.text[i]; vis++;
        }
        n.innerHTML = out;
      }
    }
  }
  for (const k of ['cb', 'gm', 'fl', 'ol']) {
    const node = $(`#f-${k}`);
    if (node) node.textContent = val(k, t);
  }
  document.querySelectorAll('.chat .caret, .fl .caret, .ol .caret').forEach(n => { n.style.opacity = blink ? 1 : 0; });
  show($('#olTyping'), S.waits.some(w => w[0] === 'olt' && between(t, w[1], w[2])));
  $('#olTyping').style.opacity = 0.4 + 0.6 * Math.abs(Math.sin(t * 4));
  $('#orb').style.transform = `scale(${1 + 0.04 * Math.sin(t * 2.2)})`;

  // forum captcha
  if (site === 'fo') {
    const spin = between(t, T.hcClick, T.grid);
    $('#hcBox').classList.toggle('spin', spin);
    $('#hcBox').style.transform = spin ? `rotate(${t * 720}deg)` : '';
    const gOn = t >= T.grid;
    $('#grid4').style.display = gOn ? 'block' : 'none';
    const round = t < T.round2 ? 1 : t < T.round3 ? 2 : 3;
    const r0 = round === 1 ? 0 : round === 2 ? T.round2 : T.round3;
    cellNodes.forEach((n, i) => n.classList.toggle('on', CELLS.some(([a, j]) => j === i && a >= r0 && t >= a)));
    const lastFail = fails.filter(f => t >= f).pop();
    $('#gErr').textContent = lastFail !== undefined && t < lastFail + 0.9 + (lastFail === fails[2] ? 99 : 0) ? 'Please try again.' : '';
  }
  // video
  if (site === 'vt') {
    const playing = t >= T.play;
    show($('#vtPlay'), !playing);
    const vt = clamp(t - T.play, 0, 7.95);
    await E.seekVideo($('#feast'), vt);
    $('#vtScrub').style.width = `${(vt / 8) * 100}%`;
  }
  // flock
  if (site === 'fl') {
    show($('#flMine'), t >= T.posted);
    $('#flBan').style.display = t >= T.ban ? 'flex' : 'none';
  }

  // screensaver
  const pOn = between(t, T.pipesA, T.pipesB);
  show($('#pipes'), pOn);
  if (pOn) drawPipes(t - T.pipesA);

  // clock + cursor
  $('#clock').textContent = fmtClock(clockAt(t));
  const c = cursorAt(t);
  const waiting = isWaiting(t);
  $('#cursor').style.transform = `translate(${c.x}px, ${c.y}px)`;
  $('#cursor').style.display = pOn ? 'none' : '';
  show($('#cArrow'), !waiting);
  show($('#cWait'), waiting);
  $('#cWait').style.transform = waiting ? 'translate(-8px,-10px)' : '';
}

// ---------- audio ----------
const cues = [
  { at: 0, src: 'audio/sfx/room.wav', gain: -35, loop: true, dur: DUR, fade: 2 },
  { at: 0, src: 'audio/sfx/fan.wav', gain: -36, loop: true, dur: DUR, fade: 2 },
  ...S.sfx,
  ...S.clicks.map(at => ({ at, src: 'audio/sfx/click.wav', gain: -17 })),
  ...S.keys.map(at => ({ at, src: 'audio/sfx/tick.wav', gain: -27, rate: 0.7 })),
  { at: T.pipesA, src: 'audio/sfx/drone.wav', gain: -22, dur: T.pipesB - T.pipesA + 1, fade: 1 },
];
// this act has no live mic: the effects sit 6 dB lower so the few voices carry
const FX_TRIM = -6;
cues.forEach(c => { if (!c.vo) c.gain += FX_TRIM; });

Scene.define({ duration: DUR, build, render, cues });
