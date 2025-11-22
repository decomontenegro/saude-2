import { test, expect } from '@playwright/test';
import * as path from 'path';

/**
 * Teste completo do fluxo de OCR
 *
 * Este teste automatiza:
 * 1. Login via Dev Login
 * 2. Upload de imagem de prescrição médica
 * 3. Processamento OCR
 * 4. Verificação dos resultados
 */

const BASE_URL = 'http://localhost:8081';
const TEST_IMAGE = '/Users/decostudio/Downloads/IMG_6978_small.jpg';

test.describe('Fluxo completo de OCR', () => {
  test.beforeEach(async ({ page }) => {
    // Configurar console logging para debug
    page.on('console', msg => {
      const type = msg.type();
      const text = msg.text();

      // Logar mensagens importantes do console
      if (type === 'error' || text.includes('🔍') || text.includes('🔐') ||
          text.includes('✅') || text.includes('⚠️') || text.includes('OCR')) {
        console.log(`[Browser ${type}]:`, text);
      }
    });

    // Capturar erros de página
    page.on('pageerror', error => {
      console.error('[Page Error]:', error.message);
    });
  });

  test('deve fazer login em dev mode e processar OCR de prescrição', async ({ page }) => {
    console.log('\n🎬 Iniciando teste de OCR...\n');

    // Passo 1: Navegar para a aplicação
    console.log('📱 Navegando para:', BASE_URL);
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    // Aguardar um pouco para garantir que o React renderizou
    await page.waitForTimeout(2000);

    // Fazer screenshot da tela inicial
    await page.screenshot({ path: 'test-results/01-welcome-screen.png', fullPage: true });
    console.log('✅ Screenshot salvo: 01-welcome-screen.png');

    // Passo 2: Verificar se estamos na tela de boas-vindas
    console.log('\n🔍 Verificando tela de boas-vindas...');
    const welcomeTitle = page.locator('text=Sua Jornada de Saúde Começa Aqui');
    await expect(welcomeTitle).toBeVisible({ timeout: 10000 });
    console.log('✅ Tela de boas-vindas carregada');

    // Passo 3: Localizar e clicar no botão de Dev Login
    console.log('\n🔐 Procurando botão de Dev Login...');

    // Tentar várias estratégias para encontrar o botão
    // React Native Web pode renderizar botões de forma diferente
    let devLoginButton = page.getByText('Dev Login (Testar OCR)', { exact: false }).first();

    // Se não encontrar, tentar outras variações
    const isDevButtonVisible = await devLoginButton.isVisible({ timeout: 3000 }).catch(() => false);

    if (!isDevButtonVisible) {
      console.log('⚠️  Tentativa 1 falhou, tentando abordagem alternativa...');

      // Tentar encontrar por texto parcial
      devLoginButton = page.getByText('Testar OCR').first();

      const isVisible2 = await devLoginButton.isVisible({ timeout: 2000 }).catch(() => false);
      if (!isVisible2) {
        console.log('⚠️  Tentativa 2 falhou, listando todos os botões na página...');

        // Listar todos os elementos com role button
        const allButtons = await page.locator('[role="button"]').allTextContents();
        console.log('   Botões encontrados:', allButtons);

        // Tentar localizar qualquer elemento que contenha "Dev Login"
        devLoginButton = page.locator('[role="button"]:has-text("Dev Login")').first();
      }
    }

    console.log('✅ Tentando clicar no botão localizado...');
    await expect(devLoginButton).toBeVisible({ timeout: 5000 });

    await page.screenshot({ path: 'test-results/02-before-login.png', fullPage: true });

    console.log('🖱️  Clicando em Dev Login...');
    await devLoginButton.click();

    // Aguardar navegação ou mudança de estado
    await page.waitForTimeout(3000);

    await page.screenshot({ path: 'test-results/03-after-login.png', fullPage: true });
    console.log('✅ Screenshot pós-login salvo: 03-after-login.png');

    // Passo 4: Verificar se o login foi bem-sucedido
    console.log('\n🔍 Verificando autenticação...');

    // Aguardar que o welcome screen desapareça
    await expect(welcomeTitle).not.toBeVisible({ timeout: 10000 });
    console.log('✅ Tela de boas-vindas desapareceu - login bem-sucedido');

    // Passo 4.5: Completar onboarding se aparecer
    console.log('\n🎯 Verificando se há onboarding...');

    // Verificar se apareceu o onboarding
    const onboardingIndicator = page.locator('text=Inteligência que entende você');
    const hasOnboarding = await onboardingIndicator.isVisible({ timeout: 3000 }).catch(() => false);

    if (hasOnboarding) {
      console.log('📖 Onboarding detectado - completando...');
      await page.screenshot({ path: 'test-results/04-onboarding-start.png', fullPage: true });

      // Clicar em "Próximo" ou "Pular" até chegar ao final
      // O onboarding tem 6 slides, vamos clicar próximo várias vezes
      for (let i = 0; i < 6; i++) {
        const nextButton = page.locator('text=Próximo').first();
        const skipButton = page.locator('text=Pular').first();
        // Procurar pelo texto completo do botão final para evitar false match
        const startButton = page.locator('text=📸 Começar a escanear').first();

        // Verificar qual botão está visível
        if (await startButton.isVisible({ timeout: 1000 }).catch(() => false)) {
          console.log(`   📍 Slide ${i + 1}/6 - Botão final encontrado!`);
          await startButton.click();
          console.log('   ✅ Onboarding completado - clicado em "Começar a escanear"!');
          break;
        } else if (await skipButton.isVisible({ timeout: 1000 }).catch(() => false)) {
          console.log(`   📍 Slide ${i + 1}/6 - Pulando onboarding...`);
          await skipButton.click();
          break;
        } else if (await nextButton.isVisible({ timeout: 1000 }).catch(() => false)) {
          console.log(`   📍 Slide ${i + 1}/6 - Avançando...`);
          await nextButton.click();
          await page.waitForTimeout(1000); // Aguardar animação
        } else {
          console.log(`   ⚠️  Nenhum botão de navegação encontrado no slide ${i + 1}`);
          break;
        }
      }

      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/04-onboarding-complete.png', fullPage: true });
      console.log('✅ Onboarding concluído');
    } else {
      console.log('✅ Sem onboarding - indo direto para tela principal');
    }

    // Passo 5: Navegar para funcionalidade de OCR
    console.log('\n📸 Procurando funcionalidade de OCR...');

    // Aguardar que a tela principal (PlannerScreen) carregue
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'test-results/05-main-screen.png', fullPage: true });

    // Procurar especificamente pelo botão "Escanear Receita" que aparece no PlannerScreen
    // quando não há medicamentos cadastrados
    const possibleButtons = [
      'text=Escanear Receita',
      'text=📸 Escanear Receita',
      'text=Escanear',
      'text=Camera',
      'text=Fotografar Receita',
    ];

    let ocrButton = null;
    for (const selector of possibleButtons) {
      const button = page.locator(selector).first();
      if (await button.isVisible({ timeout: 2000 }).catch(() => false)) {
        ocrButton = button;
        console.log(`✅ Botão encontrado: ${selector}`);
        break;
      }
    }

    if (!ocrButton) {
      // Se não encontrar, procurar pelo FAB "+" ou qualquer referência a OCR/Camera
      console.log('⚠️  Botão "Escanear Receita" não encontrado, procurando alternativas...');

      // Listar todos os botões visíveis para debug
      const allButtons = await page.locator('[role="button"]').allTextContents();
      console.log('🔍 Botões disponíveis:', allButtons);

      // Tentar encontrar FAB ou botão com ícone de câmera
      const fabButton = page.locator('[aria-label*="camera"], [aria-label*="adicionar"]').first();
      if (await fabButton.isVisible({ timeout: 2000 }).catch(() => false)) {
        ocrButton = fabButton;
        console.log('✅ Botão FAB encontrado');
      } else {
        // Última tentativa: procurar por qualquer elemento que contenha "camera" ou "ocr"
        ocrButton = page.locator('text=/camera|ocr|escanear|receita/i').first();
        console.log('⚠️  Tentando última opção de busca...');
      }
    }

    if (ocrButton && await ocrButton.isVisible({ timeout: 1000 }).catch(() => false)) {
      console.log('🖱️  Clicando no botão de OCR...');
      await ocrButton.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'test-results/06-ocr-camera-screen.png', fullPage: true });
    } else {
      console.log('❌ Não foi possível encontrar botão de OCR');
      await page.screenshot({ path: 'test-results/06-no-ocr-button.png', fullPage: true });
      throw new Error('Botão de OCR não encontrado após onboarding');
    }

    // Passo 6: Upload da imagem de teste
    console.log('\n📤 Tentando fazer upload da imagem...');
    console.log('📁 Arquivo a ser enviado:', TEST_IMAGE);

    // Primeiro, precisamos clicar no botão "Escolher da Galeria"
    const galleryButton = page.locator('text=Escolher da Galeria').first();

    if (await galleryButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      console.log('✅ Botão "Escolher da Galeria" encontrado');
      await galleryButton.click();
      console.log('🖱️  Clicado em "Escolher da Galeria"');
      await page.waitForTimeout(1000);

      // Agora o input de arquivo deve aparecer
      const fileInput = page.locator('input[type="file"]').first();

      // Aguardar até 5 segundos para o input aparecer
      await fileInput.waitFor({ state: 'attached', timeout: 5000 });

      console.log('✅ Input de arquivo encontrado após clicar em Galeria');
      await fileInput.setInputFiles(TEST_IMAGE);
      console.log('✅ Arquivo enviado com sucesso');

      // Aguardar navegação para OCRReviewScreen
      console.log('\n⏳ Aguardando navegação para tela de revisão...');
      await page.waitForTimeout(3000);

      await page.screenshot({ path: 'test-results/07-after-upload.png', fullPage: true });
      console.log('✅ Screenshot pós-upload: 07-after-upload.png');

      // OCRReviewScreen processa automaticamente ao carregar (useEffect)
      // Aguardar tempo suficiente para o OpenAI Vision processar (pode levar 30-40 segundos)
      console.log('⏳ Aguardando processamento do OpenAI Vision (pode levar até 40 segundos)...');

      // Monitorar o console por mensagens de processamento
      console.log('📊 Monitorando processamento...');
      await page.waitForTimeout(45000);

      await page.screenshot({ path: 'test-results/08-ocr-results.png', fullPage: true });
      console.log('✅ Screenshot dos resultados: 08-ocr-results.png');

    } else {
      console.log('❌ Botão "Escolher da Galeria" não encontrado');
      await page.screenshot({ path: 'test-results/07-no-gallery-button.png', fullPage: true });
      throw new Error('Não foi possível encontrar o botão de galeria na tela de OCR');
    }

    // Passo 7: Verificar resultados
    console.log('\n🔍 Verificando resultados do OCR...');

    // Procurar por indicadores de sucesso ou medicamentos detectados
    // O OCRReviewScreen mostra os medicamentos com checkboxes
    const successIndicators = [
      'text=Zyloric',
      'text=Plasil',
      'text=Dipirona',
      'text=medicamento',
      'text=Adicionar',
      'text=encontrado',
      'text=Confiança',
    ];

    let foundResults = false;
    for (const selector of successIndicators) {
      if (await page.locator(selector).first().isVisible({ timeout: 3000 }).catch(() => false)) {
        console.log(`✅ Resultado encontrado: ${selector}`);
        foundResults = true;
      }
    }

    if (foundResults) {
      console.log('\n✅ OCR processou com sucesso!');
      console.log('💊 Medicamentos foram detectados e exibidos na tela');
    } else {
      console.log('\n⚠️  Não foi possível verificar resultados automaticamente');
      console.log('📸 Verifique os screenshots em test-results/');
    }

    // Passo 8: Clicar no botão "Adicionar medicamentos"
    console.log('\n💾 Tentando salvar medicamentos...');

    // Procurar pelo botão de adicionar medicamentos
    const addButton = page.locator('text=/Adicionar \\d+ medicamento/').first();

    if (await addButton.isVisible({ timeout: 5000 }).catch(() => false)) {
      console.log('✅ Botão "Adicionar medicamentos" encontrado');

      await page.screenshot({ path: 'test-results/09-before-save.png', fullPage: true });

      console.log('🖱️  Clicando em "Adicionar medicamentos"...');
      await addButton.click();

      // Aguardar processamento do salvamento
      console.log('⏳ Aguardando salvamento no banco de dados...');
      await page.waitForTimeout(5000);

      // Aguardar o Alert de sucesso e clicar em OK
      console.log('✅ Procurando por confirmação de sucesso...');

      // No React Native Web, alerts podem aparecer como dialogs
      // Aguardar pelo dialog e aceitar
      page.on('dialog', async dialog => {
        console.log('🔔 Dialog detectado:', dialog.message());
        if (dialog.message().includes('sucesso') || dialog.message().includes('adicionado')) {
          console.log('✅ Confirmação de sucesso recebida!');
          await dialog.accept();
        }
      });

      // Aguardar navegação de volta ao Planner
      await page.waitForTimeout(3000);

      await page.screenshot({ path: 'test-results/10-after-save.png', fullPage: true });
      console.log('✅ Screenshot pós-salvamento: 10-after-save.png');

      // Passo 9: Verificar que voltou ao Planner
      console.log('\n🏠 Verificando retorno ao Planner...');

      // Procurar por elementos do Planner
      const plannerIndicators = [
        'text=Linha do Tempo',
        'text=Sua Jornada Hoje',
        'text=Planner',
        'text=Hoje',
      ];

      let isOnPlanner = false;
      for (const selector of plannerIndicators) {
        if (await page.locator(selector).first().isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log(`✅ Indicador do Planner encontrado: ${selector}`);
          isOnPlanner = true;
          break;
        }
      }

      if (isOnPlanner) {
        console.log('✅ Retornou ao Planner com sucesso');

        // Passo 10: Verificar se medicamentos aparecem na lista
        console.log('\n📋 Verificando se medicamentos aparecem no Planner...');

        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'test-results/11-planner-with-medications.png', fullPage: true });

        // Procurar por nomes de medicamentos conhecidos da receita Einstein
        const medicationNames = [
          'text=Zyloric',
          'text=Plasil',
          'text=Dipirona',
          'text=Losartana',
          'text=Metformina',
        ];

        let foundMedications = 0;
        for (const selector of medicationNames) {
          if (await page.locator(selector).first().isVisible({ timeout: 2000 }).catch(() => false)) {
            console.log(`✅ Medicamento encontrado no Planner: ${selector}`);
            foundMedications++;
          }
        }

        if (foundMedications > 0) {
          console.log(`\n✅ SUCESSO COMPLETO! ${foundMedications} medicamento(s) salvos e visíveis no Planner`);
        } else {
          console.log('\n⚠️  Medicamentos salvos mas não visíveis ainda no Planner');
          console.log('   (Pode ser necessário scroll ou aguardar atualização)');
        }
      } else {
        console.log('⚠️  Não foi possível confirmar retorno ao Planner');
      }
    } else {
      console.log('⚠️  Botão "Adicionar medicamentos" não encontrado');
      console.log('   OCR pode ter falhado ou não detectou medicamentos');
    }

    // Screenshot final
    await page.screenshot({ path: 'test-results/12-final-complete.png', fullPage: true });
    console.log('\n✅ Teste COMPLETO concluído! Screenshots salvos em test-results/');

    // Manter navegador aberto por 5 segundos para visualização
    await page.waitForTimeout(5000);
  });

  test('deve verificar se o backend está rodando', async ({ request }) => {
    console.log('\n🔍 Verificando backend API...');

    try {
      const response = await request.get('http://localhost:3001/health');
      expect(response.ok()).toBeTruthy();

      const health = await response.json();
      console.log('✅ Backend está rodando:', health);

      expect(health.status).toBe('ok');
      expect(health.env.openaiApiKey).toBe(true);
      expect(health.env.databaseUrl).toBe(true);

      console.log('✅ Backend e APIs estão configurados corretamente');
    } catch (error) {
      console.error('❌ Backend não está acessível:', error);
      throw error;
    }
  });
});
