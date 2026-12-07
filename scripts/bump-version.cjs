const fs = require('node:fs');
const path = require('node:path');

const footer = path.join(__dirname, '..', 'src', 'components', 'cards', 'AuthFooter.jsx');
const source = fs.readFileSync(footer, 'utf8');
const pattern = /Versión - 260\.(\d{2})\.(\d{2})/g;
const matches = [...source.matchAll(pattern)];

if (matches.length !== 1) {
  throw new Error('AuthFooter.jsx debe contener una sola versión con formato 260.AA.BB.');
}

const [, currentPart, currentCycle] = matches[0];
const part = Number(currentPart);
const cycle = Number(currentCycle);
if (part < 1 || part > 99 || cycle < 1 || cycle > 99 || (part === 99 && cycle === 99)) {
  throw new Error('La versión actual está fuera del rango admitido.');
}

const nextPart = part === 99 ? 1 : part + 1;
const nextCycle = part === 99 ? cycle + 1 : cycle;
const previous = matches[0][0];
const next = `Versión - 260.${String(nextPart).padStart(2, '0')}.${String(nextCycle).padStart(2, '0')}`;
fs.writeFileSync(footer, source.replace(previous, next), 'utf8');
console.log(`${previous} → ${next}`);
