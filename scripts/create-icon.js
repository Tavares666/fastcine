const fs = require('fs');
const path = require('path');

// Criar um ícone PNG simples programaticamente
// Este é um placeholder - em produção você usaria uma biblioteca como sharp ou canvas

const iconSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="512" cy="512" r="512" fill="#3B82F6"/>
  <circle cx="512" cy="512" r="400" fill="#1D4ED8"/>
  <g transform="translate(312, 312)">
    <rect x="0" y="80" width="400" height="200" rx="20" fill="#FFFFFF"/>
    <rect x="20" y="100" width="40" height="160" rx="10" fill="#3B82F6"/>
    <rect x="340" y="100" width="40" height="160" rx="10" fill="#3B82F6"/>
    <circle cx="60" cy="140" r="15" fill="#3B82F6"/>
    <circle cx="60" cy="200" r="15" fill="#3B82F6"/>
    <circle cx="60" cy="260" r="15" fill="#3B82F6"/>
    <circle cx="360" cy="140" r="15" fill="#3B82F6"/>
    <circle cx="360" cy="200" r="15" fill="#3B82F6"/>
    <circle cx="360" cy="260" r="15" fill="#3B82F6"/>
    <circle cx="200" cy="180" r="50" fill="#FFFFFF"/>
    <polygon points="185,160 185,200 225,180" fill="#3B82F6"/>
  </g>
</svg>`;

// Salvar o SVG
fs.writeFileSync(path.join(__dirname, '../assets/images/icon-blue.svg'), iconSvg);

console.log('Ícone SVG azul criado com sucesso!');
console.log('Para converter para PNG, use uma ferramenta online ou instale sharp:');
console.log('npm install sharp');
console.log('Depois execute: node scripts/convert-icon.js');

