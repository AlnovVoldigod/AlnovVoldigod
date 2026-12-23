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

function panel(key, index, count, share, columns) {
  const x = 6 + index % columns * 242;
  const y = 61 + Math.floor(index / columns) * 191;
  const n = count.toLocaleString('en-US');
  const size = Math.min(94, Math.floor(327 / n.length));
  return `  <g transform="translate(${x} ${y})">
    <rect width="236" height="185" fill="white"/>
    <path d="M0 0H236V93L0 156Z" fill="url(#dots)"/>
    <path d="M0 0H66L51 43H0ZM73 0H79L64 43H58Z" fill="${ink}"/>
    <g transform="translate(28 21)" fill="none" stroke="white" color="white" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${icons[key]}</g>
    <path d="M158 0H236V38H146Z" fill="${red}"/>
    <text x="194" y="27" fill="white" font-size="23" font-style="italic">${share}%</text>
    <text transform="translate(116 122) skewX(-10)" font-size="${size}" letter-spacing="-2" stroke="white" stroke-width="7" paint-order="stroke">${n}</text>
    <path d="M11 144L225 137L214 142L230 141L221 173L5 178L17 173L8 174Z" fill="${ink}"/>
    <text transform="translate(117 165) rotate(-1.6) skewX(-9)" font-size="22" fill="white" textLength="${Math.min(195,labels[key].length*15)}" lengthAdjust="spacingAndGlyphs">${labels[key]}</text>
  </g>`;
}

export function render(counts, date, mobile = false) {
  if (!keys.every(k => Number.isSafeInteger(counts[k]) && counts[k] >= 0)) throw new Error('Invalid GitHub counts');
  const year = date.getUTCFullYear();
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta', day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit', hour12:false
  }).format(date).toUpperCase();
  const cols = mobile ? 2 : 4;
  const width = 6 + cols*242, height = 61 + 191*4/cols;
  const percentages = shares(counts);
  const description = keys.map(k => counts[k] + ' ' + labels[k].toLowerCase()).join(', ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title">
  <title id="title">GitHub activity in ${year} — ${description}</title>
  <defs><pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3" cy="3" r="1.3" fill="#cecece"/></pattern></defs>
  <rect width="100%" height="100%" fill="${ink}"/>
  <path d="M23 14H36L24 46H11ZM42 14H50L38 46H30Z" fill="${red}"/>
  <g fill="white" font-family="Arial, Helvetica, sans-serif" font-weight="900">
    <text x="59" y="40" font-style="italic" font-size="${mobile?24:29}">ACTIVITY / ${year}</text>
    <text x="${width-16}" y="37" font-size="${mobile?16:18}" text-anchor="end" font-family="Consolas, monospace">${mobile?'':'UPDATED · '}${time} WIB</text>
  </g>
  <g fill="${ink}" font-family="Arial, Helvetica, sans-serif" font-weight="900" text-anchor="middle">
${keys.map((k,i) => panel(k,i,counts[k],percentages[i],cols)).join('\n')}
  </g>
</svg>\n`;
}
