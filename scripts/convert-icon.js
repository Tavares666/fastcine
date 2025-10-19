const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function convertIcon() {
  try {
    const svgPath = path.join(__dirname, '../assets/images/icon-blue.svg');
    const pngPath = path.join(__dirname, '../assets/images/icon.png');
    
    // Ler o SVG
    const svgBuffer = fs.readFileSync(svgPath);
    
    // Converter para PNG
    await sharp(svgBuffer)
      .resize(1024, 1024)
      .png()
      .toFile(pngPath);
    
    console.log('Ícone PNG azul criado com sucesso!');
    console.log('Arquivo salvo em:', pngPath);
    
    // Também criar versões menores para diferentes tamanhos
    const sizes = [512, 256, 128, 64, 32];
    
    for (const size of sizes) {
      const outputPath = path.join(__dirname, `../assets/images/icon-${size}.png`);
      await sharp(svgBuffer)
        .resize(size, size)
        .png()
        .toFile(outputPath);
      console.log(`Ícone ${size}x${size} criado:`, outputPath);
    }
    
  } catch (error) {
    console.error('Erro ao converter ícone:', error);
  }
}

convertIcon();

