// @furki rank=20 core
// @furki export=MODECLASS,modeClass,request,modeKeep,modeBack,SCARED,RESUMES,RESUMEOK
// furki — MANIFEST-AI AI-F3 (§4.2; D101, OWN): the people's modes in one table of classes and request(), the way a module asks to change a
// person's mode. Classes: 0 the background (walk, cross, idle; the roles), 1 an activity (the bus queue, the ice-cream queue, the busker's
// audience, a chat …), 2 a social reaction (gawking, grabbing coins, the robbed driver's chase …), 3 a threat (panic, dodge, flee), 4 the body
// (down, carried, swimming), 5 the end (burning, dead, gone). F3a: a request applies at once, in the step's order — the last writer wins, as
// before, so the traces stay. F3b (W.ai2 — the town, the estate with ?ai2=1): an explosion breaks into every class ≤ 2 of a civilian (not an
// officer, the courier, the ferry's crew, a rider on a scooter); what it broke into stays on the person's stack and comes back when the
// fright is over, if it can still go on (the stop is there, the van still sells, the busker still plays), else the walk; someone in a
// threat or on the ground is not pulled into a lower class by a request.
const MODECLASS = { walk: 0, cross: 0, idle: 0, footy: 0, cop: 0, courier: 0, rival: 0, busk: 0, crewman: 0,
  busWait: 1, board: 1, alight: 1, ice: 1, listen: 1, tip: 1, chat: 1, ferry: 1, leash: 1, gather: 1, sit: 1, couple: 0, gawk: 2, grab: 2, rage: 2, chase: 2, back: 2, brawl: 2,
  fest: 1, dodge: 3, flee: 3, panic: 3, hurry: 3, cower: 3, down: 4, carried: 4, swim: 4, burning: 5, dead: 5, gone: 5 };
const modeClass = (m) => MODECLASS[m] ?? 0;
const SCARED = new Set(['walk', 'cross', 'idle', 'footy', 'busWait', 'ice', 'listen', 'tip', 'chat', 'gawk', 'grab', 'gather', 'sit', 'couple', 'fest']);   // F3b: whom a blast breaks into
const RESUMES = new Set(['busWait', 'ice', 'listen', 'tip', 'footy', 'fest']);   // and what comes back after the fright
const RESUMEOK = {};   // M7 (D641): a mode of a later module that comes back — mode → (W, p) → can it go on (ludzie.js: the cyclist's bike)
function request(W, p, mode) {   // → true when p takes the mode (F3a: always — as a plain write)
  if (W.ai2 && modeClass(p.mode) >= 3 && modeClass(p.mode) <= 4 && modeClass(mode) < modeClass(p.mode)) return false;
  p.mode = mode; return true; }
function modeEnd(W, p, mode) { p.mode = mode; return true; }   // a mode's own module ends it (zjezdzalnia.js: the slide, the body's class, → the walk or a swimmer): a plain write, never refused —
// request() keeps a threat or the body from being pulled into a lower class by another module, not their own end
function modeKeep(W, p) {   // F3b: a blast breaks in — what p was doing goes on its stack (one deep: a second blast keeps the first)
  if (W.ai2 && RESUMES.has(p.mode) && !(p.stack && p.stack.length)) p.stack = [{ m: p.mode, t: p.timer ?? null }]; }
function modeBack(W, p) {   // F3b: the fright is over — back to what it broke into, if that can still go on
  const s = W.ai2 && p.stack && p.stack.pop(); if (!s) return false; p.stack = null;
  const ok = s.m === 'busWait' ? !!(W.stops && W.stops[p.stop]) : s.m === 'ice' ? !!(p.van && W.veh.includes(p.van) && p.van.state !== 'wreck')
    : s.m === 'listen' || s.m === 'tip' ? !!(W.busker && W.busker.state === 'play' && W.busker.p.mode === 'busk')
    : s.m === 'footy' ? !!(W.footy && p.home) : s.m === 'fest' ? typeof festOf === 'function' && !!festOf(W, p) : RESUMEOK[s.m] ? !!RESUMEOK[s.m](W, p) : false;   // (Z236 C2: the festival still on)
  if (!ok) return false; p.mode = s.m; if (s.t != null) p.timer = s.t; return true; }
