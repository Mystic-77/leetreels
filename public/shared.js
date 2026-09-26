const TAG_PALETTE = [
  { c: '#e67e80', bg: 'rgba(230,126,128,0.15)' },
  { c: '#e69875', bg: 'rgba(230,152,117,0.15)' },
  { c: '#dbbc7f', bg: 'rgba(219,188,127,0.15)' },
  { c: '#a7c080', bg: 'rgba(167,192,128,0.15)' },
  { c: '#83c092', bg: 'rgba(131,192,146,0.15)' },
  { c: '#7fbbb3', bg: 'rgba(127,187,179,0.15)' },
  { c: '#d699b6', bg: 'rgba(214,153,182,0.15)' },
];

// Add a category here and it shows up everywhere (home tiles, badges,
// feed filter) with zero other code changes.
const CATEGORY_LABELS = {
  'dsa-question': 'LeetCode Questions',
  concept: 'DSA Concepts',
  'system-design': 'System Design',
  lld: 'LLD',
  paper: 'Research Papers',
};
const CATEGORY_ORDER = ['dsa-question', 'concept', 'system-design', 'lld', 'paper'];

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function tagColor(tag) {
  return TAG_PALETTE[hashStr(tag) % TAG_PALETTE.length];
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : String(str);
  return div.innerHTML;
}

function topicsHtml(topics) {
  return (topics || []).map(t => {
    const { c, bg } = tagColor(t);
    return `<span class="tag" style="color:${c};background:${bg}">#${escapeHtml(t)}</span>`;
  }).join('');
}
