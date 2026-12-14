// Reviews for the FLX site.
// A review is a public GitHub issue on the client repo, so there is no server and no key.
// The page reads the issues with the public GitHub API and shows them as review cards.
const REPO = 'Xiterog/flerix-client';
const LIST_URL = `https://api.github.com/repos/${REPO}/issues?state=open&per_page=50&sort=created&direction=desc`;
const NEW_URL = `https://github.com/${REPO}/issues/new`;

const $ = id => document.getElementById(id);
const list = $('revList'), empty = $('revEmpty'), form = $('revForm'), msg = $('revMsg');
const countEl = $('revCount'), avgEl = $('revAvg');
let rating = 0;

/* ---------- stars in a card ---------- */
function stars(value) {
  const box = document.createElement('div');
  box.className = 'card-stars';
  box.setAttribute('aria-label', `${value} out of 5`);
  for (let i = 1; i <= 5; i++) {
    const s = document.createElement('span');
    s.textContent = '★';
    if (i > value) s.className = 'off';
    box.append(s);
  }
  return box;
}

/* ---------- one issue -> one review ---------- */
function parse(issue) {
  const body = issue.body || '';
  const r = Number((body.match(/Rating:\s*([1-5])\s*\/\s*5/) || [])[1]) || 0;
  const name = ((body.match(/Name:\s*(.+)/) || [])[1] || issue.user.login).trim().slice(0, 40);
  const cut = body.search(/\r?\n\r?\n/);
  const text = (cut > -1 ? body.slice(cut + 2) : body.replace(/^.*$/gm, '')).trim().slice(0, 600);
  return {name, rating: r, text, date: issue.created_at, url: issue.html_url};
}

/* ---------- show the reviews ---------- */
function render(rows) {
  list.replaceChildren();
  empty.hidden = rows.length > 0;
  if (!rows.length) {
    empty.textContent = 'No reviews yet. Be the first to write one.';
    countEl.textContent = '0';
    avgEl.textContent = '—';
    return;
  }
  for (const row of rows) {
    const fig = document.createElement('figure');
    const who = document.createElement('div');
    who.className = 'who';
    const b = document.createElement('b');
    b.textContent = row.name;
    const d = document.createElement('span');
    d.textContent = new Date(row.date).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'});
    const a = document.createElement('a');
    a.href = row.url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'GITHUB';
    who.append(b, d, a);
    const q = document.createElement('p');
    q.className = 'text';
    q.textContent = row.text;
    fig.append(who, stars(row.rating), q);
    list.append(fig);
  }
  const rated = rows.filter(r => r.rating > 0);
  countEl.textContent = String(rows.length);
  avgEl.textContent = rated.length ? (rated.reduce((a, r) => a + r.rating, 0) / rated.length).toFixed(1) : '—';
}

async function load() {
  try {
    const res = await fetch(LIST_URL, {headers: {Accept: 'application/vnd.github+json'}});
    if (!res.ok) throw new Error(res.status);
    const issues = await res.json();
    render(issues
      .filter(i => !i.pull_request && /^review\b/i.test(i.title || ''))
      .map(parse)
      .filter(r => r.text.length > 2));
  } catch (e) {
    empty.hidden = false;
    empty.textContent = 'Reviews cannot load right now. Try again later.';
    countEl.textContent = '—';
    avgEl.textContent = '—';
  }
}

/* ---------- the star picker ---------- */
const picker = $('revStars');
picker.replaceChildren();
for (let i = 1; i <= 5; i++) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'star';
  b.textContent = '★';
  b.setAttribute('aria-label', `${i} star${i > 1 ? 's' : ''}`);
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => {
    rating = i;
    [...picker.children].forEach((el, k) => {
      el.classList.toggle('on', k < i);
      el.setAttribute('aria-pressed', String(k < i));
    });
    say('');
  });
  picker.append(b);
}

/* ---------- send a review ---------- */
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('revName').value.trim().replace(/\s+/g, ' ');
  const text = $('revText').value.trim();
  if (!rating) return say('Pick a star rating first.');
  if (name.length < 2) return say('Write your name.');
  if (text.length < 5) return say('Write a few words about the client.');
  const title = `Review: ${name}`;
  const body = `Rating: ${rating}/5\nName: ${name}\n\n${text}`;
  const url = `${NEW_URL}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  const win = window.open(url, '_blank', 'noopener');
  if (!win) return say('Turn on pop-ups for this site, then send the review again.');
  say('GitHub opened in a new tab. Press “Submit new issue” there.');
});

function say(text) { msg.textContent = text; }

load();
