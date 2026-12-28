
import fs from "node:fs";
import path from "node:path";

const books = [
  {
    "id": 1,
    "title": "The Call of Cthulhu",
    "author": "H. P. Lovecraft",
    "query": "The Call of Cthulhu Lovecraft"
  },
  {
    "id": 2,
    "title": "At the Mountains of Madness",
    "author": "H. P. Lovecraft",
    "query": "At the Mountains of Madness Lovecraft"
  },
  {
    "id": 3,
    "title": "The Terror",
    "author": "Dan Simmons",
    "query": "The Terror Dan Simmons"
  },
  {
    "id": 4,
    "title": "Moby-Dick",
    "author": "Herman Melville",
    "query": "Moby-Dick Herman Melville"
  },
  {
    "id": 5,
    "title": "Twenty Thousand Leagues Under the Seas",
    "author": "Jules Verne",
    "query": "Twenty Thousand Leagues Under the Seas Jules Verne"
  },
  {
    "id": 6,
    "title": "The Old Man and the Sea",
    "author": "Ernest Hemingway",
    "query": "The Old Man and the Sea Hemingway"
  },
  {
    "id": 7,
    "title": "Life of Pi",
    "author": "Yann Martel",
    "query": "Life of Pi Yann Martel"
  },
  {
    "id": 8,
    "title": "The Perfect Storm",
    "author": "Sebastian Junger",
    "query": "The Perfect Storm Sebastian Junger"
  },
  {
    "id": 9,
    "title": "Into Thin Air",
    "author": "Jon Krakauer",
    "query": "Into Thin Air Jon Krakauer"
  },
  {
    "id": 10,
    "title": "Endurance",
    "author": "Alfred Lansing",
    "query": "Endurance Shackleton Alfred Lansing"
  },
  {
    "id": 11,
    "title": "Annihilation",
    "author": "Jeff VanderMeer",
    "query": "Annihilation Jeff VanderMeer"
  },
  {
    "id": 12,
    "title": "Solaris",
    "author": "Stanisław Lem",
    "query": "Solaris Stanislaw Lem"
  },
  {
    "id": 13,
    "title": "Sphere",
    "author": "Michael Crichton",
    "query": "Sphere Michael Crichton"
  },
  {
    "id": 14,
    "title": "Jaws",
    "author": "Peter Benchley",
    "query": "Jaws Peter Benchley"
  },
  {
    "id": 15,
    "title": "Treasure Island",
    "author": "Robert Louis Stevenson",
    "query": "Treasure Island Robert Louis Stevenson"
  },
  {
    "id": 16,
    "title": "The Rime of the Ancient Mariner",
    "author": "Samuel Taylor Coleridge",
    "query": "The Rime of the Ancient Mariner Coleridge"
  },
  {
    "id": 17,
    "title": "The Fisherman",
    "author": "John Langan",
    "query": "The Fisherman John Langan"
  },
  {
    "id": 18,
    "title": "Dead Wake",
    "author": "Erik Larson",
    "query": "Dead Wake Erik Larson"
  }
];
const outDir = "/workspace/mercusuar-1924/public/covers";
fs.mkdirSync(outDir, { recursive: true });

function jpegDimensions(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      const h = (buf[i + 5] << 8) | buf[i + 6];
      const w = (buf[i + 7] << 8) | buf[i + 8];
      return { w, h };
    }
    const len = (buf[i + 2] << 8) | buf[i + 3];
    if (len < 2) break;
    i += 2 + len;
  }
  return null;
}

async function fetchCover(book) {
  const num = String(book.id).padStart(2, "0");
  const outPath = path.join(outDir, num + ".jpg");
  const searchUrl = "https://openlibrary.org/search.json?q=" + encodeURIComponent(book.query) + "&limit=10";
  const res = await fetch(searchUrl, { headers: { "User-Agent": "Mercusuar1924/1.0" } });
  if (!res.ok) throw new Error("Search failed " + res.status);
  const data = await res.json();
  const candidates = [];
  for (const doc of data.docs || []) {
    if (doc.cover_i) candidates.push("https://covers.openlibrary.org/b/id/" + doc.cover_i + "-L.jpg?default=false");
    if (doc.isbn && doc.isbn.length) {
      for (const isbn of doc.isbn.slice(0, 2)) {
        candidates.push("https://covers.openlibrary.org/b/isbn/" + isbn + "-L.jpg?default=false");
      }
    }
  }
  for (const url of candidates) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "Mercusuar1924/1.0" } });
      if (!r.ok) continue;
      const arr = new Uint8Array(await r.arrayBuffer());
      if (arr.length < 5120) continue;
      const dims = jpegDimensions(arr);
      if (!dims || dims.w < 150 || dims.h < 200) continue;
      fs.writeFileSync(outPath, arr);
      return { id: book.id, title: book.title, bytes: arr.length, w: dims.w, h: dims.h, ok: true };
    } catch {}
  }
  return { id: book.id, title: book.title, ok: false };
}

const results = [];
for (let i = 0; i < books.length; i += 4) {
  const chunk = books.slice(i, i + 4);
  const r = await Promise.all(chunk.map(fetchCover));
  results.push(...r);
}
console.log(JSON.stringify(results, null, 2));
const failed = results.filter(r => !r.ok);
console.log("TOTAL OK:", results.filter(r => r.ok).length, "/ 18, FAILED:", failed.length);
