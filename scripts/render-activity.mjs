import { readFileSync } from 'node:fs';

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

const art = ['rage', 'profile', 'eye', 'scream'].map(name => {
  const path = new URL('../panels/art/' + name + '.jpg', import.meta.url);
  return 'data:image/jpeg;base64,' + readFileSync(path).toString('base64');
});

// Each strip is 478 × 193. Keep the face on the right clear of the readout.
function panel(key, index, count, share, columns) {
  const x = 6 + index % columns * 484;
  const y = 65 + Math.floor(index / columns) * 199;
  const number = count.toLocaleString('en-US');
  const size = Math.min(105, Math.floor(300 / number.length));
  return `  <svg x="${x}" y="${y}" width="478" height="193" viewBox="0 0 478 193">
    <rect width="478" height="193" fill="white"/>
    <image href="${art[index]}" x="176" y="-11" width="304" height="215" preserveAspectRatio="xMidYMid slice"/>
    <path d="M0 0H241L183 193H0Z" fill="white"/>
    <path d="M0 0H225L218 25L0 92ZM0 147L184 119L162 193H0Z" fill="url(#dots)"/>
    <path d="M232 0H245L185 193H174Z" fill="${ink}"/>
    <path d="M217 0H226L199 81Z M201 91L166 193H158Z" fill="${red}"/>
    <path d="M0 0H225L212 41H0Z" fill="${ink}"/>
    <g transform="translate(23 20) scale(.79)" fill="none" stroke="white" color="white" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">${icons[key]}</g>
    <text transform="translate(45 28) skewX(-10)" fill="white" font-size="22" textLength="${Math.min(156,labels[key].length*14)}" lengthAdjust="spacingAndGlyphs">${labels[key]}</text>
    <text transform="translate(99 95) rotate(-5) skewX(-10)" text-anchor="middle" dominant-baseline="central" font-size="${size}" letter-spacing="-3" stroke="white" stroke-width="7" paint-order="stroke">${number}</text>
    <path d="M0 155L171 143L158 149L180 147L158 154L148 177L161 179L0 189Z" fill="${red}"/>
    <text transform="translate(76 176) rotate(-4) skewX(-10)" font-size="27" text-anchor="middle" fill="white">${share}%</text>
  </svg>`;
}

export function render(counts, date, mobile = false) {
  if (!keys.every(k => Number.isSafeInteger(counts[k]) && counts[k] >= 0)) throw new Error('Invalid GitHub counts');
  const year = date.getUTCFullYear();
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta', day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit', hour12:false
  }).format(date).toUpperCase();
  const cols = mobile ? 1 : 2;
  const width = 6 + cols * 484, height = 65 + 199 * 4 / cols;
  const percentages = shares(counts);
  const description = keys.map(k => counts[k] + ' ' + labels[k].toLowerCase()).join(', ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title">
  <title id="title">GitHub activity in ${year} — ${description}</title>
  <defs>
    <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <circle cx="3" cy="3" r="1.15" fill="#c7c7c7"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="${ink}"/>
  <path d="M23 15H36L24 48H11ZM42 15H50L38 48H30Z" fill="${red}"/>
  <g fill="white" font-family="Arial, Helvetica, sans-serif" font-weight="900">
    <text x="59" y="43" font-style="italic" font-size="${mobile?25:33}">ACTIVITY / ${year}</text>
    <text x="${width-16}" y="${mobile?28:39}" font-size="${mobile?15:18}" text-anchor="end" font-family="Consolas, monospace">${mobile?'LAST CHANGE':'LAST CHANGE · '+time+' WIB'}</text>
${mobile?'    <text x="474" y="49" font-size="17" text-anchor="end" font-family="Consolas, monospace">'+time+' WIB</text>':''}
  </g>
  <g fill="${ink}" font-family="Arial, Helvetica, sans-serif" font-weight="900">
${keys.map((k,i) => panel(k,i,counts[k],percentages[i],cols)).join('\n')}
  </g>
</svg>\n`;
}
