import fs from 'node:fs';

function extract(xmlPath, outPath) {
  const xml = fs.readFileSync(xmlPath, 'utf8');
  const lines = [];
  const paras = xml.split(/<w:p[ >/]/);
  for (const p of paras) {
    const texts = [...p.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map(m => m[1]);
    if (texts.length) {
      lines.push(texts.join('').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'"));
    }
  }
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
}

extract('temp_cdc/word/document.xml', 'temp_cdc_clean.txt');
extract('temp_enonce/word/document.xml', 'temp_enonce_clean.txt');
console.log('Extracted successfully');
