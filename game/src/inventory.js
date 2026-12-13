// The inventory strip: what the keeper carries, what is selected, and how each
// object is drawn. Two objects from the very start (the Torn Chart and the Flint);
// the Brass Key joins after the first puzzle. Nothing here knows the rules — the
// world decides what an object does; this file only holds and pictures it.
export const ITEMS = {
  chart: { name: 'Torn Chart', blurb: 'The Meridian’s course, torn in half — but the bearing is still legible.' },
  flint: { name: 'Flint', blurb: 'Soaked through. It needs lightning before it will strike.' },
  key: { name: 'Brass Key', blurb: 'The oil drum’s key, warm from Maren’s pocket.' },
};

/** The objects in the strip, in the order they were picked up. */
export function listItems(state) {
  return state.inventory.filter((id) => ITEMS[id]).map((id) => ({ id, ...ITEMS[id] }));
}

export function selectItem(state, id) {
  state.selected = state.selected === id ? null : id;
}

/** A small canvas icon for one object, drawn at (x, y) in a w×h box. */
export function drawItemIcon(ctx, id, x, y, w, h, state) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.save();
  ctx.lineWidth = 2;
  if (id === 'chart') {
    ctx.fillStyle = '#e8dcc0';
    ctx.strokeStyle = '#8a7a58';
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 4);
    ctx.lineTo(x + w - 6, y + 4);
    ctx.lineTo(x + w - 10, y + h / 2);
    ctx.lineTo(x + w - 6, y + h - 4);
    ctx.lineTo(x + 6, y + h - 4);
    ctx.lineTo(x + 10, y + h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#5a4a30';
    ctx.beginPath();
    ctx.moveTo(x + 10, cy - 6);
    ctx.quadraticCurveTo(cx, cy + 4, x + w - 10, cy - 8);
    ctx.moveTo(x + 10, cy + 4);
    ctx.lineTo(x + w - 12, cy + 2);
    ctx.stroke();
    ctx.fillStyle = '#a33';
    ctx.beginPath();
    ctx.arc(x + w - 12, cy - 8, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'flint') {
    ctx.fillStyle = state.flintDry ? '#9aa0a8' : '#5d6b7a';
    ctx.strokeStyle = '#2e343c';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + h - 8);
    ctx.lineTo(x + 12, y + 8);
    ctx.lineTo(x + w - 10, y + 6);
    ctx.lineTo(x + w - 6, y + h - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (state.flintDry) {
      ctx.strokeStyle = '#ffd76e';
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 10);
      ctx.lineTo(cx - 2, cy + 2);
      ctx.lineTo(cx + 4, cy - 6);
      ctx.lineTo(cx + 8, cy + 6);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#7fb2d9';
      ctx.beginPath();
      ctx.arc(cx - 4, cy + 6, 2.5, 0, Math.PI * 2);
      ctx.arc(cx + 6, cy + 2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.fillStyle = '#d9a441';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - 6, cy - 6, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 14, cy + 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy + 6);
    ctx.lineTo(cx + 12, cy + 2);
    ctx.moveTo(cx + 12, cy + 10);
    ctx.lineTo(cx + 16, cy + 6);
    ctx.stroke();
  }
  ctx.restore();
}
