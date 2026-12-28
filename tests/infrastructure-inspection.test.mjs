import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

// Load the production functions without modifying global DOM or module state.
const require = createRequire(import.meta.url);
function load(file, modules = {}, globals = {}) {
  const { outputText } = ts.transpileModule(readFileSync('src/' + file, 'utf8'), {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const result = {};
  const resolve = id => modules[id] ?? (id.endsWith('.css') ? {} : require(id));
  new Function('exports', 'require', ...Object.keys(globals), outputText)(result, resolve, ...Object.values(globals));
  return result;
}
const data = load('content/inspection.ts');
const { inspectionPhotos, sources, decisions } = data;
const drawing = globals => load('components/inspectionDrawing.ts', { '@/content/inspection': data }, globals);

test('the inspection examples retain the original JPEGs, three full masks and the joint detail mask', () => {
  const hashes = {
    'TW01.jpg': '516e022b7ec71a3880a0796bf62d0d5012a3143e8ce00538e1a88daf85c1be1f',
    'TW01.png': '99e38e910370a79349e9406290ea9b94cd6dd34d0c058319aa1338669eb7f069',
    'TW03.jpg': '7529ef11a71c6cb4a62b633f41d2fcd6704473679b87b7a18a4fa1b3692086e9',
    'TW03.png': 'b8f2b98cbda71e0557f71652f2504fb118ddefdb896c1307d4cbb930e0bd7bfb',
    'TW08.jpg': 'd8922af86383b090e3425a272f008ac4e0f13fe3c2c81723e6664c01734fe64a',
    'TW08.png': '4247968cafad0c592b755236b54f172ecb5571cbf747722ac38aabc20910bcd9',
    'TW08-detail.png': 'f4170360517cd6e1caa919863c712e0788a04d13c5414b84dba0af6c6c2a5645',
    'OR01.jpg': 'c3fe4c13313c971033e130cf23d5e12cd0eb97e04cde858ad45a1abbf5adb4cb',
  };
  const { folder } = drawing();
  for (const [name, digest] of Object.entries(hashes)) {
    const bytes = readFileSync('public' + folder + '/' + name);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, name);
  }
});

const noop = () => {};
test('original point and box prompts scale independently on each axis, with no prompt for the overview', () => {
  assert.deepEqual(inspectionPhotos.map(({id,point,box}) => [id,point,box]), [
    ['TW01', [389,382], [158,213,770,685]],
    ['TW03', [696,586], [492,505,945,680]],
    ['TW08', [625,508], [335,372,974,711]],
    ['OR01', null, null],
  ]);
  assert.equal(inspectionPhotos[3].en.flag, 'No AI suggestion');
  assert.equal(inspectionPhotos[3].zh.flag, 'AI 未標示異狀');
  const { paint } = drawing();
  for (const item of inspectionPhotos) {
    let point = null, box = null;
    const ctx = {
      drawImage: noop, save: noop, restore: noop, setLineDash: noop, beginPath: noop, fill: noop, stroke: noop,
      strokeRect(x,y,w,h) { box = [x/2,y,x/2+w/2,y+h]; },
      arc(x,y) { point = [x/2,y]; },
    };
    paint({ getContext: () => ctx }, item, { photo: {}, mask: { width: 2000, height: 1000 } }, 'prompt', []);
    assert.deepEqual(point, item.point);
    assert.deepEqual(box, item.box);
    if (item.id === 'TW08') {
      paint({ getContext: () => ctx }, item, { photo: {}, mask: { width: 1212, height: 404 } }, 'prompt', [], true);
      assert.deepEqual(point, [210,251]);
      assert.deepEqual(box, [190,244,588,328]);
    }
  }
});

test('the service card opens the localized route with matching canonical and alternate links', () => {
  const construction = load('content/construction.ts');
  const { default: Gallery } = load('components/ConstructionGallery.tsx', {
    '@/content/construction': construction, '@/content/serviceInquiries': load('content/serviceInquiries.ts'),
    'next/image': () => null, 'next/link': 'a', './StrideIcon': () => null,
    './ServiceExamples': () => null, './ConstructionFilm': { duration: {}, filmTitles: () => ({}) },
  });
  const route = load('app/[locale]/services/infrastructure-inspection/page.tsx', {
    '@/i18n': { isLocale: () => true }, '@/components/BridgeViewer': ({locale}) => locale, 'next/navigation': {},
  });
  for (const locale of ['en','zh']) {
    const props = { params: { locale } };
    const target = '/' + locale + '/services/infrastructure-inspection';
    const { title, alternates } = route.generateMetadata(props);
    const service = construction.services.find(s => s.id === 'bridge')[locale];
    assert.ok(title.includes(service.name));
    assert.equal(alternates.canonical, target);
    assert.equal(alternates.languages[locale === 'zh' ? 'zh-Hant' : 'en'], target);
    const cards = renderToStaticMarkup(createElement(Gallery, { locale })).split('</article>');
    const card = cards.find(c => c.includes(service.name));
    assert.ok(card?.includes('href="' + target + '"'), locale);
    assert.ok(renderToStaticMarkup(createElement(route.default, props)).includes('>' + locale + '</main>'));
  }
});

test('downloaded bilingual registers retain edits, prompt values, quoted notes and per-photo credits', async () => {
  assert.deepEqual(sources, {
    tw: 'https://data.gov.tw/dataset/174913', ogdl: 'https://data.gov.tw/license',
    or: 'https://www.flickr.com/photos/28364885@N02/51874770682/', cc: 'https://creativecommons.org/licenses/by/2.0/',
  });
  for (const locale of ['en','zh']) {
    let file;
    const { exportRegister } = drawing({
      URL: { createObjectURL: blob => blob },
      document: { body: { appendChild: noop }, createElement: () => ({ click() { file = this; }, remove: noop }) },
      window: { setTimeout: noop },
    });
    const notes = ['Beam, "A"\n查核', '=1+1', '\t@SUM(1)', ' +23'];
    const rows = notes.map((note,i) => ({ status: i+1, note, strokes: i ? [] : [{}], detail: i === 2 }));
    exportRegister(locale, rows);
    assert.ok(file.download.endsWith(locale + '.csv'));
    const csv = await file.href.text();
    assert.ok(csv.startsWith(locale === 'en' ? '"Photo ID"' : '"照片編號"'));
    assert.ok(csv.includes('"389 382","158 213 770 685"'));
    assert.ok(csv.includes('"625 508","335 372 974 711"'));
    assert.ok(csv.includes('"210 251","190 244 588 328","173 219 600 351"'));
    assert.match(csv, locale === 'en' ? /manually revised point and box/ : /人工重設提示點與框/);
    assert.match(csv, locale === 'en' ? /cold joint confirmed on site/ : /現場確認為冷縫/);
    assert.ok(csv.includes('"Beam, ""A""\n查核","' + (locale === 'en' ? 'Edited' : '已編輯') + '"'));
    for (const note of notes.slice(1)) assert.ok(csv.includes('"' + "'" + note + '"'));
    for (const [i, item] of inspectionPhotos.entries()) {
      const start = csv.indexOf('"' + item.id + '"');
      assert.ok(start >= 0);
      const record = csv.slice(start).split('\r\n')[0];
      const credits = item.box ? [sources.tw, sources.ogdl, locale === 'en' ? 'Taiwan Freeway Bureau' : '交通部高速公路局', item.figure] : [sources.or, sources.cc, 'OregonDOT'];
      for (const field of [item[locale].component, decisions[locale][rows[i].status], ...credits]) assert.ok(record.includes(field), field);
    }
    rows[2].detail = false;
    exportRegister(locale, rows);
    assert.doesNotMatch(await file.href.text(), /210 251|190 244 588 328|173 219 600 351|manually revised|人工重設/);
  }
});

test('saved PNGs identify the selected photo, review decision, source and licence', () => {
  const lines = [], downloads = [];
  const ctx = {
    drawImage: noop, fillRect: noop, fillText: text => lines.push(text), putImageData: noop,
    beginPath: noop, arc: noop, fill: noop,
    getImageData: () => ({ data: [0,0,0,0] }), createImageData: () => ({ data: [] }),
  };
  const { exportImage } = drawing({
    URL: { createObjectURL: blob => blob }, window: { setTimeout: noop },
    document: { body: { appendChild: noop }, createElement: () => ({
      getContext: () => ctx, toBlob: (cb,type) => cb(new Blob([], { type })),
      click() { downloads.push([this.download,this.href.type]); }, remove: noop,
    }) },
  });
  for (const [item,locale] of [[inspectionPhotos[2],'zh'], [inspectionPhotos[2],'en'], [inspectionPhotos[3],'en']]) {
    lines.length = 0;
    const layers = { photo: {}, mask: { width: 640, height: 480 } };
    const strokes = item.box ? [{erase: false, size: 2, points: [[10,10]]}] : [];
    exportImage(locale, item, layers, { status: 2, strokes, detail: !!item.box, note: '' });
    if (item.id === 'TW08') {
      const caption = lines.join(' ');
      assert.match(caption, locale === 'en' ? /Possible crack.*cold joint/ : /疑似裂縫.*冷縫/);
      assert.match(caption, locale === 'en' ? /Crop with manually revised point and box.*Edited/ : /局部裁切，人工重設提示點與框.*已編輯/);
    }
    assert.deepEqual(downloads.pop(), ['PrimeStride-' + item.id + '-' + locale + '.png','image/png']);
    const credits = item.box ? [sources.tw, sources.ogdl, item.figure] : [sources.or, sources.cc, 'OregonDOT'];
    for (const text of [item.id, decisions[locale][2], ...credits]) assert.ok(lines.some(line => line.includes(text)), text);
  }
});
