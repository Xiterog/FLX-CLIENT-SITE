// Reviews for the FLX site.
// Two sources, one page:
//  1. Appwrite (no account for the player) - used when the project id is set below.
//  2. GitHub issues on the client repo - used until then, so the page is never empty.
// In the Appwrite console, add a Web platform with the host client.flerix.cc,
// or the browser will block the requests. Then paste the Project ID below.
const APPWRITE = {
  endpoint: 'https://cloud.appwrite.io/v1', // or https://<REGION>.cloud.appwrite.io/v1
  project: 'YOUR-PROJECT-ID', // your project -> Settings -> Project ID
  database: 'flx',
  table: 'reviews',
};
const REPO = 'Xiterog/flerix-client';
const GITHUB_LIST = `https://api.github.com/repos/${REPO}/issues?state=open&per_page=50&sort=created&direction=desc`;
const GITHUB_NEW = `https://github.com/${REPO}/issues/new`;

const live = !APPWRITE.project.includes('YOUR-');
const $ = id => document.getElementById(id);
const list = $('revList'), empty = $('revEmpty'), form = $('revForm'), msg = $('revMsg');
const countEl = $('revCount'), avgEl = $('revAvg'), note = $('revNote'), sendBtn = $('revSend');
let rating = 0;
// Appwrite has two API names for the same rows. The page tries the new one, then the old one.
const P = {
  tables: `${APPWRITE.endpoint}/tablesdb/${APPWRITE.database}/tables/${APPWRITE.table}/rows`,
  docs: `${APPWRITE.endpoint}/databases/${APPWRITE.database}/collections/${APPWRITE.table}/documents`,
};
let style = null;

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
    who.append(b, d);
    if (row.url) {
      const a = document.createElement('a');
      a.href = row.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'GITHUB';
      who.append(a);
    }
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

function fail(text) {
  empty.hidden = false;
  empty.textContent = text;
  countEl.textContent = '—';
  avgEl.textContent = '—';
}

/* ---------- read from Appwrite ---------- */
async function readAppwrite() {
  const q = '&' + new URLSearchParams([['queries[]', 'limit(50)'], ['queries[]', 'orderDesc("$createdAt")']]);
  const get = url => fetch(url + q, {headers: {'X-Appwrite-Project': APPWRITE.project}});
  let res = await get(P.tables);
  if (res.status === 404) { style = 'docs'; res = await get(P.docs); }
  if (!res.ok) throw new Error(res.status);
  style = style || 'tables';
  const data = await res.json();
  return (data.rows || data.documents || []).map(d => ({
    name: d.name, rating: Number(d.rating), text: d.body, date: d.$createdAt, url: null,
  })).filter(r => r.text);
}

/* ---------- read from GitHub ---------- */
function fromIssue(issue) {
  const body = issue.body || '';
  const r = Number((body.match(/Rating:\s*([1-5])\s*\/\s*5/) || [])[1]) || 0;
  const name = ((body.match(/Name:\s*(.+)/) || [])[1] || issue.user.login).trim().slice(0, 40);
  const cut = body.search(/\r?\n\r?\n/);
  const text = (cut > -1 ? body.slice(cut + 2) : '').trim().slice(0, 600);
  return {name, rating: r, text, date: issue.created_at, url: issue.html_url};
}

async function readGitHub() {
  const res = await fetch(GITHUB_LIST, {headers: {Accept: 'application/vnd.github+json'}});
  if (!res.ok) throw new Error(res.status);
  const issues = await res.json();
  return issues
    .filter(i => !i.pull_request && /^review\b/i.test(i.title || ''))
    .map(fromIssue)
    .filter(r => r.text.length > 2);
}

async function load() {
  try {
    render(live ? await readAppwrite() : await readGitHub());
  } catch (e) {
    fail('Reviews cannot load right now. Try again later.');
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
form.addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('revName').value.trim().replace(/\s+/g, ' ');
  const text = $('revText').value.trim();
  if (!rating) return say('Pick a star rating first.');
  if (name.length < 2) return say('Write your name.');
  if (text.length < 5) return say('Write a few words about the client.');
  if (!live) return openGitHub(name, text);

  sendBtn.disabled = true;
  say('Sending…');
  try {
    const body = JSON.stringify({data: {name, rating, body: text}});
    const post = url => fetch(url, {
      method: 'POST',
      headers: {'X-Appwrite-Project': APPWRITE.project, 'Content-Type': 'application/json'},
      body,
    });
    let res = await post(style === 'docs' ? P.docs : P.tables);
    if (res.status === 404 && style !== 'docs') res = await post(P.docs);
    if (!res.ok) throw new Error(res.status);
    form.reset();
    rating = 0;
    [...picker.children].forEach(el => { el.classList.remove('on'); el.setAttribute('aria-pressed', 'false'); });
    say('Thank you. Your review is on the page.');
    await load();
  } catch (err) {
    say('Could not send your review. Try again in a moment.');
  } finally {
    sendBtn.disabled = false;
  }
});

function openGitHub(name, text) {
  const url = `${GITHUB_NEW}?title=${encodeURIComponent(`Review: ${name}`)}` +
    `&body=${encodeURIComponent(`Rating: ${rating}/5\nName: ${name}\n\n${text}`)}`;
  const win = window.open(url, '_blank', 'noopener');
  if (!win) return say('Turn on pop-ups for this site, then send the review again.');
  say('GitHub opened in a new tab. Press “Submit new issue” there.');
}

function say(text) { msg.textContent = text; }

if (live) {
  note.textContent = 'Your review is public. No account and no sign-in.';
  $('revSource').hidden = true;
} else {
  note.innerHTML = 'No account is needed once the review database is connected. Until then the review opens on GitHub, and you need a free GitHub account.';
  $('revSource').textContent = 'ALL ON GITHUB →';
}

load();
