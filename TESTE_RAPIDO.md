# 🧪 Guia Rápido de Teste

## ✅ Dependências Instaladas

As dependências foram instaladas com sucesso usando `--legacy-peer-deps` para resolver conflitos de versão.

---

## 🚀 Como Testar Agora

### 1. Iniciar o App

```bash
cd apps/mobile
npm start
```

Ou diretamente:
```bash
cd apps/mobile
npx expo start
```

### 2. Escanear QR Code

- **iOS:** Abra a câmera e escaneie o QR code
- **Android:** Abra o app Expo Go e escaneie o QR code
- **Emulador:** Pressione `i` para iOS ou `a` para Android

---

## 📱 Testar Funcionalidades

### Sistema de Cuidadores

1. **Gerenciar Cuidadores:**
   - Perfil → Cuidadores
   - Enviar convite por email
   - Ver lista de cuidadores
   - Atualizar permissões

2. **Dashboard do Cuidador:**
   - Perfil → Meus Pacientes
   - Ver lista de pacientes
   - Clicar em um paciente para ver detalhes

### Sistema de Relatórios PDF

1. **Gerar Relatório:**
   - Perfil → Relatórios
   - Selecionar período (semana/mês/personalizado)
   - Selecionar datas com date picker
   - Clicar em "Gerar e Compartilhar PDF"
   - Verificar PDF gerado

---

## ⚠️ Notas Importantes

### Conflito de Dependências Resolvido

O projeto usa React 18.2.0, mas algumas dependências tentavam instalar React 19. Isso foi resolvido usando `--legacy-peer-deps`.

**Se precisar instalar novas dependências no futuro:**
```bash
npm install <pacote> --legacy-peer-deps
```

### Versões Instaladas

- ✅ `expo-print: ~13.0.0`
- ✅ `expo-sharing: ~13.0.0`
- ✅ `@react-native-community/datetimepicker: 8.0.1`

---

## 🐛 Problemas Comuns

### "Module not found"
**Solução:** 
```bash
cd apps/mobile
npm install --legacy-peer-deps
```

### "DateTimePicker não aparece"
**Solução:** Verificar se está renderizando condicionalmente por plataforma (já implementado no código)

### "PDF não gera"
**Solução:** 
- Verificar se há dados no período selecionado
- Verificar permissões de arquivo no dispositivo

### "Erro ao buscar dados"
**Solução:** 
- Verificar se Supabase está configurado
- Verificar se migrations foram rodadas
- Verificar conexão com internet

---

## ✅ Checklist de Teste

- [ ] App inicia sem erros
- [ ] Navegação funciona
- [ ] Tela de Cuidadores carrega
- [ ] Enviar convite funciona
- [ ] Dashboard do cuidador carrega pacientes
- [ ] Tela de Relatórios abre
- [ ] Date picker funciona (iOS/Android)
- [ ] PDF é gerado com sucesso
- [ ] PDF pode ser compartilhado

---

## 📝 Próximos Passos

1. Testar todas as funcionalidades
2. Reportar bugs encontrados
3. Ajustar UX se necessário
4. Preparar para produção

---

**Boa sorte com os testes! 🚀**











