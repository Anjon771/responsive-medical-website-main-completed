// The conversation. Each step: say (the big line), more (small text), pic, and answers [label, next step].
const $ = (id) => document.getElementById(id);
const STEPS = {
  start: { say: "Hello. What brings you here?", more: "Answer a few questions and you'll leave with an appointment. It takes about a minute.", pic: "doctor", go: [["I hurt something", "hurt"], ["I feel ill", "ill"], ["I need a vaccine", "shot"], ["It's an emergency", "red"]] },
  hurt: { say: "Can you still move it?", more: "Think of a wrist, an ankle, a shoulder.", pic: "xray", go: [["Yes, but it's sore", "sore"], ["Barely", "bone"], ["No, and it looks wrong", "red"]] },
  sore: { say: "That's often a sprain.", more: "Rest it and keep it raised until we see you. A general doctor can check it and send you for a picture if you need one.", pic: "talk", with: "General doctor", go: [["Find me a time", "time"]] },
  bone: { say: "Then let's take a picture of it.", more: "The bone specialist has an X-ray next door, so it's one visit. Don't put weight on it before then.", pic: "xray", with: "Bone specialist and X-ray", go: [["Find me a time", "time"]] },
  ill: { say: "How long has it been?", more: "Fever, cough, stomach, or just not yourself.", pic: "talk", go: [["Since today", "wait"], ["A few days", "doc"], ["Weeks", "doc"], ["I can't breathe well", "red"]] },
  wait: { say: "It may pass by itself.", more: "Drink water, sleep, and see how tomorrow looks. If it gets worse, or you're worried, come in. For a baby or an older person, don't wait.", pic: "doctor", with: "General doctor", go: [["I'd still like to come", "time"], ["I'll wait a day", "bye"]] },
  doc: { say: "Long enough. Come and see us.", more: "Write down when it started and what you've taken. That saves ten minutes in the room.", pic: "talk", with: "General doctor", go: [["Find me a time", "time"]] },
  shot: { say: "Shall we come to you?", more: "A nurse can bring the vaccine to your door, cold box and all.", pic: "needle", go: [["Yes, come to me", "home"], ["I'll come in", "inn"]] },
  home: { say: "Good. Wear short sleeves.", more: "The nurse stays fifteen minutes after, to be sure you feel fine.", pic: "needle", with: "Nurse, home visit", go: [["Find me a time", "time"]] },
  inn: { say: "Good. Bring your vaccine card.", more: "No card? Come anyway and we'll start a new one.", pic: "needle", with: "Nurse, vaccine room", go: [["Find me a time", "time"]] },
  red: { say: "Stop here and call for help.", alert: "Call your local emergency number now, or go to the nearest emergency room. In many countries it's 112, 911 or 999. Don't wait for an appointment.", pic: "theatre", go: [["It's not that serious", "start"]] },
  time: { say: "When suits you?", pic: "doctor", times: true },
  name: { say: "Who should we expect?", pic: "doctor", form: true },
  done: { say: "See you then.", pic: "doctor", slip: true, go: [["Start again", "start"]] },
  bye: { say: "Sleep well.", more: "You know where to find us.", pic: "doctor", go: [["Start again", "start"]] },
};
let visit = {}, path = [];
const add = (cls, html) => { const d = document.createElement(cls === "q" ? "h2" : "div"); d.className = cls; d.innerHTML = html; $("talk").append(d); return d; };
const safe = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const slots = () => {
  const out = [], d = new Date();
  while (out.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 === 0) continue; const day = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }); out.push(`${day}, 9:20`, `${day}, 15:40`); }
  return out;
};
const show = (key, first) => {
  const s = STEPS[key];
  if (key === "start") { visit = {}; path = []; $("talk").textContent = ""; }
  [...$("talk").children].forEach((x) => x.classList.add("old"));
  if (s.with) visit.with = s.with;
  path.push(key);
  const q = add("q", s.say); q.tabIndex = -1;
  if (s.more) add("t", s.more);
  if (s.alert) add("red", s.alert);
  if (s.slip) add("slip", `<h2>Your appointment</h2><dl><dt>For</dt><dd>${safe(visit.name)}</dd><dt>With</dt><dd>${visit.with}</dd><dt>When</dt><dd>${visit.when}</dd><dt>Bring</dt><dd>ID and a list of your medicines</dd></dl><p style="margin-top:12px">This is a demo, so nothing was booked.</p>`);
  for (const p of $("pics").children) p.classList.toggle("on", p.dataset.p === s.pic);
  const go = s.times ? slots().map((t) => [t, "name"]) : s.go || [];
  if (s.form) {
    $("ans").innerHTML = '<form><label for="nm">Your name</label><input id="nm" autocomplete="name" maxlength="40" required><button>That\'s me</button></form>';
    $("ans").firstChild.onsubmit = (e) => { e.preventDefault(); visit.name = $("nm").value.trim(); if (visit.name) say(visit.name, "done"); };
  } else {
    $("ans").innerHTML = go.map(([t, k], n) => `<button type="button" data-k="${k}" class="${k === "red" ? "no" : ""}" style="--n:${n}">${t}</button>`).join("") + (path.length > 1 && !s.slip && key !== "red" && key !== "bye" ? `<button type="button" class="back" data-k="start" style="--n:${go.length}">Start again</button>` : "");
  }
  $("talk").scrollTo({ top: 1e6, behavior: first ? "instant" : "smooth" });
  if (!first) (s.form ? $("nm") : $("ans").querySelector("button"))?.focus({ preventScroll: true });
};
const say = (text, next) => { if (next === "name") visit.when = text; if (next !== "start") add("me", safe(text)); show(next); };
$("ans").onclick = (e) => { const b = e.target.closest("button[data-k]"); if (b) say(b.textContent, b.dataset.k); };
show("start", true);
