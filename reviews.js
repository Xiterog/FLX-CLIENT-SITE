// Reviews for the FLX site.
// Fill these two values from your Supabase project: Project Settings -> API.
// The anon (public) key is safe in the browser. Row level security protects the table.
const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR-ANON-KEY';

const ready = !SUPABASE_URL.includes('YOUR-PROJECT') && !SUPABASE_ANON_KEY.includes('YOUR-ANON');
const head = () => ({
  'Content-Type': 'application/json',
  'apikey': SUPABASE_ANON_KEY,
  'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
});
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

/* ---------- show the reviews ---------- */
function render(rows) {
  list.replaceChildren();
  empty.hidden = rows.length > 0;
  for (const row of rows) {
    const fig = document.createElement('figure');
    const q = document.createElement('p');
    q.className = 'text';
    q.textContent = row.body;
    const cap = document.createElement('figcaption');
    const b = document.createElement('b');
    b.textContent = row.name;
    const d = document.createElement('span');
    d.textContent = new Date(row.created_at).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'});
    cap.append(b, d);
    fig.append(stars(row.rating), q, cap);
    list.append(fig);
  }
  countEl.textContent = String(rows.length);
  const avg = rows.length ? rows.reduce((a, r) => a + r.rating, 0) / rows.length : 0;
  avgEl.textContent = rows.length ? avg.toFixed(1) : '—';
}

async function load() {
  if (!ready) {
    empty.textContent = 'Reviews are not connected yet.';
    form.hidden = true;
    return;
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/reviews?select=name,rating,body,created_at&published=eq.true&order=created_at.desc&limit=50`, {headers: head()});
    if (!res.ok) throw new Error(res.status);
    render(await res.json());
  } catch (e) {
    empty.hidden = false;
    empty.textContent = 'Reviews cannot load right now. Try again later.';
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
  });
  picker.append(b);
}

/* ---------- send a review ---------- */
form.addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('revName').value.trim();
  const body = $('revText').value.trim();
  if (!rating) return say('Pick a star rating first.');
  if (name.length < 2) return say('Write your name.');
  if (body.length < 5) return say('Write a few words about the client.');
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  say('Sending…');
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/reviews`, {
      method: 'POST',
      headers: {...head(), 'Prefer': 'return=minimal'},
      body: JSON.stringify({name, rating, body}),
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    rating = 0;
    [...picker.children].forEach(el => { el.classList.remove('on'); el.setAttribute('aria-pressed', 'false'); });
    say('Thank you. Your review is on the page.');
    await load();
  } catch (err) {
    say('Could not send your review. Try again in a moment.');
  } finally {
    btn.disabled = false;
  }
});

function say(text) { msg.textContent = text; }

load();
