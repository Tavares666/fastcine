// Script de teste para demonstrar o cadastro de usuários
// Execute este script para testar diferentes cenários de cadastro

const usuariosTeste = [
  {
    nome: "João Silva",
    email: "joao.silva@email.com",
    telefone: "(11) 99999-1111",
    senha: "joao123",
    tipo: "Cliente Regular"
  },
  {
    nome: "Maria Santos",
    email: "maria.santos@empresa.com",
    telefone: "(21) 98888-2222", 
    senha: "maria456",
    tipo: "Cliente VIP"
  },
  {
    nome: "Pedro Oliveira",
    email: "pedro.oliveira@universidade.edu",
    telefone: "(85) 97777-3333",
    senha: "pedro789",
    tipo: "Estudante"
  },
  {
    nome: "Ana Costa",
    email: "ana.costa@gmail.com",
    telefone: "(31) 96666-4444",
    senha: "ana101112",
    tipo: "Cliente Premium"
  },
  {
    nome: "Carlos Mendes",
    email: "carlos.mendes@hotmail.com",
    telefone: "(47) 95555-5555",
    senha: "carlos131415",
    tipo: "Cliente Corporativo"
  }
];

const cenariosTeste = [
  {
    nome: "Cadastro Válido",
    descricao: "Todos os campos preenchidos corretamente",
    dados: usuariosTeste[0],
    esperado: "Sucesso"
  },
  {
    nome: "Email Inválido",
    descricao: "Email sem formato correto",
    dados: { ...usuariosTeste[0], email: "email-invalido" },
    esperado: "Erro: Email inválido"
  },
  {
    nome: "Senha Curta",
    descricao: "Senha com menos de 6 caracteres",
    dados: { ...usuariosTeste[0], senha: "123" },
    esperado: "Erro: Senha muito curta"
  },
  {
    nome: "Senhas Diferentes",
    descricao: "Senha e confirmação não coincidem",
    dados: { ...usuariosTeste[0], senha: "senha123", confirmPassword: "senha456" },
    esperado: "Erro: Senhas não coincidem"
  },
  {
    nome: "Nome Vazio",
    descricao: "Campo nome não preenchido",
    dados: { ...usuariosTeste[0], nome: "" },
    esperado: "Erro: Nome obrigatório"
  },
  {
    nome: "Telefone Vazio",
    descricao: "Campo telefone não preenchido",
    dados: { ...usuariosTeste[0], telefone: "" },
    esperado: "Erro: Telefone obrigatório"
  },
  {
    nome: "Termos Não Aceitos",
    descricao: "Checkbox de termos não marcada",
    dados: { ...usuariosTeste[0], acceptTerms: false },
    esperado: "Erro: Termos não aceitos"
  }
];

function executarTesteCadastro() {
  console.log("🎬 TESTE DE CADASTRO DE USUÁRIOS - Cinema App");
  console.log("=" .repeat(50));
  
  console.log("\n📋 USUÁRIOS PARA CADASTRO:");
  usuariosTeste.forEach((usuario, index) => {
    console.log(`\n${index + 1}. ${usuario.tipo}:`);
    console.log(`   Nome: ${usuario.nome}`);
    console.log(`   Email: ${usuario.email}`);
    console.log(`   Telefone: ${usuario.telefone}`);
    console.log(`   Senha: ${usuario.senha}`);
  });
  
  console.log("\n🧪 CENÁRIOS DE TESTE:");
  cenariosTeste.forEach((cenario, index) => {
    console.log(`\n${index + 1}. ${cenario.nome}`);
    console.log(`   Descrição: ${cenario.descricao}`);
    console.log(`   Esperado: ${cenario.esperado}`);
  });
  
  console.log("\n📱 INSTRUÇÕES PARA TESTE MANUAL:");
  console.log("1. Abra o app no navegador ou dispositivo");
  console.log("2. Navegue para a tela de cadastro (/auth/register)");
  console.log("3. Teste cada cenário listado acima");
  console.log("4. Verifique se as validações funcionam corretamente");
  console.log("5. Confirme que usuários válidos são cadastrados com sucesso");
  
  console.log("\n✅ DADOS PARA TESTE RÁPIDO:");
  console.log("Use estes dados para um cadastro rápido:");
  console.log(`Nome: ${usuariosTeste[0].nome}`);
  console.log(`Email: ${usuariosTeste[0].email}`);
  console.log(`Telefone: ${usuariosTeste[0].telefone}`);
  console.log(`Senha: ${usuariosTeste[0].senha}`);
  console.log(`Confirmar Senha: ${usuariosTeste[0].senha}`);
  console.log("✅ Marcar checkbox 'Permitir Termos e Condições'");
  
  console.log("\n🎯 RESULTADO ESPERADO:");
  console.log("• Mensagem: 'Conta criada com sucesso!'");
  console.log("• Redirecionamento para tela de login");
  console.log("• Possibilidade de fazer login com as credenciais criadas");
  console.log("• Informações do usuário aparecem no header da tela principal");
  
  console.log("\n🔧 COMANDOS PARA EXECUTAR:");
  console.log("npm start          # Iniciar o app");
  console.log("npm run android    # Executar no Android");
  console.log("npm run ios        # Executar no iOS");
  console.log("npm run web        # Executar no navegador");
}

// Executar o teste se o script for chamado diretamente
if (require.main === module) {
  executarTesteCadastro();
}

module.exports = {
  usuariosTeste,
  cenariosTeste,
  executarTesteCadastro
};
