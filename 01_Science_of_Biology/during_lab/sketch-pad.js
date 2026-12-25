// A lab sketch pad for tablets, phones and computers.
// Pencil and crayon (stylus pressure, resting palm ignored), oval, arrow and bracket that ask for their
// label, typed labels, move, eraser, undo, redo and a full screen view.
// The drawing is kept as a list of things on a 600 x 360 sheet, so it looks the same on every screen.
// Use: const pad = SketchPad(document.getElementById('box'), { onChange });
//      pad.data() to save, pad.load(data, oldPicture) to bring back, pad.labels() and pad.has('bracket') to check.
(function () {
    const W = 600, H = 360;
    const GREENS = [['#016836', 'Green'], ['#000000', 'Black'], ['#105877', 'Blue'], ['#B07800', 'Gold'], ['#A4243B', 'Red']];
    const TOOLS = [['pencil', '✏️ Pencil'], ['crayon', '🖍️ Crayon'], ['oval', '⬭ Oval'], ['arrow', '➔ Arrow'], ['bracket', '⎴ Bracket'], ['label', 'Aa Label'], ['move', '✥ Move'], ['eraser', '⌫ Eraser']];
    const HINTS = {
        pencil: 'Draw what you see. Use clean, single lines.',
        crayon: 'Color in with light strokes.',
        oval: 'Drag corner to corner to make a cell shape.',
        arrow: 'Start ON the part. Drag out to empty space. Then type its name.',
        bracket: 'Drag from one end to the other. Then type the name.',
        label: 'Tap the picture, type the name, press Enter. Tap a name to change it.',
        move: 'Drag any line, shape or name to a new place.',
        eraser: 'Tap or rub across anything to remove it.'
    };
    const TWO_POINT = ['oval', 'arrow', 'bracket'];
    const css = `.sp{margin:4px 0}
.sp-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 6px}
.sp .sp-bar button{min-height:44px!important;margin:0!important;padding:4px 10px!important;border:2px solid #00502f!important;border-radius:8px;background:#fff;color:#000;font:inherit;font-weight:600;cursor:pointer}
.sp .sp-bar button[aria-pressed="true"]{background:#00502f;color:#fff}
.sp .sp-bar button:disabled{border-color:#8a8a8a!important;cursor:default;text-decoration:line-through}
.sp .sp-bar button.sp-color{width:44px;height:44px;padding:0!important;border-radius:50%;border-color:#CCC!important}
.sp .sp-bar button.sp-color[aria-pressed="true"]{background-clip:border-box;border:3px solid #000!important;box-shadow:inset 0 0 0 3px #fff}
.sp-gap{width:8px}
.sp .sp-hint{margin:0 0 4px;font-weight:600}
.sp-sheet{position:relative;max-width:900px}
.sp-sheet canvas{display:block;width:100%;aspect-ratio:${W}/${H};background:#fff;border:2px solid #6b8f7a;border-radius:6px;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.sp-sheet input{position:absolute;width:13em!important;max-width:80%;margin:0!important;padding:4px 6px!important;border:2px solid #00502f!important;border-radius:4px;font-size:16px!important;background:#fff;color:#000}
.sp.big{position:fixed;inset:0;z-index:2000;background:#EFECE2;margin:0;padding:8px;overflow:auto}
.sp.big .sp-sheet{max-width:min(100%, calc((100vh - 190px) * ${W / H}));margin:0 auto}
html.sp-open{overflow:hidden}
@media print{.sp-bar,.sp-hint{display:none}}`;

    window.SketchPad = function (box, opts) {
        const onChange = (opts && opts.onChange) || function () {};
        const COLORS = (opts && opts.colors) || GREENS;
        let items = [], base = null, past = [], future = [], tool = 'pencil', color = COLORS[0][0];
        let live = null, typing = null, drag = null, pointer = null, penSeen = false;

        document.head.insertAdjacentHTML('beforeend', '<style>' + css + '</style>');
        box.classList.add('sp');
        const button = t => `<button type="button" data-tool="${t[0]}">${t[1]}</button>`;
        box.innerHTML = '<div class="sp-bar" role="group" aria-label="Drawing tools">' + TOOLS.map(button).join('') + '</div>' +
            '<div class="sp-bar" role="group" aria-label="Colors and actions">' +
            COLORS.map(c => `<button type="button" class="sp-color color-btn" data-color="${c[0]}" style="background-color:${c[0]}" aria-label="${c[1]}"></button>`).join('') +
            '<span class="sp-gap"></span><button type="button" data-act="undo">↶ Undo</button><button type="button" data-act="redo">↷ Redo</button>' +
            '<button type="button" data-act="clear" id="clearCanvas">Clear</button><button type="button" data-act="big">⛶ Full screen</button></div>' +
            '<p class="sp-hint" role="status"></p>' +
            `<div class="sp-sheet"><canvas id="sketchCanvas" aria-label="Your sketch"></canvas></div>`;
        const canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d'), sheet = box.querySelector('.sp-sheet');
        const baseImg = new Image();
        baseImg.onload = () => draw();

        const shown = () => canvas.clientWidth || W;
        // words stay at least 16px on the screen, however small the sheet is shown
        const fontSize = () => Math.max(16, 16 * W / shown());
        const font = () => `600 ${fontSize()}px system-ui, sans-serif`;
        function labelBox(c, it) {
            c.font = font();
            const w = c.measureText(it.text).width, h = fontSize() * 1.3;
            return { x: Math.max(2, Math.min(it.x, W - w - 2)), y: Math.max(h / 2, Math.min(it.y, H - h / 2)), w, h };
        }

        // a smooth line through the points
        function curve(c, pts, dx, dy) {
            c.beginPath();
            c.moveTo(pts[0][0] + dx, pts[0][1] + dy);
            for (let i = 1; i < pts.length - 1; i++)
                c.quadraticCurveTo(pts[i][0] + dx, pts[i][1] + dy, (pts[i][0] + pts[i + 1][0]) / 2 + dx, (pts[i][1] + pts[i + 1][1]) / 2 + dy);
            const last = pts[pts.length - 1];
            c.lineTo(last[0] + dx + .1, last[1] + dy);
            c.stroke();
        }
        const line = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => c.lineTo(p[0], p[1])); c.stroke(); };
        function paint(c, it) {
            c.strokeStyle = c.fillStyle = it.color;
            c.lineCap = c.lineJoin = 'round';
            c.globalAlpha = 1;
            c.lineWidth = 2.5;
            if (it.type === 'pencil') {
                if (it.pts.length > 1 && it.pts[0].length > 2) {   // a stylus: press harder, darker and wider
                    for (let i = 1; i < it.pts.length; i++) { c.lineWidth = 1 + 4 * it.pts[i][2]; line(c, [it.pts[i - 1], it.pts[i]]); }
                } else curve(c, it.pts, 0, 0);
            } else if (it.type === 'crayon') {   // a few faint strokes side by side look waxy
                c.globalAlpha = .28; c.lineWidth = 6;
                [[0, 0], [3, 2], [-3, 1], [1, -3], [-1, 3]].forEach(o => curve(c, it.pts, o[0], o[1]));
                c.globalAlpha = 1;
            } else if (it.type === 'label') {
                const b = labelBox(c, it);
                c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(b.x - 2, b.y - b.h / 2, b.w + 4, b.h);
                c.fillStyle = it.color; c.textBaseline = 'middle'; c.fillText(it.text, b.x, b.y);
            } else {
                const [a, b] = it.pts;
                if (it.type === 'oval') {
                    c.beginPath();
                    c.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, 0, 0, Math.PI * 2);
                    c.stroke();
                } else if (it.type === 'arrow') {   // the head is at a, on the part
                    const ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
                    line(c, [a, b]);
                    line(c, [[a[0] - 14 * Math.cos(ang - .45), a[1] - 14 * Math.sin(ang - .45)], a, [a[0] - 14 * Math.cos(ang + .45), a[1] - 14 * Math.sin(ang + .45)]]);
                } else {   // bracket: a bar with a short leg at each end
                    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang) * 12, ny = Math.cos(ang) * 12;
                    line(c, [[a[0] + nx, a[1] + ny], a, b, [b[0] + nx, b[1] + ny]]);
                }
            }
        }
        function render(c) {
            c.globalAlpha = 1;
            c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
            if (base && baseImg.complete && baseImg.naturalWidth) c.drawImage(baseImg, 0, 0, W, H);
            items.forEach(it => paint(c, it));
        }
        function draw() {
            const dpr = window.devicePixelRatio || 1, w = Math.round(shown() * dpr), h = Math.round(w * H / W);
            if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }   // sharp on any screen
            ctx.setTransform(w / W, 0, 0, h / H, 0, 0);
            render(ctx);
            if (live) paint(ctx, live);
        }
        function mark() {
            box.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === tool));
            box.querySelectorAll('[data-color]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.color === color); b.classList.toggle('active', b.dataset.color === color); });
            box.querySelector('[data-act="undo"]').disabled = !past.length;
            box.querySelector('[data-act="redo"]').disabled = !future.length;
            box.querySelector('.sp-hint').textContent = HINTS[tool];
        }
        const snap = () => ({ items: JSON.parse(JSON.stringify(items)), base });
        const keep = before => { past.push(before || snap()); if (past.length > 60) past.shift(); future = []; };
        const changed = () => { draw(); mark(); onChange(); };
        function step(from, to) {
            if (!from.length) return;
            to.push(snap());
            const was = from.pop();
            items = was.items; base = was.base;
            if (base) baseImg.src = base;
            changed();
        }

        const at = e => {
            const r = canvas.getBoundingClientRect(), edge = canvas.clientLeft;
            return [Math.round((e.clientX - r.left - edge) * W / canvas.clientWidth), Math.round((e.clientY - r.top - edge) * H / canvas.clientHeight)];
        };
        const stroke = e => e.pointerType === 'pen' && e.pressure ? [...at(e), Math.round(e.pressure * 100) / 100] : at(e);
        function near(p, a, b) {   // how far a point is from the line a to b
            const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
            return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
        }
        function touches(it, p) {
            const reach = 14 * Math.max(1, W / shown() * .8);
            if (it.type === 'label') { const b = labelBox(ctx, it); return p[0] >= b.x - 6 && p[0] <= b.x + b.w + 6 && Math.abs(p[1] - b.y) <= b.h / 2 + 6; }
            if (it.type === 'oval') {
                const [a, b] = it.pts, rx = Math.abs(b[0] - a[0]) / 2 || 1, ry = Math.abs(b[1] - a[1]) / 2 || 1;
                return Math.abs(Math.hypot((p[0] - (a[0] + b[0]) / 2) / rx, (p[1] - (a[1] + b[1]) / 2) / ry) - 1) * Math.min(rx, ry) <= reach;
            }
            return it.pts.some((q, k) => near(p, q, it.pts[k + 1] || q) <= reach);
        }
        const hit = p => { for (let i = items.length - 1; i >= 0; i--) if (touches(items[i], p)) return i; return -1; };

        function closeInput(save) {
            if (!typing) return;
            const { el, p, old, ink } = typing, text = el.value.trim();
            typing = null;
            el.remove();
            if (!save || text === (old ? old.text : '')) return draw();
            keep();
            if (old) { if (text) old.text = text; else items.splice(items.indexOf(old), 1); }
            else items.push({ type: 'label', x: p[0], y: p[1], text, color: ink });
            changed();
        }
        function openInput(p, old) {
            const el = document.createElement('input');
            el.type = 'text'; el.maxLength = 40; el.setAttribute('aria-label', 'Name this part'); el.placeholder = 'Name this part'; el.value = old ? old.text : '';
            el.autocapitalize = 'off';
            sheet.appendChild(el);
            const k = canvas.clientWidth / W;
            el.style.left = Math.max(0, Math.min(p[0] * k, canvas.clientWidth - el.offsetWidth)) + 'px';
            el.style.top = Math.max(0, Math.min(p[1] * k - el.offsetHeight / 2, canvas.clientHeight - el.offsetHeight)) + 'px';
            typing = { el, p, old, ink: color };
            el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); closeInput(true); } if (e.key === 'Escape') { e.stopPropagation(); closeInput(false); } });
            el.addEventListener('blur', () => closeInput(true));
            el.addEventListener('input', e => e.stopPropagation());
            el.focus();
        }
        function erase(p) {
            const i = hit(p);
            if (i < 0) return;
            if (!drag.saved) { keep(); drag.saved = true; }
            items.splice(i, 1);
            changed();
        }

        canvas.addEventListener('pointerdown', e => {
            if (e.pointerType === 'pen') penSeen = true;
            // with a stylus in use, a hand resting on the screen draws nothing
            if ((penSeen && e.pointerType === 'touch') || pointer !== null) return;
            if (typing) { e.preventDefault(); return closeInput(true); }
            if (tool === 'label') return;   // opens on the click, so the tablet keyboard comes up
            e.preventDefault();
            pointer = e.pointerId;
            try { canvas.setPointerCapture(pointer); } catch (err) { /* the stroke still works */ }
            const p = at(e);
            if (tool === 'eraser') { drag = {}; erase(p); }
            else if (tool === 'move') { const i = hit(p); if (i >= 0) drag = { it: items[i], from: p, before: snap(), was: JSON.parse(JSON.stringify(items[i])) }; }
            else { live = { type: tool, color, pts: TWO_POINT.includes(tool) ? [p, p] : [stroke(e)] }; draw(); }
        });
        canvas.addEventListener('pointermove', e => {
            if (e.pointerId !== pointer) return;
            if (live) {
                if (TWO_POINT.includes(live.type)) live.pts[1] = at(e);
                else (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(m => live.pts.push(stroke(m)));
                draw();
            } else if (drag && tool === 'eraser') erase(at(e));
            else if (drag) {
                const p = at(e), dx = p[0] - drag.from[0], dy = p[1] - drag.from[1];
                drag.moved = drag.moved || Math.hypot(dx, dy) > 3;
                if (!drag.moved) return;
                if (drag.it.type === 'label') { drag.it.x = drag.was.x + dx; drag.it.y = drag.was.y + dy; }
                else drag.it.pts = drag.was.pts.map(q => [q[0] + dx, q[1] + dy, ...q.slice(2)]);
                draw();
            }
        });
        const end = e => {
            if (e.pointerId !== pointer) return;
            pointer = null;
            if (drag && drag.moved) { keep(drag.before); changed(); }
            drag = null;
            if (!live) return;
            const it = live;
            live = null;
            const two = TWO_POINT.includes(it.type);
            if (two && Math.hypot(it.pts[1][0] - it.pts[0][0], it.pts[1][1] - it.pts[0][1]) < 15) return draw();
            keep(); items.push(it); changed();
            // an arrow or bracket asks for its name right away
            if (e.type === 'pointerup' && it.type === 'arrow') openInput(it.pts[1]);
            if (e.type === 'pointerup' && it.type === 'bracket') openInput([(it.pts[0][0] + it.pts[1][0]) / 2 - 40, (it.pts[0][1] + it.pts[1][1]) / 2 - fontSize() * 1.2]);
        };
        canvas.addEventListener('pointerup', end);
        canvas.addEventListener('pointercancel', end);
        canvas.addEventListener('click', e => {
            if (tool !== 'label' || typing) return;
            const p = at(e), i = hit(p), old = i >= 0 && items[i].type === 'label' ? items[i] : null;
            openInput(old ? [old.x, old.y] : p, old);
        });

        function full(on) {
            box.classList.toggle('big', on);
            document.documentElement.classList.toggle('sp-open', on);
            box.querySelector('[data-act="big"]').textContent = on ? '✓ Done' : '⛶ Full screen';
            draw();
        }
        // A finger or stylus acts when it lifts: right after a quick stroke the browser can swallow the click
        let lifted = null;
        box.addEventListener('pointerup', e => {
            const b = e.target.closest('.sp-bar button');
            if (!b || e.pointerType === 'mouse' || b.disabled) return;
            lifted = { b, at: Date.now() };
            press(b);
        });
        box.addEventListener('click', e => {
            const b = e.target.closest('button');
            if (!b) return;
            if (lifted && lifted.b === b && Date.now() - lifted.at < 700) { lifted = null; return; }
            press(b);
        });
        function press(b) {
            closeInput(true);
            const d = b.dataset;
            if (d.tool) tool = d.tool;
            if (d.color) { color = d.color; if (tool === 'eraser' || tool === 'move') tool = 'pencil'; }
            if (d.act === 'undo') step(past, future);
            if (d.act === 'redo') step(future, past);
            if (d.act === 'clear' && (items.length || base)) { keep(); items = []; base = null; changed(); }   // Undo brings it back
            if (d.act === 'big') full(!box.classList.contains('big'));
            mark();
        }
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('big')) full(false); });
        window.addEventListener('beforeprint', () => full(false));
        window.addEventListener('resize', draw);
        if (window.ResizeObserver) new ResizeObserver(draw).observe(canvas);
        mark(); draw();

        return {
            data: () => ({ items, base }),
            load(data, oldPicture) {
                items = (data && data.items) || [];
                base = data ? data.base : oldPicture || null;   // a sketch saved before these tools stays as the background
                if (base) baseImg.src = base;
                draw();
            },
            labels: () => items.filter(i => i.type === 'label').map(i => i.text),
            has: type => items.some(i => i.type === type),
            // a photo as the background (null takes it away). same: the photo already there, only turned or bigger, so Undo skips it
            photo(src, same) {
                if (!same) { keep(); if (src) tool = 'arrow'; }
                base = src;
                if (base) baseImg.src = base;
                changed();
            },
            ready: () => base ? baseImg.decode().catch(() => {}) : Promise.resolve(),   // before picture(), when there is a background
            picture(k = 1) {
                const c = document.createElement('canvas');
                c.width = W * k; c.height = H * k;
                c.getContext('2d').scale(k, k);
                render(c.getContext('2d'));
                return c.toDataURL();
            }
        };
    };
})();
