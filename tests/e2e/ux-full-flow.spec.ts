import { test, expect, Page } from '@playwright/test';
import path from 'path';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:8081';
const FIXTURE_IMAGE = path.resolve(__dirname, '../fixtures/placeholder-prescription.png');

async function devLogin(page: Page) {
  console.log('📱 Navegando para:', BASE_URL);
  await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
  
  // Aguardar React renderizar completamente
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  
  // Verificar se a página carregou (procurar por texto característico do WelcomeScreen)
  await expect(page.getByText('Organize tratamentos', { exact: false })).toBeVisible({ timeout: 10000 });
  console.log('✅ WelcomeScreen carregado');
  
  // Aguardar mais um pouco para garantir que todos os botões foram renderizados
  await page.waitForTimeout(1000);
  
  // Tentar múltiplas estratégias para encontrar o botão Dev Login
  const devLoginSelectors = [
    () => page.getByRole('button', { name: /Dev Login/i }),
    () => page.getByText('Dev Login', { exact: false }),
    () => page.locator('button:has-text("Dev Login")'),
    () => page.locator('[role="button"]:has-text("Dev Login")'),
    () => page.locator('text=/🔧.*Dev Login/i'),
    () => page.locator('text=/Testar OCR/i'),
  ];
  
  let devLoginButton = null;
  for (const selectorFn of devLoginSelectors) {
    try {
      const selector = selectorFn();
      const isVisible = await selector.isVisible({ timeout: 3000 });
      if (isVisible) {
        devLoginButton = selector;
        console.log('✅ Botão Dev Login encontrado');
        break;
      }
    } catch (e) {
      // Continuar tentando
    }
  }
  
  if (!devLoginButton) {
    // Debug: listar todos os botões e textos visíveis
    const allButtons = await page.locator('[role="button"]').allTextContents();
    const allTexts = await page.locator('text=/.*/').allTextContents();
    console.log('🔍 Botões encontrados na página:', allButtons.slice(0, 10));
    console.log('🔍 Textos visíveis:', allTexts.slice(0, 20));
    await page.screenshot({ path: 'test-results/debug-welcome-screen.png', fullPage: true });
    throw new Error('Botão Dev Login não encontrado. Verifique screenshot em test-results/debug-welcome-screen.png');
  }
  
  await devLoginButton.click();
  console.log('✅ Clicado em Dev Login');
  
  // Aguardar navegação após login
  await page.waitForTimeout(3000);
}

async function completeOnboardingIfNeeded(page: Page) {
  console.log('🎯 Verificando se há onboarding...');
  
  const onboardingSelectors = [
    page.getByText('Quem está usando o Health Med?', { exact: false }),
    page.getByText('Etapa 1 de', { exact: false }),
    page.locator('text=/Etapa.*de.*4/i'),
  ];
  
  let onboardingVisible = false;
  for (const selector of onboardingSelectors) {
    onboardingVisible = await selector.isVisible({ timeout: 4000 }).catch(() => false);
    if (onboardingVisible) {
      console.log('✅ Onboarding detectado');
      break;
    }
  }

  if (!onboardingVisible) {
    console.log('ℹ️ Sem onboarding - indo direto para tela principal');
    return;
  }

  // Step 1 - profile
  console.log('📝 Passo 1: Selecionando perfil...');
  await page.getByText('Cuido de alguém', { exact: false }).click({ timeout: 5000 });
  await page.waitForTimeout(500);
  const continueButton1 = page.getByRole('button', { name: /Continuar/i }).first();
  await expect(continueButton1).toBeEnabled({ timeout: 3000 });
  await continueButton1.click();
  await page.waitForTimeout(1000);

  // Step 2 - patient
  console.log('📝 Passo 2: Preenchendo dados do paciente...');
  await page.getByPlaceholder('Ex.: Dona Lúcia').fill('Paciente Teste', { timeout: 5000 });
  await page.getByPlaceholder('Mãe, pai, paciente, eu mesmo...').fill('Eu mesmo');
  await page.getByText('Manhã', { exact: false }).first().click();
  await page.waitForTimeout(500);
  const continueButton2 = page.getByRole('button', { name: /Continuar/i }).first();
  await expect(continueButton2).toBeEnabled({ timeout: 3000 });
  await continueButton2.click();
  await page.waitForTimeout(1000);

  // Step 3 - interface
  console.log('📝 Passo 3: Configurando interface...');
  await page.getByText('Notificações', { exact: false }).click({ timeout: 5000 });
  await page.waitForTimeout(300);
  await page.getByText('Modo Padrão', { exact: false }).click({ timeout: 5000 });
  await page.waitForTimeout(500);
  const continueButton3 = page.getByRole('button', { name: /Continuar/i }).first();
  await expect(continueButton3).toBeEnabled({ timeout: 3000 });
  await continueButton3.click();
  await page.waitForTimeout(1000);

  // Step 4 - medication method
  console.log('📝 Passo 4: Escolhendo método de adição...');
  await page.getByText('Escanear receita (recomendado)', { exact: false }).click({ timeout: 5000 });
  await page.waitForTimeout(500);
  const finishButton = page.getByRole('button', { name: /Ir para o scanner/i }).first();
  await expect(finishButton).toBeEnabled({ timeout: 3000 });
  await finishButton.click();
  console.log('✅ Onboarding completo!');
  await page.waitForTimeout(2000);
}

async function ensureOnPlanner(page: Page) {
  console.log('🏠 Verificando se está no Planner...');
  const plannerIndicators = [
    page.getByText('Meus Medicamentos', { exact: false }),
    page.getByText('Sua Jornada Hoje', { exact: false }),
    page.getByText('Linha do Tempo', { exact: false }),
    page.locator('text=/Planner|Hoje|Timeline/i'),
  ];
  
  let found = false;
  for (const indicator of plannerIndicators) {
    const isVisible = await indicator.isVisible({ timeout: 5000 }).catch(() => false);
    if (isVisible) {
      console.log('✅ Planner detectado');
      found = true;
      break;
    }
  }
  
  if (!found) {
    await page.screenshot({ path: 'test-results/debug-planner-not-found.png', fullPage: true });
    throw new Error('Planner não encontrado após onboarding');
  }
  
  await page.waitForTimeout(1000);
}

async function openOcrScanner(page: Page) {
  const alreadyInScanner = await page
    .getByText('Escanear Receita Médica', { exact: false })
    .isVisible({ timeout: 2000 })
    .catch(() => false);

  if (alreadyInScanner) return;

  const ocrButton = page.getByLabel('Escanear receita médica');
  await expect(ocrButton).toBeVisible({ timeout: 8000 });
  await ocrButton.click();
}

test.describe('UX completa - fluxo caregiver', () => {
  test('Login, onboarding, OCR com dados mockados e Planner atualizado', async ({ page }) => {
    // Configurar console logging
    page.on('console', msg => {
      if (msg.type() === 'error' || msg.text().includes('🔍') || msg.text().includes('✅')) {
        console.log(`[Browser ${msg.type()}]:`, msg.text());
      }
    });

    page.on('pageerror', error => {
      console.error('[Page Error]:', error.message);
    });

    console.log('\n🎬 Iniciando teste completo de UX...\n');
    
    await devLogin(page);
    await completeOnboardingIfNeeded(page);
    await ensureOnPlanner(page);

    // Abrir scanner
    console.log('📸 Abrindo scanner OCR...');
    await openOcrScanner(page);
    await expect(page.getByText('Escanear Receita Médica', { exact: false })).toBeVisible({ timeout: 10000 });

    // Upload placeholder
    console.log('📤 Fazendo upload da imagem...');
    const galleryButton = page.getByRole('button', { name: /Escolher da Galeria/i });
    await expect(galleryButton).toBeVisible({ timeout: 5000 });
    await galleryButton.click();
    await page.waitForTimeout(1000);
    
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.waitFor({ state: 'attached', timeout: 5000 });
    await fileInput.setInputFiles(FIXTURE_IMAGE);
    console.log('✅ Imagem enviada');

    // Aguardar tela de revisão
    console.log('⏳ Aguardando tela de revisão...');
    await expect(page.getByText('Revisar Medicamentos', { exact: false })).toBeVisible({ timeout: 15000 });

    // Usar dados mockados
    console.log('🧪 Usando dados mockados...');
    const mockButton = page.getByRole('button', { name: /dados mockados|mockados|Testar com dados/i });
    await expect(mockButton).toBeVisible({ timeout: 5000 });
    await mockButton.click();
    await page.waitForTimeout(2000);
    
    await expect(page.getByText('LOSARTANA POTÁSSICA', { exact: false })).toBeVisible({ timeout: 10000 });
    console.log('✅ Medicamentos mockados carregados');

    // Adicionar medicamentos
    console.log('💾 Salvando medicamentos...');
    const addButton = page.getByRole('button', { name: /Adicionar .* medicamento/i });
    await expect(addButton).toBeVisible({ timeout: 5000 });
    await addButton.click();
    await page.waitForTimeout(3000);

    // Voltar ao Planner
    console.log('🏠 Verificando retorno ao Planner...');
    await ensureOnPlanner(page);
    
    // Aguardar medicamentos aparecerem (pode levar um tempo para invalidar queries)
    console.log('⏳ Aguardando medicamentos aparecerem no Planner...');
    await expect(page.getByText('LOSARTANA POTÁSSICA', { exact: false })).toBeVisible({ timeout: 15000 });
    console.log('✅ Teste completo! Medicamentos visíveis no Planner');
    
    // Screenshot final
    await page.screenshot({ path: 'test-results/final-planner-with-medications.png', fullPage: true });
  });
});

