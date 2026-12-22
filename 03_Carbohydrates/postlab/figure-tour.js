// Magnified picture that follows the narration (media/polysaccharides.mp3).
// Coordinates are on a 2324 x 1588 copy of images/polymers.jpg. New recording = new times here.
(function () {
    var W = 2324, H = 1588, ALL = [0, 0, W, H];
    // [seconds, what to show [x,y,w,h], what to outline [x,y,w,h]]
    var CUES = [
        [0, ALL],
        [3.4, [0, 0, 700, 680]],
        [6.6, [0, 0, 700, 680], [215, 250, 300, 260]],      // potatoes in both hands
        [12.3, [0, 0, 700, 680], [55, 320, 135, 210]],      // muscle tissue label
        [21, [0, 0, 700, 680], [215, 250, 300, 260]],
        [24, [0, 0, 700, 680], [20, 270, 200, 260]],
        [27.9, [200, 0, 800, 560], [430, 245, 210, 135]],   // arrow from the potatoes
        [33.6, [560, 0, 900, 450], [622, 0, 316, 318]],     // potato micrograph
        [38.3, [560, 0, 900, 450], [972, 0, 455, 108]],
        [46.5, [560, 0, 560, 390], [630, 25, 300, 285]],    // starch granules
        [53.9, [560, 90, 560, 390], [610, 322, 115, 75]],   // 50 um
        [58.7, [0, 0, 1150, 620]],
        [69.9, [700, 60, 700, 420], [830, 170, 200, 150]],  // green chain leaves a granule
        [83.9, [820, 60, 760, 380], [935, 120, 300, 85]],
        [92.5, [850, 60, 800, 380], [940, 120, 560, 120]],    // helix
        [104.9, [1150, 0, 1174, 560]],
        [111.1, [1350, 0, 974, 300], [1440, 85, 860, 155]], // amylose
        [115.4, [900, 200, 1424, 380], [930, 250, 1370, 305]], // amylopectin
        [122.7, [1650, 40, 674, 300], [1915, 90, 160, 190]],   // glucose monomer
        [132.3, [1150, 0, 1174, 320], [1440, 85, 860, 155]],
        [140.5, [1000, 230, 800, 340], [1195, 300, 130, 115]],   // branch point
        [143.9, [1450, 40, 874, 240], [1680, 90, 560, 75]],
        [156.1, [1650, 40, 560, 220], [1905, 95, 200, 70]],    // 1-4 linkage
        [171.9, [1150, 0, 1174, 320]],
        [178.8, [600, 0, 1724, 560], [610, 415, 170, 42]],     // (a) Starch
        [183, [0, 0, 900, 700], [55, 320, 135, 210]],
        [188.6, [0, 250, 950, 520], [100, 320, 540, 340]],     // arrow from the arm
        [200.1, [600, 520, 850, 420], [620, 555, 312, 315]],   // muscle micrograph
        [208.1, [610, 545, 520, 340]],
        [214.7, [610, 525, 620, 340], [785, 570, 190, 55]],    // leader line to the dots
        [223.3, [580, 700, 520, 280], [618, 875, 140, 68]],    // 1 um
        [227.2, [700, 700, 800, 380], [740, 750, 200, 105]],
        [231.5, [820, 540, 900, 540]],
        [240.8, [1350, 520, 800, 340], [1745, 555, 320, 70]],  // Glycogen (extensively branched)
        [244.5, [560, 540, 1100, 560], [600, 965, 210, 42]],     // (b) Glycogen
        [248, [850, 540, 1474, 540]],
        [256, [600, 520, 850, 420]],
        [260.3, [1380, 540, 944, 440]],
        [267.2, [850, 540, 900, 540], [1395, 545, 260, 180]],  // free ends
        [274, [600, 510, 1724, 570]],
        [293.9, [0, 790, 700, 540], [58, 830, 347, 350]],      // plant cell
        [305.3, [0, 790, 700, 540], [320, 885, 245, 148]],     // cell wall
        [309.9, [0, 850, 650, 500], [55, 1195, 180, 115]],
        [318.2, [0, 900, 650, 400], [205, 1103, 34, 34]],      // small black square
        [321.6, [150, 1040, 900, 420], [437, 1097, 312, 312]], // microfibril micrograph
        [331.5, [250, 1200, 650, 320], [432, 1420, 122, 66]],
        [335.7, [420, 1080, 680, 350]],
        [343, [280, 1230, 900, 340], [295, 1290, 520, 250]],
        [347.5, [500, 1220, 900, 340], [760, 1235, 345, 245]],   // the cable
        [354.8, [750, 1240, 900, 340], [805, 1420, 420, 110]],
        [358.6, [1150, 1100, 900, 420], [1325, 1120, 275, 72]],
        [368.7, [1450, 1220, 874, 360]],
        [376.5, [1650, 1220, 620, 340], [1790, 1232, 320, 88]],  // every other one flipped
        [391.6, [1150, 1200, 1174, 388]],
        [402.2, [1350, 1080, 800, 500], [1460, 1205, 260, 370]], // hydrogen bonds
        [407.6, [1350, 1080, 800, 500], [1655, 1085, 400, 110]],
        [411.2, [280, 1080, 1400, 508], [618, 1528, 195, 38]], // (c) Cellulose
        [415, [750, 1180, 1574, 408]],
        [424.8, [280, 1080, 2044, 508]],
        [441.5, [600, 0, 1724, H]],
        [453.1, [800, 0, 1524, 560]],
        [458.9, [850, 540, 1474, 540]],
        [465.2, [750, 1080, 1574, 508]],
        [474.5, ALL]
    ];

    // the buttons students tap to jump to an area: [seconds, name]
    var AREAS = [[0, 'Overview'], [27.9, 'Starch in the potato'], [104.9, 'Amylose and amylopectin'], [143.9, 'Alpha linkage'],
        [183, 'Glycogen in muscle'], [231.5, 'Glycogen branching'], [293.9, 'Plant cell wall'], [343, 'Cellulose chains'],
        [402.2, 'Hydrogen bonds'], [441.5, 'Compare all three']];

    var $ = function (id) { return document.getElementById(id); };
    var box = $('tour'), stage = $('tourStage'), pic = $('tourPic'), mark = $('tourMark'),
        audio = $('figureAudio'), whole = $('tourWhole');
    var follow = true, shown = null;

    var areas = AREAS.map(function (a) {
        var b = document.createElement('button'), m = Math.floor(a[0] / 60), s = Math.floor(a[0] % 60);
        b.type = 'button';
        b.textContent = m + ':' + (s < 10 ? '0' : '') + s + ' ' + a[1];
        b.addEventListener('click', function () {
            audio.currentTime = a[0] + 0.05;
            audio.play().catch(function () {});
        });
        $('tourAreas').appendChild(b);
        return b;
    });
    var at = -1;
    function markArea() {
        var i = 0;
        AREAS.forEach(function (a, n) { if (a[0] <= audio.currentTime) i = n; });
        if (i === at) return;
        at = i;
        areas.forEach(function (b, n) { b.setAttribute('aria-current', n === i); });
        var row = $('tourAreas');   // keep the current one in sight where the row swipes (phones)
        row.scrollLeft = areas[i].offsetLeft - (row.clientWidth - areas[i].offsetWidth) / 2;
    }

    function draw() {
        if (!box.open) return;
        markArea();
        var cue = CUES[0];
        CUES.forEach(function (c) { if (c[0] <= audio.currentTime) cue = c; });
        var key = cue[0] + ':' + follow + ':' + stage.clientWidth + 'x' + stage.clientHeight;
        if (key === shown) return;
        shown = key;
        var r = follow ? cue[1] : ALL, sw = stage.clientWidth, sh = stage.clientHeight;
        var s = Math.min(sw / r[2], sh / r[3], Math.max(1.8, sw / W));
        // centre the part, but never pull the picture's edge into the window
        var place = function (view, size, mid) { return size * s <= view ? (view - size * s) / 2 : Math.min(0, Math.max(view - size * s, view / 2 - mid * s)); };
        pic.style.transform = 'translate(' + place(sw, W, r[0] + r[2] / 2) + 'px,' + place(sh, H, r[1] + r[3] / 2) + 'px) scale(' + s + ')';
        var m = cue[2];
        mark.hidden = !m;
        if (m) {
            var line = 4 / s;
            mark.style.cssText = 'left:' + (m[0] - line) + 'px;top:' + (m[1] - line) + 'px;width:' + (m[2] + 2 * line) + 'px;height:' + (m[3] + 2 * line) + 'px;border-width:' + line + 'px';
        }
    }

    function open() { box.showModal(); shown = null; at = -1; draw(); audio.play().catch(function () {}); }
    $('tourOpen').addEventListener('click', open);
    $('tourThumb').addEventListener('click', function (e) { e.preventDefault(); open(); });
    $('tourClose').addEventListener('click', function () { box.close(); });
    box.addEventListener('close', function () { audio.pause(); });
    whole.addEventListener('click', function () {
        follow = !follow;
        whole.textContent = follow ? 'Whole picture' : 'Follow the voice';
        draw();
    });
    audio.addEventListener('timeupdate', draw);
    audio.addEventListener('seeked', draw);
    window.addEventListener('resize', draw);
})();
