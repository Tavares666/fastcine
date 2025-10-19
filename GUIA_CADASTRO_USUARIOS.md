# 📝 Guia de Cadastro de Usuários - Cinema App

## 🎯 Como Cadastrar Novos Usuários

### **1. Acessando a Tela de Cadastro**

1. **Inicie o app** (se não estiver rodando)
2. **Navegue para a tela de cadastro:**
   - Se você não estiver logado, será redirecionado automaticamente para `/auth/login`
   - Na tela de login, clique em **"Cadastre-se"** no rodapé
   - Ou acesse diretamente `/auth/register`

### **2. Preenchendo o Formulário de Cadastro**

#### **Campos Obrigatórios:**

| Campo | Tipo | Validação | Exemplo |
|-------|------|-----------|---------|
| **Nome** | Texto | Obrigatório, mínimo 2 caracteres | `João Silva` |
| **E-mail** | Email | Obrigatório, formato válido | `joao@email.com` |
| **Telefone** | Texto | Obrigatório | `(11) 99999-9999` |
| **Senha** | Texto | Mínimo 6 caracteres | `minhasenha123` |
| **Confirmar Senha** | Texto | Deve ser igual à senha | `minhasenha123` |

#### **Aceite de Termos:**
- ✅ Marque a checkbox **"Permitir Termos e Condições"** (obrigatório)

### **3. Validações do Sistema**

O sistema verifica automaticamente:

- ✅ **Nome preenchido** - não pode estar vazio
- ✅ **Email válido** - deve ter formato correto (@ e domínio)
- ✅ **Telefone preenchido** - não pode estar vazio
- ✅ **Senha forte** - mínimo 6 caracteres
- ✅ **Senhas coincidem** - confirmação deve ser igual à senha
- ✅ **Termos aceitos** - checkbox obrigatória

### **4. Processo de Cadastro**

1. **Preencha todos os campos** conforme as validações
2. **Clique em "Cadastrar"**
3. **Aguarde o processamento** (indicador de loading)
4. **Confirmação de sucesso** - mensagem "Conta criada com sucesso!"
5. **Redirecionamento automático** para a tela de login

### **5. Após o Cadastro**

1. **Faça login** com as credenciais criadas
2. **Explore o app** com sua nova conta
3. **Suas informações** aparecerão no header da tela principal

## 🧪 Exemplos de Usuários para Teste

### **Usuário 1 - Cliente Comum**
```
Nome: Maria Santos
Email: maria@email.com
Telefone: (11) 98888-8888
Senha: maria123
```

### **Usuário 2 - Cliente VIP**
```
Nome: Pedro Oliveira
Email: pedro@empresa.com
Telefone: (21) 97777-7777
Senha: pedro456
```

### **Usuário 3 - Estudante**
```
Nome: Ana Costa
Email: ana.costa@universidade.edu
Telefone: (85) 96666-6666
Senha: ana789
```

## 🔧 Funcionalidades Técnicas

### **Armazenamento Local**
- ✅ Usuários cadastrados são salvos localmente
- ✅ Sessão persiste entre reinicializações do app
- ✅ Logout limpa os dados locais

### **Integração com Sistema**
- ✅ Usuários normais → Tela principal (`/(tabs)/`)
- ✅ Administradores → Painel admin (`/(tabs)/admin`)
- ✅ Usuários não autenticados → Login (`/auth/login`)

### **Segurança**
- ✅ Validação client-side robusta
- ✅ Senhas não são exibidas em texto plano
- ✅ Verificação de duplicação de email
- ✅ Campos obrigatórios validados

## 🚨 Tratamento de Erros

### **Erros Comuns e Soluções:**

| Erro | Causa | Solução |
|------|-------|---------|
| "Nome é obrigatório" | Campo nome vazio | Preencha o nome |
| "Email inválido" | Formato incorreto | Use formato: `usuario@dominio.com` |
| "Telefone é obrigatório" | Campo telefone vazio | Preencha o telefone |
| "A senha deve ter pelo menos 6 caracteres" | Senha muito curta | Use pelo menos 6 caracteres |
| "As senhas não coincidem" | Confirmação diferente | Digite a mesma senha |
| "Você deve aceitar os termos de uso" | Checkbox não marcada | Marque a checkbox |
| "Este email já está em uso" | Email duplicado | Use outro email |

## 🎨 Interface do Cadastro

### **Design Moderno:**
- 🎨 **Gradiente azul** de fundo
- 🎨 **Elementos decorativos** (círculos e linhas)
- 🎨 **Card branco** para o formulário
- 🎨 **Ícones** para cada campo
- 🎨 **Estados visuais** (loading, erro, sucesso)

### **Experiência do Usuário:**
- 📱 **Responsivo** para diferentes tamanhos de tela
- ⌨️ **Teclado otimizado** para cada tipo de campo
- 👁️ **Mostrar/ocultar senha** com botão
- 🔄 **Feedback visual** em todas as ações
- ⬅️ **Botão voltar** para navegação

## 📊 Dados Armazenados

Para cada usuário cadastrado, o sistema salva:

```json
{
  "id": "user-1234567890",
  "email": "usuario@email.com",
  "name": "Nome do Usuário",
  "phone": "(11) 99999-9999",
  "created_at": "2024-01-15T10:30:00.000Z"
}
```

## 🚀 Próximos Passos

Após cadastrar usuários, você pode:

1. **Fazer login** com as credenciais criadas
2. **Explorar filmes** na tela principal
3. **Fazer reservas** de assentos
4. **Processar pagamentos** (se implementado)
5. **Gerenciar perfil** (se implementado)

## 🔍 Monitoramento

Para verificar usuários cadastrados:

1. **Abra o DevTools** do navegador (se usando web)
2. **Vá para Application > Storage > Local Storage**
3. **Procure por `currentUser`** para ver dados do usuário logado
4. **Verifique o console** para logs de autenticação

---

**✅ Sistema de cadastro totalmente funcional e pronto para uso!**
