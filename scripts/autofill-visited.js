#!/usr/bin/env node
// Script to autofill coordinates in src/data/visited.json using src/lib/geocode.ts mappings.
const fs = require('fs');
const path = require('path');

const visitedPath = path.resolve(__dirname, '../src/data/visited.json');
// Parse the TypeScript geocode file instead of requiring it (Node can't import .ts)
const geocodeFile = path.resolve(__dirname, '../src/lib/geocode.ts');
const geocodeText = fs.readFileSync(geocodeFile, 'utf8');
const coordRegex = /['"]([^'"]+)['"]:\s*\[\s*([0-9.+-]+)\s*,\s*([0-9.+-]+)\s*\]/g;
const geocode = { getCoordinatesForCity(name) {
  if (!name) return null;
  const key = name.trim().toLowerCase();
  let m;
  coordRegex.lastIndex = 0;
  while ((m = coordRegex.exec(geocodeText))) {
    if (m[1].toLowerCase() === key) return [parseFloat(m[2]), parseFloat(m[3])];
  }
  return null;
}};

function main() {
  const raw = fs.readFileSync(visitedPath, 'utf8');
  const visited = JSON.parse(raw);
  let changed = false;

  for (const [country, list] of Object.entries(visited)) {
    if (!Array.isArray(list)) continue;
    for (let i = 0; i < list.length; i++) {
      const entry = list[i];
      if (typeof entry === 'string') {
        const coords = geocode.getCoordinatesForCity(entry);
        if (coords) {
          list[i] = { name: entry, coordinates: coords };
          changed = true;
        }
      } else if (entry && typeof entry === 'object' && !entry.coordinates) {
        const coords = geocode.getCoordinatesForCity(entry.name || '');
        if (coords) {
          entry.coordinates = coords;
          changed = true;
        }
      }
    }
  }

  if (changed) {
    fs.writeFileSync(visitedPath, JSON.stringify(visited, null, 2));
    console.log('Updated visited.json with coordinates.');
  } else {
    console.log('No changes made (no matching geocodes found).');
  }
}

main();
