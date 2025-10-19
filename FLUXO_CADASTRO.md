# 🔄 Fluxo de Cadastro de Usuários

## 📱 Processo Passo a Passo

```
┌─────────────────────────────────────────────────────────────┐
│                    🎬 CINEMA APP                           │
│                   Tela de Login                            │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  [📧] E-mail                                       │   │
│  │  [🔒] Senha                                        │   │
│  │  [🔘] Lembrar senha                               │   │
│  │  [🔵] ENTRAR                                      │   │
│  │  [❓] Esqueceu a senha?                           │   │
│  │  [▶️] Acesso Rápido ao App                       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Não tem uma conta? [📝 Cadastre-se] ➡️                   │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                   📝 TELA DE CADASTRO                      │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  [👤] Nome de usuário                              │   │
│  │  [📧] E-mail                                       │   │
│  │  [📞] Telefone                                     │   │
│  │  [🔒] Senha                                        │   │
│  │  [🔒] Confirmar senha                              │   │
│  │  [☑️] Permitir Termos e Condições                  │   │
│  │  [🔵] CADASTRAR                                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Já tem uma conta? [🔙 Faça login] ⬅️                     │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                   ✅ SUCESSO!                              │
│                                                             │
│  🎉 Conta criada com sucesso!                              │
│  Faça login para continuar.                                │
│                                                             │
│  [OK]                                                       │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                   🔐 TELA DE LOGIN                         │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  [📧] E-mail (preenchido automaticamente)         │   │
│  │  [🔒] Senha                                        │   │
│  │  [🔵] ENTRAR                                      │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Faça login com as credenciais criadas                     │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                 🏠 TELA PRINCIPAL                          │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Olá, João Silva!                          [🚪]    │   │
│  │  joao.silva@email.com                               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  🎬 Filmes da Semana                                        │
│                                                             │
│  [🎬] [🎬]  ← Posters dos filmes                          │
│                                                             │
│  [19:30] [21:30] [23:59]  ← Horários                      │
│                                                             │
│  Nome do Filme Selecionado                                 │
│  [▶️] Trailer                                              │
│  Descrição do filme...                                     │
│  [🔴] Comprar por R$ 15,00                                │
│                                                             │
│  [Seg] [Ter] [Qua] [Qui]  ← Calendário                    │
└─────────────────────────────────────────────────────────────┘
```

## 🎯 Validações Durante o Cadastro

```
┌─────────────────────────────────────────────────────────────┐
│                    VALIDAÇÕES                              │
│                                                             │
│  ✅ Nome: Obrigatório, mínimo 2 caracteres                 │
│  ✅ Email: Formato válido (usuario@dominio.com)            │
│  ✅ Telefone: Obrigatório                                  │
│  ✅ Senha: Mínimo 6 caracteres                             │
│  ✅ Confirmar Senha: Deve ser igual à senha                │
│  ✅ Termos: Checkbox obrigatória                           │
│                                                             │
│  ❌ Email já em uso → "Este email já está em uso"          │
│  ❌ Campos vazios → "Campo é obrigatório"                  │
│  ❌ Email inválido → "Email inválido"                      │
│  ❌ Senhas diferentes → "As senhas não coincidem"          │
│  ❌ Senha curta → "A senha deve ter pelo menos 6 caracteres"│
│  ❌ Termos não aceitos → "Você deve aceitar os termos"     │
└─────────────────────────────────────────────────────────────┘
```

## 📊 Dados Salvos no Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    DADOS DO USUÁRIO                        │
│                                                             │
│  {                                                          │
│    "id": "user-1705312200000",                             │
│    "email": "joao.silva@email.com",                        │
│    "name": "João Silva",                                   │
│    "phone": "(11) 99999-1111",                             │
│    "created_at": "2024-01-15T10:30:00.000Z"                │
│  }                                                          │
│                                                             │
│  💾 Armazenado em: AsyncStorage (local)                    │
│  🔄 Persiste entre sessões                                 │
│  🚪 Limpo no logout                                        │
└─────────────────────────────────────────────────────────────┘
```

## 🧪 Exemplos de Usuários para Teste

```
┌─────────────────────────────────────────────────────────────┐
│                   USUÁRIOS DE EXEMPLO                      │
│                                                             │
│  1. 👤 João Silva                                          │
│     📧 joao.silva@email.com                               │
│     📞 (11) 99999-1111                                    │
│     🔒 joao123                                            │
│                                                             │
│  2. 👤 Maria Santos                                        │
│     📧 maria.santos@empresa.com                           │
│     📞 (21) 98888-2222                                    │
│     🔒 maria456                                           │
│                                                             │
│  3. 👤 Pedro Oliveira                                      │
│     📧 pedro.oliveira@universidade.edu                    │
│     📞 (85) 97777-3333                                    │
│     🔒 pedro789                                           │
│                                                             │
│  4. 👤 Ana Costa                                           │
│     📧 ana.costa@gmail.com                                │
│     📞 (31) 96666-4444                                    │
│     🔒 ana101112                                          │
│                                                             │
│  5. 👤 Carlos Mendes                                       │
│     📧 carlos.mendes@hotmail.com                          │
│     📞 (47) 95555-5555                                    │
│     🔒 carlos131415                                       │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Como Executar o Teste

```
┌─────────────────────────────────────────────────────────────┐
│                    COMANDOS PARA EXECUTAR                  │
│                                                             │
│  📱 Iniciar o app:                                         │
│     npm start                                              │
│                                                             │
│  🤖 Android:                                               │
│     npm run android                                        │
│                                                             │
│  🍎 iOS:                                                   │
│     npm run ios                                            │
│                                                             │
│  🌐 Web:                                                   │
│     npm run web                                            │
│                                                             │
│  📋 Executar script de teste:                             │
│     node scripts/teste-cadastro.js                        │
└─────────────────────────────────────────────────────────────┘
```

## ✅ Checklist de Teste

```
┌─────────────────────────────────────────────────────────────┐
│                    CHECKLIST DE TESTE                      │
│                                                             │
│  □ App inicia corretamente                                 │
│  □ Tela de login aparece                                   │
│  □ Link "Cadastre-se" funciona                             │
│  □ Tela de cadastro carrega                                │
│  □ Todos os campos são exibidos                            │
│  □ Validações funcionam                                    │
│  □ Cadastro bem-sucedido redireciona                       │
│  □ Login com credenciais criadas funciona                  │
│  □ Informações aparecem no header                          │
│  □ Logout funciona                                         │
│  □ Persistência entre sessões funciona                     │
└─────────────────────────────────────────────────────────────┘
```

---

**🎬 Sistema de cadastro totalmente funcional e pronto para uso!**
