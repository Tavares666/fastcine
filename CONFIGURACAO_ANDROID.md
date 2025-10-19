# 📱 Configuração do Android SDK para o Projeto Cinemas

## 🚀 Instruções Passo a Passo

### **1. Instalar Android Studio**

1. **Baixe o Android Studio:**
   - Acesse: https://developer.android.com/studio
   - Clique em "Download Android Studio"
   - Baixe a versão para Windows

2. **Instale o Android Studio:**
   - Execute o arquivo `.exe` como **Administrador**
   - Siga o assistente de instalação
   - **IMPORTANTE:** Marque todas as opções relacionadas ao SDK:
     - ✅ Android SDK
     - ✅ Android SDK Platform
     - ✅ Android Virtual Device
     - ✅ Performance (Intel ® HAXM)

### **2. Configurar o Android SDK no Android Studio**

1. **Abra o Android Studio**
2. **Vá em:** `File` → `Settings` (ou `Ctrl + Alt + S`)
3. **Navegue para:** `Appearance & Behavior` → `System Settings` → `Android SDK`

4. **Na aba "SDK Platforms":**
   - ✅ **Android 14.0 (API 34)** - Versão mais recente
   - ✅ **Android 13.0 (API 33)** - Versão estável
   - ✅ **Android 12.0 (API 31)** - Versão compatível

5. **Na aba "SDK Tools":**
   - ✅ **Android SDK Build-Tools** (versão mais recente)
   - ✅ **Android SDK Platform-Tools**
   - ✅ **Android SDK Tools**
   - ✅ **Intel x86 Emulator Accelerator (HAXM installer)**
   - ✅ **Android Emulator**

6. **Clique em "Apply" e aguarde o download**

### **3. Configurar Variáveis de Ambiente (Automático)**

**Opção A - Script Automático:**
```powershell
# Execute como Administrador no PowerShell
.\setup_android_env.ps1
```

**Opção B - Manual:**
1. **Abra "Variáveis de Ambiente do Sistema":**
   - Pressione `Win + R`
   - Digite `sysdm.cpl`
   - Clique em "Variáveis de Ambiente"

2. **Adicione as seguintes variáveis:**
   - **ANDROID_HOME:** `C:\Users\[SEU_USUARIO]\AppData\Local\Android\Sdk`
   - **ANDROID_SDK_ROOT:** `C:\Users\[SEU_USUARIO]\AppData\Local\Android\Sdk`

3. **Edite a variável PATH e adicione:**
   - `%ANDROID_HOME%\platform-tools`
   - `%ANDROID_HOME%\tools`
   - `%ANDROID_HOME%\tools\bin`

### **4. Verificar Instalação**

Após configurar, **reinicie o terminal** e teste:

```powershell
# Testar se o ADB está funcionando
adb version

# Testar se o Android SDK está configurado
echo $env:ANDROID_HOME

# Executar o projeto
npx expo run:android
```

### **5. Criar um Emulador Android (Opcional)**

1. **No Android Studio:**
   - Vá em `Tools` → `AVD Manager`
   - Clique em "Create Virtual Device"
   - Escolha um dispositivo (ex: Pixel 6)
   - Escolha uma imagem do sistema (API 33 ou 34)
   - Configure as opções e clique "Finish"

2. **Inicie o emulador:**
   - No AVD Manager, clique no botão "Play" do emulador criado

### **6. Executar o Projeto**

```powershell
# Opção 1: Executar no emulador/dispositivo físico
npx expo run:android

# Opção 2: Usar Expo Go (mais simples)
npx expo start
# Depois escaneie o QR code com o app Expo Go
```

## 🔧 Solução de Problemas

### **Erro: "adb não é reconhecido"**
- Verifique se as variáveis de ambiente estão configuradas
- Reinicie o terminal após configurar
- Execute: `refreshenv` (se tiver Chocolatey instalado)

### **Erro: "Android SDK path not found"**
- Verifique se o ANDROID_HOME está apontando para o diretório correto
- O caminho deve terminar com `\Sdk` (não `\Sdk\platform-tools`)

### **Erro: "No emulators found"**
- Crie um emulador no Android Studio (AVD Manager)
- Ou conecte um dispositivo físico com USB Debugging ativado

### **Erro: "HAXM not installed"**
- Instale o Intel HAXM através do Android Studio
- Ou desative a aceleração de hardware no emulador

## 📞 Suporte

Se encontrar problemas:
1. Verifique se seguiu todos os passos
2. Reinicie o computador após configurar as variáveis
3. Execute o script `setup_android_env.ps1` como Administrador
4. Verifique se o Android Studio está instalado corretamente
