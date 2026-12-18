// Run node _src/build.js after editing lessons, visuals, fixes or the tutor template.
// Check in generated pages so GitHub Pages and local copies need no build server.
const fs = require('node:fs');
const path = require('node:path');
const lessons = require('./lessons');
const visuals = require('./visuals');
const steps = require('../steps');
const fixes = require('../fixes');
process.chdir(path.resolve(__dirname, '..'));

const base = 'https://malinthann.github.io/rubiks-cube-guide/';
const pdf = 'Rubiks_Cube_Easy_Formulas_Guide.pdf';
const home = {
  path: '', title: 'How to Solve a 3×3 Rubik’s Cube | Free 3D Beginner Guide',
  description: 'Solve a 3×3 Rubik’s Cube in eight steps. Follow 3D arrows and spoken moves, find fixes for stuck pieces, or print the illustrated PDF guide.',
  image: 'step8_cube_solved'
};
const slides = {
  path: 'slides.html', title: '3×3 Rubik’s Cube Instructions in Pictures | 12 Beginner Slides',
  description: 'Swipe through 12 illustrated slides for the beginner method, from the first four moves to the last yellow corners. Open any step in the 3D cube tutor.',
  image: 'step1_daisy'
};
const pages = [home, ...lessons, slides];
const photos = {
  step1_daisy: [700,460,'Four white edge pieces surrounding the yellow center'],
  s2_match: [620,400,'White petal lined up with the orange center'],
  step2_white_cross: [700,460,'White cross with each side color aligned'],
  s3_sandwich: [540,360,'White corner above the two matching side centers'],
  step3_white_layer: [700,460,'White face and matching first row on each side'],
  s4_match: [620,400,'Top edge aligned with its side center before insertion'],
  step4_second_layer: [660,440,'Completed bottom and middle rows of the cube'],
  s5_L: [600,390,'Yellow edges forming an L at the back and left'],
  step5_yellow_cross: [620,420,'Four yellow edges forming a cross on top'],
  s6_adj: [580,380,'Two matching yellow edges at the back and right'],
  step6_sune_aligned: [620,420,'Yellow cross with matching side centers'],
  step7_good_corner: [660,440,'Yellow corner between its matching side centers'],
  step8_flip_white_up: [660,440,'Cube flipped with the white center on top'],
  s8_down: [600,390,'Bottom layer turning to bring the next corner to the front-right'],
  step8_cube_solved: [660,440,'Solved 3×3 Rubik’s Cube']
};
const escape = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function imageTags(html) {
  return html.replace(/<img src="assets\/(\w+)\.jpg"[^>]*>/g, (_, key) => {
    const [w,h,alt] = photos[key];
    return `<img src="assets/${key}.jpg" width="${w}" height="${h}" alt="${escape(alt)}" loading="lazy" decoding="async">`;
  });
}
function metadata(page) {
  const url = base + page.path;
  const image = base + 'assets/' + page.image + '.jpg';
  const [width, height, alt] = photos[page.image];
  const data = {
    '@context': 'https://schema.org', '@type': 'WebPage', url, name: page.title,
    description: page.description, inLanguage: 'en', image,
    isPartOf: { '@type': 'WebSite', name: 'Cube Guide', url: base },
    about: { '@type': 'Thing', name: '3×3 Rubik’s Cube' }
  };
  if (page === home) {
    data.mainEntity = {
      '@type':'ItemList', name:'Eight steps to solve a 3×3 Rubik’s Cube',
      itemListElement: lessons.map((l,i) => ({'@type':'ListItem', position:i+1, name:steps[i].title, url:base+l.path}))
    };
  } else {
    data.breadcrumb = {
      '@type':'BreadcrumbList',
      itemListElement: [home,page].map((p,i) => ({'@type':'ListItem',position:i+1,name:i?p.title:'Cube Guide',item:base+p.path}))
    };
  }
  return {data, width, height, alt};
}
function head(page) {
  const {data, width, height, alt} = metadata(page);
  const {url, image} = data;
  const title = escape(data.name), description = escape(data.description);
  return `<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="assets/cube.svg">
<meta name="robots" content="max-image-preview:large">
<meta property="og:site_name" content="Cube Guide">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="${width}">
<meta property="og:image:height" content="${height}">
<meta property="og:image:alt" content="${escape(alt)}">
<meta name="twitter:card" content="summary">
<script type="application/ld+json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>`;
}

// Prebuild the changing parts of the tutor from the same source as the static pages.
const routes = {};
const template = fs.readFileSync('_src/tutor.html','utf8');
for (const page of [home, ...lessons]) {
  const isHome = page === home;
  const i = isHome ? 0 : lessons.indexOf(page);
  const step = steps[i], lesson = lessons[i], id = step.id;
  const visual = visuals[id];
  const tabs = lessons.map((l,j) =>
    `      <a class="stab${i===j?' active':''}" href="${l.path}"${i===j?' aria-current="step"':''}>${steps[j].pill}</a>`).join('\n');
  const overview = isHome ? `<details class="overview">
    <summary>All 8 steps for beginners</summary>
    <ol>
${lessons.map((l,j)=>`      <li><a href="${l.path}">${steps[j].title}</a> · ${l.overview}</li>`).join('\n')}
    </ol>
    <a href="slides.html">View all 12 illustrated slides</a><br>
    <a href="${pdf}">Print the formulas and fixes (PDF)</a>
  </details>` : '';
  const guide = `      <div class="guide-visual">
        ${imageTags(visual.html.trim())}
        <ul class="instructions">
${lesson.instructions.map(text=>`          <li>${text.replace(/ (↑|↓|←|→)/g,"&nbsp;$1")}</li>`).join('\n')}
        </ul>
      </div>
      <a class="all-slides-link" href="slides.html#${visual.slideNum}">View slides →</a>
      <h3 class="sheet-sec-lbl">Troubleshooting</h3>
${fixes[id].map(({q,a,demo})=>{
  if (demo !== undefined && !step.cases[demo]) throw Error(q);
  return `      <details class="fix-card">
        <summary class="fix-q">${q}</summary>
        <div class="fix-a">${a}</div>${demo === undefined ? '' : `
        <button type="button" class="fix-demo-btn" onclick="launchFixDemo(${demo})">▶ Show in 3D</button>`}
      </details>`;
}).join('\n')}
      <div class="reference">
        <a href="https://www.youtube.com/watch?v=iAa7_mDgjTw&amp;t=${step.ytStart}s">Watch Step ${id} with SoupTimmy ↗</a>
      </div>`;
  const prev = i ? lessons[i-1].path : './';
  const next = lessons[i+1]?.path || './';
  const bottom = (isHome ? '<button class="bnav prev" disabled>← Back</button>' :
    `<a class="bnav prev" href="${prev}">← ${i?'Back':'Home'}</a>`) +
    `\n    <a class="bnav next" href="${next}">${steps[i+1] ? steps[i+1].pill+' →' : 'Start over'}</a>`;
  const values = {
    id, head:head(page), tabs, heading:isHome?'How to solve a 3×3 Rubik’s Cube':step.title,
    title:step.title, goal:step.goal, hold:step.hold, overview, guide, bottom,
  };
  routes[page.path] = {
    id, ...metadata(page), heading: values.heading, bottom, overview,
    // The home page uses the same step and guide as the daisy page.
    guide: isHome ? undefined : guide
  };
  const html = template.replace(/{{(\w+)}}/g, (_,key)=>{
    if (!(key in values)) throw Error(key);
    return values[key];
  });
  fs.writeFileSync(page.path || 'index.html',html);
}
fs.writeFileSync('routes.js', '// Generated by _src/build.js. Do not edit directly.\n' +
  'const TUTOR_ROUTES = ' + JSON.stringify(routes, null, 2) + ';\n');

let deck = fs.readFileSync(slides.path,'utf8');
deck = deck.replace(/<!-- page metadata -->[\s\S]*?<!-- end metadata -->/, `<!-- page metadata -->
${head(slides)}
<!-- end metadata -->`);
deck = deck.replace(/(<section class="slide[^>]+data-step="(\d)"[\s\S]*?<a class="try3d" href=")[^"?]+/g, (_,prefix,n)=>prefix+lessons[n-1].path);
fs.writeFileSync(slides.path, imageTags(deck));
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages.map(p=>p.path),pdf].map(p=>'  <url><loc>'+base+p+'</loc></url>').join('\n')}
</urlset>
`);

// Keep the offline bundle version in sync with every generated page and asset.
const assets=[...fs.readdirSync('.').filter(f=>f!=='sw.js'&&/\.(js|html|pdf|webmanifest|css)$/.test(f)),
  ...fs.readdirSync('assets').filter(f=>!f.startsWith('.')).map(f=>'assets/'+f)].sort();
const worker=fs.readFileSync('_src/worker.js','utf8');
const hash=require('node:crypto').createHash('sha256').update(worker);
for(const file of assets)hash.update(file).update(fs.readFileSync(file));
fs.writeFileSync('sw.js',worker.replace('__VERSION__',hash.digest('hex').slice(0,12)).replace('__FILES__',JSON.stringify(assets)));
