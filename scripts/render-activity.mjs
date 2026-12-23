const icons = {
  commits: '<circle r="7"/><path d="M-16 0h9M7 0h9"/>',
  pullRequests: '<path d="M-9 -5V6M9 6V-4Q9 -9 4 -9H0M4 -13L0 -9L4 -5"/><circle cx="-9" cy="-9" r="3.5"/><circle cx="-9" cy="10" r="3.5"/><circle cx="9" cy="10" r="3.5"/>',
  reviews: '<path d="M-13 -11H13V7H-2L-9 13V7H-13Z M-6 -2L-2 2L6 -6"/>',
  issues: '<circle r="12"/><circle r="2.5" fill="currentColor"/>'
};
const labels = {commits:'COMMITS', pullRequests:'PULL REQUESTS', reviews:'CODE REVIEWS', issues:'ISSUES'};
const keys = Object.keys(labels);
const ink = '#0c0c0d', red = '#d41020';

// Distribute the rounding remainder so the four shares add up to 100%.
export function shares(counts) {
  const total = keys.reduce((sum,k) => sum + counts[k], 0);
  const exact = keys.map(k => total ? counts[k] * 100 / total : 0);
  const result = exact.map(Math.floor);
  const order = keys.map((_,i)=>i).sort((a,b) => (exact[b]-result[b]) - (exact[a]-result[a]));
  const left = total ? 100 - result.reduce((a,b)=>a+b) : 0;
  for (const i of order.slice(0,left)) result[i]++;
  return result;
}

// Ink taper and halftone are SVG shapes. The metrics never load external artwork.
function rays(width, height) {
  const strokes = [];
  for (let i = 0; i < 28; i++) {
    const x = i * 12 - 35;
    const length = 12 + ((i * 43) % 39);
    const dx = (width / 2 - x) * length / height;
    strokes.push(`M${x} 0l${i % 4 ? 2 : 5} 0 ${Math.round(dx)} ${length}Z`);
  }
  return strokes.join('');
}

function cell(key, index, count, share, cols) {
  const col = index % cols;
  const row = Math.floor(index / cols);
  const x = 6 + 242 * col;
  const y = 65 + 228 * row;
  const left = col ? 21 : 0;
  const right = col === cols - 1 ? 0 : 21;
  const main = index === 0;
  const paper = main ? red : '#fff';
  const type = main ? '#fff' : ink;
  const n = count.toLocaleString('en-US');
  const size = Math.min(100, Math.floor(309 / n.length));
  const cx = 118 + (left - right) / 2;
  const frame = `M${left} 0H${236+right}L${236-right} 222H${-left}Z`;
  return `    <g transform="translate(${x} ${y})">
      <clipPath id="cut${index}"><path d="${frame}"/></clipPath>
      <g clip-path="url(#cut${index})">
        <path d="${frame}" fill="${paper}"/>
        <path d="M-24 8L280 60L-24 128ZM-24 194L260 123V224H-24Z" fill="url(#dots)" opacity="${main?'.32':'.16'}"/>
        <g fill="${ink}" opacity="${main?'.55':'.42'}">
          <use href="#speed"/>
          <use href="#speed" transform="translate(236 222) rotate(180)"/>
        </g>
        <g transform="translate(${cx} 0)">
          <path d="M-110 34L-88 30L-107 28L109 17L97 23L110 23L96 57L-114 65L-100 59L-114 60Z" fill="${ink}"/>
          <g transform="translate(-77 42) rotate(-3) scale(.72)" fill="none" stroke="white" color="white" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${icons[key]}</g>
          <text transform="translate(15 48) rotate(-3) skewX(-9)" font-size="22" textLength="${Math.min(144,labels[key].length*15)}" lengthAdjust="spacingAndGlyphs" fill="white">${labels[key]}</text>
          <g transform="translate(0 113) rotate(-4) skewX(-10)">
            <text font-size="${size}" letter-spacing="-3" dominant-baseline="central" paint-order="stroke" stroke="${paper}" stroke-width="9" fill="${type}">${n}</text>
          </g>
          <path d="M-57 171L59 166L49 170L62 170L51 201L-62 205L-49 201L-66 202Z" fill="${main?ink:red}"/>
          <text transform="translate(-2 195) rotate(-2) skewX(-10)" font-size="28" fill="white">${share}%</text>
        </g>
      </g>
    </g>`;
}

export function render(counts, date, mobile = false, live = false) {
  if (!keys.every(k => Number.isSafeInteger(counts[k]) && counts[k] >= 0)) throw new Error('Invalid GitHub counts');
  const year = date.getUTCFullYear();
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta', day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit', hour12:false
  }).format(date).toUpperCase() + ' WIB';
  const cols = mobile ? 2 : 4;
  const width = 6 + 242 * cols, height = 65 + 228 * 4 / cols;
  const percentages = shares(counts);
  const description = keys.map(k => counts[k] + ' ' + labels[k].toLowerCase()).join(', ');
  const stamp = live ? 'LAST EVENT' : 'LAST CHANGE';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title">
  <title id="title">GitHub activity in ${year} — ${description}</title>
  <defs>
    <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <circle cx="3" cy="3" r="1.15"/>
    </pattern>
    <path id="speed" d="${rays(236,117)}"/>
  </defs>
  <rect width="100%" height="100%" fill="${ink}"/>
  <path d="M23 15H36L24 48H11ZM42 15H50L38 48H30Z" fill="${red}"/>
  <g fill="white" font-family="Arial, Helvetica, sans-serif" font-weight="900">
    <text x="59" y="43" font-style="italic" font-size="${mobile?26:33}">ACTIVITY / ${year}</text>
    <text x="${width-16}" y="${mobile?28:39}" font-size="${mobile?15:18}" text-anchor="end" font-family="Consolas, monospace">${mobile?stamp:stamp+' · '+time}</text>
${mobile?'    <text x="474" y="49" font-size="17" text-anchor="end" font-family="Consolas, monospace">'+time+'</text>':''}
  </g>
  <g font-family="Arial, Helvetica, sans-serif" font-weight="900" text-anchor="middle">
${keys.map((k,i) => cell(k,i,counts[k],percentages[i],cols)).join('\n')}
  </g>
</svg>\n`;
}
