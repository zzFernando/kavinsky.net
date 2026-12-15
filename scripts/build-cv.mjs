// Generates public/cv/index.html from the JSON Resume file of the private cv repository.
// Usage: node scripts/build-cv.mjs [path/to/resume.json]   (default: ../cv/resume.json)
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(process.argv[2] || resolve(root, '../cv/resume.json'));
const r = JSON.parse(readFileSync(src, 'utf8'));

// Contact addresses shown on the site: personal and academic, labelled.
const EMAIL_PERSONAL = r.basics.email;
const EMAIL_ACADEMIC = 'fernando.silveira@inf.ufrgs.br';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmt = (d) => {
  if (!d) return '';
  const [y, m] = d.split('-');
  return m ? `${MONTHS[+m - 1]} ${y}` : y;
};
const range = (s, e, open) => [fmt(s), e ? fmt(e) : open ? 'Present' : ''].filter(Boolean).join(' to ');
const link = (u, label) => (u ? `<a href="${esc(u)}" rel="noopener">${esc(label || u)}</a>` : esc(label));
const ul = (a) => (a && a.length ? `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
const section = (title, body) => (body ? `<section><h2>${title}</h2>${body}</section>` : '');

const work = (r.work || []).map((w) => `
  <article>
    <header><h3>${esc(w.position)}</h3><span class="when">${range(w.startDate, w.endDate, true)}</span></header>
    <p class="org">${link(w.url, w.name)}${w.location ? `<span> · ${esc(w.location)}</span>` : ''}</p>
    ${w.summary ? `<p>${esc(w.summary)}</p>` : ''}${ul(w.highlights)}
  </article>`).join('');

const education = (r.education || []).map((e) => {
  const open = /in progress/i.test(e.studyType || '');
  const title = e.custom?.dissertationTitle || e.custom?.capstoneTitle || '';
  const extra = title && !(e.summary || '').includes(title) ? `${e.custom?.dissertationTitle ? 'Dissertation' : 'Capstone'}: ${title}` : '';
  return `
  <article>
    <header><h3>${esc(e.studyType)}, ${esc(e.area)}</h3><span class="when">${range(e.startDate, e.endDate, open)}</span></header>
    <p class="org">${link(e.url, e.institution)}</p>
    ${e.summary ? `<p>${esc(e.summary)}</p>` : ''}${extra ? `<p>${esc(extra)}</p>` : ''}
  </article>`;
}).join('');

const projects = (r.projects || []).map((p) => `
  <article>
    <header><h3>${link(p.url, p.name)}</h3><span class="when">${range(p.startDate, p.endDate && p.endDate !== p.startDate ? p.endDate : '', false)}</span></header>
    ${p.description ? `<p>${esc(p.description)}</p>` : ''}${ul(p.highlights)}
    ${p.keywords ? `<p class="tags">${p.keywords.map((k) => `<span>${esc(k)}</span>`).join('')}</p>` : ''}
  </article>`).join('');

const entry = (title, parts, summary) => `<li><b>${esc(title)}</b>${parts.filter(Boolean).map((x) => `, ${esc(x)}`).join('')}${summary ? `<br><small>${esc(summary)}</small>` : ''}</li>`;
const certs = (r.certificates || []).map((c) => entry(c.name, [c.issuer, fmt(c.date)], c.summary)).join('');
const awards = (r.awards || []).map((a) => entry(a.title, [a.awarder, fmt(a.date)], a.summary)).join('');
const skills = (r.skills || []).map((s) => `<div class="skill"><h3>${esc(s.name)}</h3><p>${(s.keywords || []).map(esc).join(', ')}</p></div>`).join('');
const pubs = (r.publications || []).map((x) => `<li><b>${link(x.url, x.name)}</b>${[x.publisher, fmt(x.releaseDate)].filter(Boolean).map((y) => `, ${esc(y)}`).join('')}${x.summary ? `<br><small>${esc(x.summary)}</small>` : ''}</li>`).join('');
const langs = (r.languages || []).map((l) => `<li><b>${esc(l.language)}</b>, ${esc(l.fluency)}</li>`).join('');

const SHOWN = ['LinkedIn', 'GitHub', 'ORCID', 'Lattes', 'Medium'];
const profiles = (r.basics.profiles || []).filter((p) => SHOWN.includes(p.network)).map((p) => link(p.url, p.network)).join(' · ');
const COUNTRIES = { BR: 'Brazil' };
const loc = r.basics.location ? [r.basics.location.city, r.basics.location.region, COUNTRIES[r.basics.location.countryCode] || r.basics.location.countryCode].filter(Boolean).join(', ') : '';
const name = r.basics.name;
const desc = `Curriculum vitae of ${name}: ${r.basics.label}.`;

const html = `<!doctype html>
<html lang="${esc(r.meta?.language || 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)} | Curriculum vitae</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#07090d">
<link rel="canonical" href="https://kavinsky.net/cv">
<link rel="icon" type="image/svg+xml" href="/assets/images/favicon.svg">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(name)} | Curriculum vitae">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="https://kavinsky.net/cv">
<style>
:root{--bg:#07090d;--fg:#eef1f5;--soft:#c8ced7;--mut:#8a919c;--line:rgba(255,255,255,.1);--acc:#7aa7ff;--mono:ui-monospace,SFMono-Regular,Menlo,monospace}
*{box-sizing:border-box;margin:0;padding:0}
html{color-scheme:dark}
body{background:var(--bg);color:var(--soft);font:15px/1.55 ui-sans-serif,-apple-system,"SF Pro Text",Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.page{max-width:820px;margin:0 auto;padding:36px 22px 72px}
nav{display:flex;justify-content:space-between;align-items:center;margin-bottom:30px;font:11px var(--mono);letter-spacing:.1em;text-transform:uppercase}
nav a,nav button{all:unset;cursor:pointer;color:var(--acc)}
nav a:focus-visible,nav button:focus-visible,a:focus-visible{outline:2px solid var(--acc);outline-offset:2px;border-radius:4px}
h1{font-size:clamp(34px,6vw,52px);line-height:1;letter-spacing:-.04em;font-weight:600;color:var(--fg)}
.label{margin-top:10px;color:var(--fg);font-size:17px}
.meta{margin-top:14px;display:grid;gap:3px;font-size:13.5px;color:var(--mut)}
a{color:var(--acc);text-decoration:none}a:hover{text-decoration:underline}
.summary{margin-top:22px;color:var(--soft)}
section{margin-top:34px}
h2{font:500 11px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:#6d7785;padding-bottom:8px;border-bottom:1px solid var(--line);margin-bottom:14px}
article{margin-bottom:20px}
article header{display:flex;justify-content:space-between;gap:16px;align-items:baseline}
h3{font-size:15.5px;font-weight:600;color:var(--fg)}
.when{font:12px var(--mono);color:var(--mut);white-space:nowrap}
.org{color:var(--mut);font-size:13.5px;margin-bottom:4px}
article p{margin-top:4px}
ul{margin:6px 0 0 18px}li{margin-bottom:4px}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.tags span{font:11px var(--mono);padding:2px 8px;border:1px solid var(--line);border-radius:999px;color:var(--mut)}
.skill{margin-bottom:10px}.skill p{font-size:13.5px;color:var(--soft)}
ul.plain{list-style:none;margin:0}
small{color:var(--mut)}
@media (max-width:560px){article header{flex-direction:column;gap:2px}.when{white-space:normal}}
@media print{
:root{--bg:#fff;--fg:#111;--soft:#222;--mut:#555;--line:#ccc;--acc:#0b3d91}
@page{size:A4;margin:14mm 15mm}
html{color-scheme:light}body{font-size:10pt;line-height:1.45}.page{padding:0;max-width:none}nav{display:none}
a{color:inherit}h2{break-after:avoid}article,.skill,li{break-inside:avoid}
section{margin-top:22px}article{margin-bottom:14px}h1{font-size:30pt}
.tags span{border-color:#bbb}
}
</style>
</head>
<body>
<div class="page">
<nav><a href="/">&larr; kavinsky.net</a><button type="button" onclick="window.print()">Print or save as PDF</button></nav>
<header>
<h1>${esc(name)}</h1>
<p class="label">${esc(r.basics.label)}</p>
<div class="meta">
${loc ? `<span>${esc(loc)}</span>` : ''}
<span>Personal: <a href="mailto:${esc(EMAIL_PERSONAL)}">${esc(EMAIL_PERSONAL)}</a> · Academic: <a href="mailto:${EMAIL_ACADEMIC}">${EMAIL_ACADEMIC}</a></span>
<span>${link(r.basics.url, r.basics.url.replace(/^https?:[/][/]/, ''))} · ${profiles}</span>
</div>
<p class="summary">${esc(r.basics.summary)}</p>
</header>
${section('Experience', work)}
${section('Education', education)}
${section('Projects', projects)}
${section('Certifications', certs ? `<ul class="plain">${certs}</ul>` : '')}
${section('Awards', awards ? `<ul class="plain">${awards}</ul>` : '')}
${section('Talks and workshops', pubs ? `<ul class="plain">${pubs}</ul>` : '')}
${section('Skills', skills)}
${section('Languages', langs ? `<ul class="plain">${langs}</ul>` : '')}
<p style="margin-top:40px"><small>Generated from resume.json${r.meta?.lastModified ? `, last modified ${esc(r.meta.lastModified)}` : ''}.</small></p>
</div>
</body>
</html>
`;

const out = resolve(root, 'public/cv');
mkdirSync(out, { recursive: true });
writeFileSync(resolve(out, 'index.html'), html);
console.log('wrote', resolve(out, 'index.html'), `(${work ? r.work.length : 0} roles, ${r.education.length} education entries)`);
