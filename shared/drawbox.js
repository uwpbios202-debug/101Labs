/* BIOS101: one drawing box for a page that had none: the drawing tools (sketch-pad.js) with Take a photo / Choose a photo (lab/photo.js) above them.
 * DrawBox(slot, { id, data: saved drawing, save: function (data), name: 'your slide' | 'your drawing', colors }). Load sketch-pad.js and photo.js first.
 * The box is made once and moved back in when the page draws itself again; if the saved drawing changed (Clear, Undo) it is loaded anew. */
(function () {
  'use strict';
  var boxes = {};
  window.DrawBox = function (slot, o) {
    if (!slot || !window.SketchPad) return;
    var want = JSON.stringify(o.data || null), d = boxes[o.id];
    if (d && d.had !== want) d = null;
    if (!d) {
      d = document.createElement('div'); slot.appendChild(d); d.had = want; d.save = o.save;
      var pad = window.SketchPad(d, { colors: o.colors, onChange: function () { var x = pad.data(); d.had = JSON.stringify(x || null); d.save(x); if (d.photo) d.photo(); } });
      if (o.data) pad.load(o.data);
      if (window.LabPhoto) d.photo = window.LabPhoto(d, pad, o.name || 'your drawing');
      boxes[o.id] = d;
    } else { d.save = o.save; slot.appendChild(d); }
  };
})();
