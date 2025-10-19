/**
 * Script para gerar hash de senha SHA256
 * 
 * Uso: node scripts/generate-password-hash.js <senha>
 * Exemplo: node scripts/generate-password-hash.js admin123
 */

const CryptoJS = require('crypto-js');

const password = process.argv[2];

if (!password) {
  console.error('❌ Erro: Forneça uma senha como argumento');
  console.log('Uso: node scripts/generate-password-hash.js <senha>');
  console.log('Exemplo: node scripts/generate-password-hash.js admin123');
  process.exit(1);
}

const hash = CryptoJS.SHA256(password).toString();

console.log('\n✅ Hash gerado com sucesso!\n');
console.log('Senha:', password);
console.log('Hash:', hash);
console.log('\n📋 Use este hash no campo "password" do Firestore');
console.log('\nExemplo de documento no Firestore:');
console.log(JSON.stringify({
  email: "admin@fastcine.com",
  password: hash,
  name: "Administrador",
  phone: "(11) 99999-9999",
  role: "admin",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
}, null, 2));
console.log('');

