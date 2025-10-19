// Script para criar ícone do carcará em diferentes tamanhos
const fs = require('fs');
const path = require('path');

// SVG do carcará otimizado para ícone
const carcaraSVG = `<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="shieldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#1e3a8a;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#1e40af;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#1d4ed8;stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <!-- Escudo -->
  <path d="M256 32 L400 80 L400 320 C400 400 256 480 256 480 C256 480 112 400 112 320 L112 80 Z" 
        fill="url(#shieldGradient)" 
        stroke="#1e3a8a" 
        stroke-width="4"/>
  
  <!-- Carcará - Cabeça -->
  <path d="M280 160 C320 150 340 180 335 200 C330 220 300 230 280 225" 
        fill="#ffffff" 
        opacity="0.95"/>
  
  <!-- Carcará - Bico -->
  <path d="M335 200 L350 195 L355 205 L340 210 Z" 
        fill="#ffffff" 
        opacity="0.95"/>
  
  <!-- Carcará - Corpo principal -->
  <path d="M280 225 C320 220 360 250 355 290 C350 330 320 350 280 345 C240 350 210 330 205 290 C200 250 240 220 280 225" 
        fill="#ffffff" 
        opacity="0.95"/>
  
  <!-- Carcará - Asa direita (principal) -->
  <path d="M355 290 C380 280 390 310 385 340 C380 370 355 385 325 380" 
        fill="#ffffff" 
        opacity="0.9"/>
  
  <!-- Carcará - Asa esquerda (menor) -->
  <path d="M205 290 C180 280 170 310 175 340 C180 370 205 385 235 380" 
        fill="#ffffff" 
        opacity="0.9"/>
  
  <!-- Carcará - Detalhes das penas -->
  <path d="M300 250 C310 245 315 255 310 265" 
        fill="#1e3a8a" 
        opacity="0.4"/>
  <path d="M320 270 C330 265 335 275 330 285" 
        fill="#1e3a8a" 
        opacity="0.4"/>
  <path d="M340 290 C350 285 355 295 350 305" 
        fill="#1e3a8a" 
        opacity="0.4"/>
  
  <!-- Carcará - Cauda -->
  <path d="M280 345 C290 360 300 375 295 385 C290 395 280 390 275 380" 
        fill="#ffffff" 
        opacity="0.9"/>
  
  <!-- Carcará - Pés/Garras -->
  <path d="M270 345 L265 360 L270 365 L275 360 Z" 
        fill="#1e3a8a" 
        opacity="0.8"/>
  <path d="M290 345 L285 360 L290 365 L295 360 Z" 
        fill="#1e3a8a" 
        opacity="0.8"/>
</svg>`;

// Função para criar o arquivo SVG
function createCarcaraIcon() {
  try {
    // Criar o arquivo SVG principal
    const svgPath = path.join(__dirname, '..', 'assets', 'images', 'carcara-icon.svg');
    fs.writeFileSync(svgPath, carcaraSVG);
    console.log('✅ SVG do carcará criado:', svgPath);
    
    // Criar versão simplificada para favicon
    const faviconSVG = `<svg width="32" height="32" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="shieldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#1e3a8a;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#1e40af;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#1d4ed8;stop-opacity:1" />
        </linearGradient>
      </defs>
      
      <path d="M256 32 L400 80 L400 320 C400 400 256 480 256 480 C256 480 112 400 112 320 L112 80 Z" 
            fill="url(#shieldGradient)" 
            stroke="#1e3a8a" 
            stroke-width="8"/>
      
      <path d="M280 160 C320 150 340 180 335 200 C330 220 300 230 280 225" 
            fill="#ffffff"/>
      
      <path d="M335 200 L350 195 L355 205 L340 210 Z" 
            fill="#ffffff"/>
      
      <path d="M280 225 C320 220 360 250 355 290 C350 330 320 350 280 345 C240 350 210 330 205 290 C200 250 240 220 280 225" 
            fill="#ffffff"/>
      
      <path d="M355 290 C380 280 390 310 385 340 C380 370 355 385 325 380" 
            fill="#ffffff"/>
      
      <path d="M205 290 C180 280 170 310 175 340 C180 370 205 385 235 380" 
            fill="#ffffff"/>
      
      <path d="M280 345 C290 360 300 375 295 385 C290 395 280 390 275 380" 
            fill="#ffffff"/>
      
      <path d="M270 345 L265 360 L270 365 L275 360 Z" 
            fill="#1e3a8a"/>
      <path d="M290 345 L285 360 L290 365 L295 360 Z" 
            fill="#1e3a8a"/>
    </svg>`;
    
    const faviconPath = path.join(__dirname, '..', 'assets', 'images', 'carcara-favicon.svg');
    fs.writeFileSync(faviconPath, faviconSVG);
    console.log('✅ Favicon do carcará criado:', faviconPath);
    
    // Criar versão para splash screen
    const splashSVG = `<svg width="1024" height="1024" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="shieldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#1e3a8a;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#1e40af;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#1d4ed8;stop-opacity:1" />
        </linearGradient>
      </defs>
      
      <path d="M256 32 L400 80 L400 320 C400 400 256 480 256 480 C256 480 112 400 112 320 L112 80 Z" 
            fill="url(#shieldGradient)" 
            stroke="#1e3a8a" 
            stroke-width="6"/>
      
      <path d="M280 160 C320 150 340 180 335 200 C330 220 300 230 280 225" 
            fill="#ffffff" 
            opacity="0.95"/>
      
      <path d="M335 200 L350 195 L355 205 L340 210 Z" 
            fill="#ffffff" 
            opacity="0.95"/>
      
      <path d="M280 225 C320 220 360 250 355 290 C350 330 320 350 280 345 C240 350 210 330 205 290 C200 250 240 220 280 225" 
            fill="#ffffff" 
            opacity="0.95"/>
      
      <path d="M355 290 C380 280 390 310 385 340 C380 370 355 385 325 380" 
            fill="#ffffff" 
            opacity="0.9"/>
      
      <path d="M205 290 C180 280 170 310 175 340 C180 370 205 385 235 380" 
            fill="#ffffff" 
            opacity="0.9"/>
      
      <path d="M280 345 C290 360 300 375 295 385 C290 395 280 390 275 380" 
            fill="#ffffff" 
            opacity="0.9"/>
      
      <path d="M270 345 L265 360 L270 365 L275 360 Z" 
            fill="#1e3a8a" 
            opacity="0.8"/>
      <path d="M290 345 L285 360 L290 365 L295 360 Z" 
            fill="#1e3a8a" 
            opacity="0.8"/>
    </svg>`;
    
    const splashPath = path.join(__dirname, '..', 'assets', 'images', 'carcara-splash.svg');
    fs.writeFileSync(splashPath, splashSVG);
    console.log('✅ Splash screen do carcará criado:', splashPath);
    
    console.log('\n🎯 Próximos passos:');
    console.log('1. Converta os SVGs para PNG usando uma ferramenta online');
    console.log('2. Atualize o app.json com os novos ícones');
    console.log('3. Teste o app com o novo ícone');
    
  } catch (error) {
    console.error('❌ Erro ao criar ícones do carcará:', error);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  createCarcaraIcon();
}

module.exports = { createCarcaraIcon };
