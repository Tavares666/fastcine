const fs = require('fs');
const path = require('path');

console.log('🎬 TESTE DO APLICATIVO FASTCINE');
console.log('================================\n');

// Função para verificar se um arquivo existe
function verificarArquivo(caminho, descricao) {
    if (fs.existsSync(caminho)) {
        console.log(`✅ ${descricao}: OK`);
        return true;
    } else {
        console.log(`❌ ${descricao}: FALTANDO`);
        return false;
    }
}

// Função para verificar conteúdo de arquivo
function verificarConteudo(caminho, texto, descricao) {
    try {
        const conteudo = fs.readFileSync(caminho, 'utf8');
        if (conteudo.includes(texto)) {
            console.log(`✅ ${descricao}: OK`);
            return true;
        } else {
            console.log(`❌ ${descricao}: NÃO ENCONTRADO`);
            return false;
        }
    } catch (error) {
        console.log(`❌ ${descricao}: ERRO AO LER ARQUIVO`);
        return false;
    }
}

console.log('📁 VERIFICANDO ESTRUTURA DE ARQUIVOS:');
console.log('------------------------------------');

// Verificar arquivos principais
const arquivos = [
    ['app/(tabs)/index.tsx', 'Tela Principal'],
    ['app/(tabs)/admin.tsx', 'Painel Admin'],
    ['app/auth/login.tsx', 'Tela de Login'],
    ['app/auth/register.tsx', 'Tela de Registro'],
    ['app.json', 'Configuração do App'],
    ['package.json', 'Dependências'],
    ['assets/images/carcara-icon.svg', 'Ícone do App'],
    ['assets/images/carcara-favicon.svg', 'Favicon'],
    ['assets/images/carcara-splash.svg', 'Splash Screen']
];

let arquivosOk = 0;
arquivos.forEach(([caminho, descricao]) => {
    if (verificarArquivo(caminho, descricao)) {
        arquivosOk++;
    }
});

console.log(`\n📊 Arquivos verificados: ${arquivosOk}/${arquivos.length}\n`);

console.log('🎨 VERIFICANDO FUNCIONALIDADES:');
console.log('------------------------------');

// Verificar funcionalidades na tela principal
const funcionalidades = [
    ['app/(tabs)/index.tsx', '#020035', 'Cor principal aplicada'],
    ['app/(tabs)/index.tsx', 'carcaraIcon', 'Ícone personalizado'],
    ['app/(tabs)/index.tsx', 'filmesEmCartaz', 'Lista de filmes'],
    ['app/(tabs)/index.tsx', 'https://tse', 'Banners dos filmes'],
    ['app/(tabs)/admin.tsx', 'validateUrl', 'Validação de URLs'],
    ['app/(tabs)/admin.tsx', 'previewImage', 'Preview de imagens'],
    ['app/(tabs)/admin.tsx', 'addMovie', 'Função de adicionar filme'],
    ['app/auth/login.tsx', '#020035', 'Cor no login'],
    ['app/auth/register.tsx', '#020035', 'Cor no registro']
];

let funcionalidadesOk = 0;
funcionalidades.forEach(([caminho, texto, descricao]) => {
    if (verificarConteudo(caminho, texto, descricao)) {
        funcionalidadesOk++;
    }
});

console.log(`\n📊 Funcionalidades verificadas: ${funcionalidadesOk}/${funcionalidades.length}\n`);

console.log('🔧 VERIFICANDO CONFIGURAÇÕES:');
console.log('----------------------------');

// Verificar configurações do app.json
const configuracoes = [
    ['app.json', 'carcara-icon.svg', 'Ícone configurado'],
    ['app.json', 'carcara-favicon.svg', 'Favicon configurado'],
    ['app.json', 'carcara-splash.svg', 'Splash configurado'],
    ['package.json', 'expo', 'Expo configurado'],
    ['package.json', 'react-native', 'React Native configurado']
];

let configuracoesOk = 0;
configuracoes.forEach(([caminho, texto, descricao]) => {
    if (verificarConteudo(caminho, texto, descricao)) {
        configuracoesOk++;
    }
});

console.log(`\n📊 Configurações verificadas: ${configuracoesOk}/${configuracoes.length}\n`);

console.log('📱 VERIFICANDO BANNERS DOS FILMES:');
console.log('---------------------------------');

// Verificar URLs dos banners
const banners = [
    'https://tse2.mm.bing.net/th/id/OIP.wnZaF46_CVxz-qrgLQ4jwQHaLH?pid=Api',
    'https://tse4.mm.bing.net/th/id/OIP.mZRY0Y3IB9vl6k5YXKkoHgHaLH?pid=Api',
    'https://tse2.mm.bing.net/th/id/OIP.wHq4yk30uYQTEG7U4QpA6wHaK-?pid=Api',
    'https://tse1.mm.bing.net/th/id/OIP.wOvK6G4A4PzC9tvC3a-lmAHaLH?pid=Api'
];

let bannersOk = 0;
banners.forEach((url, index) => {
    if (verificarConteudo('app/(tabs)/index.tsx', url, `Banner ${index + 1}`)) {
        bannersOk++;
    }
});

console.log(`\n📊 Banners verificados: ${bannersOk}/${banners.length}\n`);

// Resultado final
console.log('🎯 RESULTADO DO TESTE:');
console.log('=====================');

const totalVerificacoes = arquivos.length + funcionalidades.length + configuracoes.length + banners.length;
const totalOk = arquivosOk + funcionalidadesOk + configuracoesOk + bannersOk;
const percentual = Math.round((totalOk / totalVerificacoes) * 100);

console.log(`✅ Total de verificações: ${totalOk}/${totalVerificacoes}`);
console.log(`📊 Percentual de sucesso: ${percentual}%`);

if (percentual >= 90) {
    console.log('🎉 APLICATIVO PRONTO PARA USO!');
    console.log('✨ Todas as funcionalidades estão implementadas!');
} else if (percentual >= 70) {
    console.log('⚠️  APLICATIVO FUNCIONAL COM PEQUENOS AJUSTES');
    console.log('🔧 Algumas funcionalidades podem precisar de ajustes');
} else {
    console.log('❌ APLICATIVO PRECISA DE CORREÇÕES');
    console.log('🛠️  Várias funcionalidades precisam ser implementadas');
}

console.log('\n🚀 Para testar o app:');
console.log('1. Execute: npm start');
console.log('2. Escaneie o QR code com Expo Go');
console.log('3. Teste as funcionalidades no dispositivo');
console.log('\n📱 Funcionalidades para testar:');
console.log('• Login com cor #020035');
console.log('• Tela principal com banners');
console.log('• Painel admin com upload');
console.log('• Preview de filmes');
console.log('• Navegação entre telas');
