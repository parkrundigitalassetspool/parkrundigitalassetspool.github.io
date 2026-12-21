import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const sheetUrl = 'https://docs.google.com/spreadsheets/d/1XsDamfL07EBq4zfZMLqP_AIGGUTn1PE-NvUebYzlMAw/gviz/tq?tqx=out:json&gid=0';
const outputPath = fileURLToPath(new URL('../inspiration-data.js', import.meta.url));
const headers = ['Beschreibung', 'Kanal', 'Format', 'Creator parkrun', 'Canva Link'];

async function getSheetRows() {
  const response = await fetch(sheetUrl, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Google Sheets returned HTTP ${response.status}`);

  const text = await response.text();
  const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?\s*$/);
  if (!match) throw new Error('Google Sheets returned an unexpected response');

  const result = JSON.parse(match[1]);
  if (result.status !== 'ok' || !Array.isArray(result.table?.rows)) {
    throw new Error('Google Sheets did not return a valid table');
  }
  return result.table.rows;
}

function getValue(row, index) {
  return String(row.c?.[index]?.v ?? '').trim();
}

function getDesignUrl(value, rowNumber) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Sheet row ${rowNumber} has an invalid Canva link`);
  }
  if (url.protocol !== 'https:' || !['canva.com', 'www.canva.com'].includes(url.hostname)) {
    throw new Error(`Sheet row ${rowNumber} must link to Canva over HTTPS`);
  }
  return url.href;
}

async function getEmbedUrl(designUrl, rowNumber) {
  try {
    const url = new URL('https://www.canva.com/_oembed');
    url.searchParams.set('url', designUrl);
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const metadata = await response.json();
    const src = metadata.html?.match(/<iframe\b[^>]*\bsrc="([^"]+)"/i)?.[1];
    if (!src) throw new Error('no embed URL was returned');

    const embed = new URL(src.replaceAll('&amp;', '&'));
    if (embed.protocol !== 'https:' || embed.hostname !== 'www.canva.com' ||
        !/^\/design\/[\w-]+\/[\w-]+\/view$/.test(embed.pathname)) {
      throw new Error('the embed URL was not a supported Canva design');
    }
    return embed.href;
  } catch (error) {
    console.warn(`Sheet row ${rowNumber}: Canva preview unavailable (${error.message})`);
    return null;
  }
}

async function main() {
  const rows = await getSheetRows();
  if (!rows.length) throw new Error('Google Sheets is empty');

  const columns = headers.map((header) => {
    const index = rows[0].c?.findIndex((cell) => cell?.v === header) ?? -1;
    if (index < 0) throw new Error(`Google Sheets is missing the "${header}" column`);
    return index;
  });

  const designs = [];
  for (const [index, row] of rows.slice(1).entries()) {
    const [description, channel, format, creator, link] = columns.map((column) => getValue(row, column));
    if (![description, channel, format, creator, link].some(Boolean)) continue;
    const rowNumber = index + 2;
    if (!description || !link) {
      throw new Error(`Sheet row ${rowNumber} needs a description and Canva link`);
    }

    const url = getDesignUrl(link, rowNumber);
    designs.push({ description, channel, format, creator, url, embedUrl: await getEmbedUrl(url, rowNumber) });
  }

  const json = JSON.stringify(designs, null, 2).replaceAll('<', '\\u003c')
    .replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029');
  await writeFile(outputPath, `window.inspirationDesigns = ${json};\n`, 'utf8');
  console.log(`Updated ${designs.length} inspiration designs.`);
}

main().catch((error) => {
  console.error(`Could not update inspiration: ${error.message}`);
  process.exitCode = 1;
});
