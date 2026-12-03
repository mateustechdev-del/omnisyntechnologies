const interactiveHex = matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
const cellOffsets = [[0, 0], [0, -42], [0, 42], [-36, -21], [-36, 21], [36, -21], [36, 21]];
const vertexOffsets = [[-24, 0], [-12, -21], [12, -21], [24, 0], [12, 21], [-12, 21]];

document.querySelectorAll(".omnisyn-split-hero").forEach(background => {
  const section = background.parentElement;
  const mesh = background.querySelector(".omnisyn-hero-hex");
  const cells = cellOffsets.map(() => {
    const cell = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    cell.setAttribute("class", "hex-cell");
    cell.setAttribute("viewBox", "0 0 48 42");
    cell.innerHTML = '<path d="M1 21 12.5 1h23L47 21 35.5 41h-23Z" fill="currentColor" fill-opacity=".12" stroke="currentColor"/>';
    mesh.append(cell);
    return cell;
  });
  const nodes = Array.from({length:3}, () => {
    const node = document.createElement("span");
    node.className = "hex-node";
    mesh.append(node);
    return node;
  });
  const pulses = nodes.map(node => node.animate([{opacity:0},{opacity:.92,offset:.24},{opacity:0}], {duration:430}));
  pulses.forEach(pulse => pulse.cancel());
  let activeCell = "";
  let frame = 0;
  let point;

  section.addEventListener("pointermove", event => {
    if (!interactiveHex.matches || event.pointerType !== "mouse") return;
    point = {x:event.clientX,y:event.clientY};
    if (!frame) frame = requestAnimationFrame(update);
  }, {passive:true});
  section.addEventListener("pointerleave", clear);
  interactiveHex.addEventListener("change", clear);

  function update() {
    frame = 0;
    const bounds = mesh.getBoundingClientRect();
    const x = point.x - bounds.left;
    const y = point.y - bounds.top;
    if (x < 0 || x > bounds.width || y < 0 || y > bounds.height) {
      clear();
      return;
    }
    const centers = [[36, 0], [0, 21]].map(([ox, oy]) => ({
      x: Math.round((x - ox) / 72) * 72 + ox,
      y: Math.round((y - oy) / 42) * 42 + oy,
    }));
    const distance = center => (x - center.x) ** 2 + (y - center.y) ** 2;
    const center = distance(centers[0]) < distance(centers[1]) ? centers[0] : centers[1];
    const key = center.x + "," + center.y;
    if (key === activeCell) return;
    activeCell = key;
    cells.forEach((cell, index) => place(cell, center, cellOffsets[index]));
    mesh.classList.add("is-active");
    const start = Math.abs(Math.round((center.x + center.y) / 12)) % vertexOffsets.length;
    nodes.forEach((node, index) => {
      place(node, center, vertexOffsets[(start + index * 2) % vertexOffsets.length]);
      pulses[index].currentTime = 0;
      pulses[index].play();
    });
  }

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    activeCell = "";
    pulses.forEach(pulse => pulse.cancel());
    mesh.classList.remove("is-active");
  }
});

function place(element, center, [dx, dy]) {
  element.style.left = (center.x + dx) + "px";
  element.style.top = (center.y + dy) + "px";
}