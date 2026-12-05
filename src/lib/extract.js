// Reads a PDF or PowerPoint file in the browser and suggests topics (one per slide or page).
// Nothing is uploaded anywhere. The file never leaves the computer.

export const MAX_BYTES = 50 * 1024 * 1024;

// Slide titles that are not real topics.
const SKIP = /^(agenda|outline|overview|contents?|table of contents|thank you|thanks|questions\??|q ?& ?a|references?|further reading|summary|recap|learning (objectives|outcomes)|objectives|today'?s? (topics|agenda))$/i;
const CONT = /\s*[\(\[]?\s*\b(cont\.?|continued)\s*[\)\]]?\s*$/i;

export const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const norm = (s) => clean(s).toLowerCase().replace(/[’']/g, "'");

export function fileKind(file) {
  const n = (file.name || '').toLowerCase();
  if (n.endsWith('.pdf')) return 'pdf';
  if (n.endsWith('.pptx')) return 'pptx';
  if (n.endsWith('.ppt')) return 'ppt';
  return 'other';
}

// Checks the file before reading it. Returns null if it is fine, or an error { title, message }.
export function checkFile(file) {
  const kind = fileKind(file);
  if (kind === 'other') return { title: 'This file type isn’t supported', message: 'Save it as a PDF or PowerPoint (.pptx) and try again, or add your topics by hand.' };
  if (kind === 'ppt') return { title: 'Old PowerPoint files can’t be read', message: 'Open the file in PowerPoint, choose Save As, pick .pptx, and try again. Or add your topics by hand.' };
  if (file.size > MAX_BYTES) return { title: 'This file is too big', message: 'Files can be up to 50 MB. Try a smaller file, or add your topics by hand.' };
  if (file.size === 0) return { title: 'This file is empty', message: 'Choose a file that has slides in it, or add your topics by hand.' };
  return null;
}

// slides: [{ title, lines: [text...], isTitleSlide }]  ->  topics [{ title, answer, prompt, source }]
export function topicsFromSlides(slides) {
  const cover = slides.length && (slides[0].isTitleSlide || slides[0].lines.length <= 1) ? [slides[0].title, ...slides[0].lines].join(' ') : '';
  const topics = [];
  const seen = new Map();
  slides.forEach((s, i) => {
    const title = clean(s.title).replace(CONT, '').trim();
    if (!title || title.length < 2 || title.length > 90) return;
    if (s.isTitleSlide || (i === 0 && s.lines.length <= 1)) return; // cover slide
    if (SKIP.test(title)) return;
    const lines = (s.lines || []).map((l) => clean(l).replace(/^[-–•▪●◦*·]+\s*/, '')).filter((l) => l && norm(l) !== norm(title));
    const key = norm(title);
    if (seen.has(key)) { // "(cont.)" or a repeated title: merge the text into the first one
      const t = topics[seen.get(key)];
      t.lines.push(...lines);
      return;
    }
    seen.set(key, topics.length);
    topics.push({ title, lines: [...lines], source: `Slide ${i + 1}` });
  });
  const out = topics.map((t) => {
    const body = t.lines.slice(0, 6).join('. ').replace(/\.\./g, '.');
    return {
      title: t.title,
      prompt: `Explain: ${t.title}`,
      answer: body ? (/[.!?]$/.test(body) ? body : body + '.') : 'Add your own notes for this topic.',
      source: t.source,
    };
  });
  out.cover = cover; // used to guess the course
  return out;
}

// ---------- PowerPoint (.pptx is a zip of XML files) ----------
const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

export function parseSlideXml(xml) {
  const shapes = xml.match(/<p:sp[ >][\s\S]*?<\/p:sp>/g) || [];
  let title = '';
  let isTitleSlide = false;
  const lines = [];
  for (const sp of shapes) {
    const ph = sp.match(/<p:ph\b[^>]*>/);
    const type = ph ? (ph[0].match(/\btype="([^"]+)"/) || [])[1] : null;
    const paras = (sp.match(/<a:p>[\s\S]*?<\/a:p>|<a:p [\s\S]*?<\/a:p>/g) || [])
      .map((p) => decode((p.match(/<a:t>[\s\S]*?<\/a:t>|<a:t [^>]*>[\s\S]*?<\/a:t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('')))
      .map(clean).filter(Boolean);
    if (type === 'title' || type === 'ctrTitle') {
      if (!title) title = paras.join(' ');
      if (type === 'ctrTitle') isTitleSlide = true;
    } else if (type === 'subTitle') {
      isTitleSlide = true;
      lines.push(...paras); // the subtitle often names the course
    } else if (!['sldNum', 'dt', 'ftr'].includes(type)) {
      lines.push(...paras);
    }
  }
  if (!title && lines.length) title = lines.shift(); // no title placeholder: use the first line
  return { title, lines, isTitleSlide };
}

export async function extractPptx(JSZip, data, onProgress = () => {}, isCancelled = () => false) {
  const zip = await JSZip.loadAsync(data);
  const names = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => Number(a.match(/(\d+)\.xml$/)[1]) - Number(b.match(/(\d+)\.xml$/)[1]));
  if (names.length === 0) throw new Error('No slides found in this file.');
  const slides = [];
  for (let i = 0; i < names.length; i++) {
    if (isCancelled()) throw new Error('cancelled');
    slides.push(parseSlideXml(await zip.files[names[i]].async('string')));
    onProgress((i + 1) / names.length);
  }
  return topicsFromSlides(slides);
}

// ---------- PDF ----------
// The title of a page is its biggest text. The rest of the page is the body.
export async function extractPdf(pdfjs, data, onProgress = () => {}, isCancelled = () => false) {
  const doc = await pdfjs.getDocument({ data }).promise;
  const slides = [];
  for (let p = 1; p <= doc.numPages; p++) {
    if (isCancelled()) throw new Error('cancelled');
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    // Group text pieces into lines by their vertical position.
    const rows = new Map();
    for (const it of content.items) {
      if (!it.str || !it.str.trim()) continue;
      const y = Math.round(it.transform[5] / 3) * 3;
      const size = Math.abs(it.transform[3]) || it.height || 0;
      const r = rows.get(y) || { y, x: it.transform[4], size: 0, text: '' };
      r.text += it.str + (it.hasEOL ? ' ' : '');
      r.size = Math.max(r.size, size);
      r.x = Math.min(r.x, it.transform[4]);
      rows.set(y, r);
    }
    const lines = [...rows.values()].sort((a, b) => b.y - a.y).filter((r) => clean(r.text));
    if (lines.length === 0) { onProgress(p / doc.numPages); continue; }
    const biggest = Math.max(...lines.map((l) => l.size));
    const titleLines = lines.filter((l) => l.size >= biggest * 0.95);
    const title = clean(titleLines.slice(0, 2).map((l) => l.text).join(' '));
    const rest = lines.filter((l) => !titleLines.includes(l)).map((l) => l.text);
    const onlyTitle = rest.length === 0;
    slides.push({ title, lines: rest, isTitleSlide: p === 1 && (onlyTitle || rest.length <= 1) });
    onProgress(p / doc.numPages);
  }
  // Pages with no text (for example slides saved as pictures) give no topics, so the screen shows the empty state.
  if (slides.length === 0) return [];
  return topicsFromSlides(slides);
}

// Called from the screen. Loads the libraries only when needed so the app starts fast.
export async function extractTopics(file, { onProgress, isCancelled } = {}) {
  const kind = fileKind(file);
  const data = await file.arrayBuffer();
  if (kind === 'pptx') {
    const JSZip = (await import('jszip')).default;
    return extractPptx(JSZip, data, onProgress, isCancelled);
  }
  if (kind === 'pdf') {
    const pdfjs = await import('pdfjs-dist');
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    return extractPdf(pdfjs, new Uint8Array(data), onProgress, isCancelled);
  }
  throw new Error('Unsupported file type.');
}
