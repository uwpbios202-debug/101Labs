// Steps, answers and saving for the three Pseudoscience exercises.
// Page parts: <main data-case="name">, .step sections, .ask questions (.option + .feedback), #reflect, #finish.
(() => {
const main = document.querySelector('main[data-case]'), KEY = 'bios101.case-' + main.dataset.case + '.v1';
const $ = id => document.getElementById(id), all = (q, el = main) => [...el.querySelectorAll(q)];
const steps = all('.step'), fields = all('textarea').filter(f => f.id !== 'mastered'), asks = all('.ask');
const last = steps.length - 1, reflects = i => 'reflect' in steps[i].dataset;
const fresh = () => ({ at: 0, far: 0, view: 'step', text: {}, pick: {}, learned: {} });
let s = fresh();
try { s = Object.assign(s, JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* nothing saved */ }
if (!steps[s.at]) s = fresh();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* works without saving */ } };

const picks = steps.length > 1 ? steps.map((x, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = i || '👁'; b.setAttribute('aria-label', 'Step ' + i + ': ' + x.querySelector('h2').textContent);
    b.onclick = () => go(i, 'step'); $('steps').append(b); return b;
}) : [];

function paint() {
    const { at, view } = s, open = [];
    steps.forEach((x, i) => { x.hidden = view !== 'step' || i !== at; });
    $('reflect').hidden = view !== 'reflect'; $('finish').hidden = view !== 'finish'; $('nav').hidden = view === 'finish';
    picks.forEach((b, i) => {
        b.disabled = i > s.far; b.classList.toggle('done', i < s.far || view === 'finish');
        if (view !== 'finish' && i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    asks.forEach((a, n) => {
        const k = s.pick[n], right = a.dataset.right;
        all('.option', a).forEach(o => {
            o.setAttribute('aria-pressed', o.dataset.k === k);
            o.classList.toggle('right', !!k && o.dataset.k === right); o.classList.toggle('wrong', o.dataset.k === k && k !== right);
        });
        all('.feedback', a).forEach(f => { f.hidden = !k || (k === right ? f.dataset.for !== 'right' : f.dataset.for !== k && f.dataset.for !== 'wrong'); });
        if (!k && steps[at].contains(a)) open.push(a);
    });
    // The next question card appears when the one before it is answered
    let ready = true;
    all('.card', steps[at]).forEach(c => { c.hidden = !ready; if (all('.ask', c).some(a => open.includes(a))) ready = false; });
    if (view === 'reflect') { $('reflect-name').textContent = steps[at].querySelector('h2').textContent; $('mastered').placeholder = steps[at].dataset.reflect; $('mastered').value = s.learned[at] || ''; }
    const next = $('nav').querySelector('[data-go=next]'), back = $('nav').querySelector('[data-go=back]');
    back.hidden = view === 'step' && !at; back.textContent = view === 'reflect' ? '← Back to the step' : '← Previous';
    next.disabled = view === 'step' && open.length > 0; next.hidden = next.disabled;
    next.textContent = view === 'step' && reflects(at) ? 'Show Reflection →' : at === last ? 'Complete Investigation' : 'Next step →';
    $('wait').textContent = next.disabled ? 'Answer the question to go on.' : '';
}
function go(at, view) {
    s.at = at; s.view = view; s.far = Math.max(s.far, at); save(); paint(); scrollTo(0, 0);
    const h = (view === 'step' ? steps[at] : $(view)).querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true });
}
asks.forEach((a, n) => all('.option', a).forEach(o => { o.onclick = () => { s.pick[n] = o.dataset.k; save(); paint(); }; }));
fields.forEach((f, n) => { f.value = s.text[n] || ''; f.oninput = () => { s.text[n] = f.value; save(); }; });
$('mastered').oninput = e => { s.learned[s.at] = e.target.value; save(); };
$('nav').querySelector('[data-go=next]').onclick = () => {
    if (s.view === 'step' && reflects(s.at)) go(s.at, 'reflect'); else if (s.at === last) go(last, 'finish'); else go(s.at + 1, 'step');
};
$('nav').querySelector('[data-go=back]').onclick = () => go(s.view === 'reflect' ? s.at : s.at - 1, 'step');

// Undo after Start over: only in memory, the next student must not find it
function offerUndo(gone) {
    let u = $('undoRestart');
    if (!u) { u = document.createElement('button'); u.type = 'button'; u.id = 'undoRestart'; u.className = 'plain'; u.textContent = '↶ Undo: bring my answers back'; $('nav').before(u); }
    u.onclick = () => { s = JSON.parse(gone); fields.forEach((f, n) => { f.value = s.text[n] || ''; }); u.remove(); go(s.at, s.view); };
}
// Start over erases typed answers, so it asks once more on the button itself
all('[data-restart]').forEach(b => {
    const label = b.textContent; let timer;
    b.onclick = () => {
        clearTimeout(timer);
        if (b.textContent === label) { b.textContent = 'Erase my answers?'; timer = setTimeout(() => { b.textContent = label; }, 4000); return; }
        b.textContent = label; offerUndo(JSON.stringify(s)); s = fresh(); fields.forEach(f => { f.value = ''; }); go(0, 'step');
    };
});
// Phone: one box open at a time to start. Computer: everything open, side by side (claims stay closed: guess first)
const wide = matchMedia('(min-width: 900px)').matches;
all('.more').forEach(m => all('details', m).forEach((d, i) => { d.open = !('guess' in m.dataset) && (wide || !i); }));
paint();
})();
