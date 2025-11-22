/**
 * PosMedico Competitive Analysis - Initial Exploration Test
 *
 * This test systematically explores the entire PosMedico application
 * to map all features, pages, and functionality.
 */

import { test, expect } from '@playwright/test';
import {
  BASE_URL,
  waitForReactApp,
  captureScreenshot,
  exploreNavigation,
  captureNetworkRequests,
  testOCRFeature,
  extractTechnicalInfo,
  documentFindings,
  type NetworkRequest,
} from './utils/posmedico-helpers';

test.describe('PosMedico - Initial Exploration', () => {
  test.beforeEach(async ({ page }) => {
    console.log('\n🎬 Iniciando exploração do PosMedico...\n');
  });

  test('deve mapear toda a estrutura da aplicação', async ({ page }) => {
    const discoveries: string[] = [];
    const networkRequests: NetworkRequest[] = [];

    // Configurar captura de requisições de rede
    page.on('request', (request) => {
      if (request.resourceType() === 'fetch' || request.resourceType() === 'xhr') {
        networkRequests.push({
          url: request.url(),
          method: request.method(),
          headers: request.headers(),
          timestamp: new Date().toISOString(),
        });
      }
    });

    // Navegar para a página inicial
    console.log(`📱 Navegando para: ${BASE_URL}`);
    await page.goto(BASE_URL);

    // Aguardar aplicação React carregar
    await waitForReactApp(page);

    // Capturar screenshot da página inicial
    await captureScreenshot(page, '01-homepage', 'exploration');

    discoveries.push('✅ Aplicação carregou com sucesso');

    // Extrair informações técnicas
    const techInfo = await extractTechnicalInfo(page);
    discoveries.push(`🔧 React Version: ${techInfo.reactVersion || 'Não detectado'}`);
    discoveries.push(`🍪 Cookies: ${techInfo.cookies.length} encontrados`);
    discoveries.push(`💾 LocalStorage Keys: ${Object.keys(techInfo.localStorage).length}`);

    // Explorar navegação
    const navLinks = await exploreNavigation(page);
    discoveries.push(`🗺️  Links de navegação: ${navLinks.length}`);
    navLinks.forEach(link => discoveries.push(`   - ${link}`));

    await captureScreenshot(page, '02-navigation-mapped', 'exploration');

    // Procurar por elementos chave da interface
    console.log('\n🔍 Procurando elementos chave da UI...\n');

    // Botões principais
    const buttons = await page.locator('button').all();
    discoveries.push(`🔘 Botões encontrados: ${buttons.length}`);

    for (const button of buttons.slice(0, 10)) {
      const text = await button.textContent();
      if (text && text.trim()) {
        discoveries.push(`   - Botão: "${text.trim()}"`);
      }
    }

    // Forms
    const forms = await page.locator('form').count();
    discoveries.push(`📋 Forms encontrados: ${forms}`);

    // Inputs
    const inputs = await page.locator('input').count();
    discoveries.push(`⌨️  Inputs encontrados: ${inputs}`);

    // Modals/Dialogs
    const dialogs = await page.locator('[role="dialog"], .modal, [data-modal]').count();
    discoveries.push(`💬 Modals/Dialogs: ${dialogs}`);

    // Cards/Sections
    const cards = await page.locator('.card, [class*="card"]').count();
    discoveries.push(`🎴 Cards encontrados: ${cards}`);

    // Testar funcionalidade de OCR
    console.log('\n📷 Testando funcionalidade de OCR...\n');
    const ocrResult = await testOCRFeature(page);

    discoveries.push('\n📷 Resultado do teste de OCR:');
    discoveries.push(`   - Tem botão de OCR: ${ocrResult.hasOCRButton ? '✅ SIM' : '❌ NÃO'}`);
    discoveries.push(`   - OCR funciona: ${ocrResult.ocrWorks ? '✅ SIM' : '❌ NÃO'}`);
    if (ocrResult.errorMessage) {
      discoveries.push(`   - Erro: ${ocrResult.errorMessage}`);
      discoveries.push(`   ⭐ VANTAGEM NOSSA: Nosso OCR com OpenAI Vision funciona!`);
    }

    // Procurar por features específicas
    console.log('\n🔍 Procurando features específicas...\n');

    const featureTests = [
      { name: 'Login/Signup', selector: 'button:has-text("Entrar"), button:has-text("Login"), a:has-text("Cadastr")' },
      { name: 'Adicionar Medicamento', selector: 'button:has-text("Adicionar"), button:has-text("Novo")' },
      { name: 'Calendário', selector: '[class*="calendar"], [data-calendar]' },
      { name: 'Dashboard', selector: '[class*="dashboard"], [data-dashboard]' },
      { name: 'Relatórios', selector: 'a:has-text("Relatório"), button:has-text("Exportar")' },
      { name: 'Configurações', selector: 'a:has-text("Configurações"), [aria-label*="settings"]' },
      { name: 'Perfil', selector: 'a:has-text("Perfil"), [aria-label*="profile"]' },
      { name: 'Notificações', selector: '[class*="notification"], [data-notification]' },
    ];

    for (const feature of featureTests) {
      const count = await page.locator(feature.selector).count();
      const found = count > 0;
      discoveries.push(`${found ? '✅' : '❌'} ${feature.name}: ${found ? `${count} elemento(s)` : 'Não encontrado'}`);
    }

    // Capturar console logs e errors
    const consoleLogs: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleLogs.push(`❌ ERRO: ${msg.text()}`);
      }
    });

    // Scroll para ver mais conteúdo
    console.log('\n📜 Fazendo scroll para revelar mais conteúdo...\n');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(2000);

    await captureScreenshot(page, '03-after-scroll', 'exploration');

    // Análise de requisições de rede
    console.log('\n🌐 Analisando requisições de rede...\n');

    const apiRequests = networkRequests.filter(r => r.url.includes('/api/') || r.url.includes('/trpc/'));
    discoveries.push(`\n🌐 Requisições de API: ${apiRequests.length}`);

    apiRequests.slice(0, 10).forEach(req => {
      discoveries.push(`   - ${req.method} ${req.url}`);
    });

    // Gerar relatório
    console.log('\n📄 Gerando relatório de descobertas...\n');

    const report = `# PosMedico - Relatório de Exploração Inicial

**Data**: ${new Date().toISOString()}
**URL**: ${BASE_URL}

## Resumo Executivo

Aplicação React ${techInfo.reactVersion || 'versão desconhecida'} para gerenciamento de medicamentos.

## Descobertas

${discoveries.join('\n')}

## Requisições de API

Total: ${networkRequests.length} requisições capturadas

### Endpoints Identificados:

${apiRequests.slice(0, 20).map(r => `- ${r.method} ${r.url}`).join('\n')}

## Console Logs

${consoleLogs.length > 0 ? consoleLogs.join('\n') : 'Nenhum erro de console detectado'}

## Informações Técnicas

- **React Version**: ${techInfo.reactVersion || 'Não detectado'}
- **Cookies**: ${techInfo.cookies.map(c => c.name).join(', ')}
- **LocalStorage**: ${Object.keys(techInfo.localStorage).join(', ')}

## Próximos Passos

1. Realizar signup/login para explorar área autenticada
2. Testar todos fluxos com 10 personas de usuário
3. Documentar features completas
4. Comparar com nosso app
`;

    await documentFindings('01-exploration-report.md', report);

    console.log('\n✅ Exploração inicial completa!\n');
    console.log(`📊 Total de descobertas: ${discoveries.length}`);
    console.log(`📸 Screenshots salvos em: tests/competitive-analysis/reports/screenshots/exploration/`);
    console.log(`📄 Relatório salvo em: tests/competitive-analysis/reports/01-exploration-report.md`);
  });

  test('deve capturar toda a estrutura DOM para análise', async ({ page }) => {
    await page.goto(BASE_URL);
    await waitForReactApp(page);

    // Capturar HTML completo
    const htmlContent = await page.content();

    // Salvar HTML para análise offline
    await documentFindings('dom-structure.html', htmlContent);

    // Extrair todas as classes CSS usadas
    const cssClasses = await page.evaluate(() => {
      const classes = new Set<string>();
      document.querySelectorAll('*').forEach(el => {
        el.classList.forEach(cls => classes.add(cls));
      });
      return Array.from(classes).sort();
    });

    const cssReport = `# Classes CSS Utilizadas

Total: ${cssClasses.length} classes

${cssClasses.map(cls => `- ${cls}`).join('\n')}
`;

    await documentFindings('css-classes.md', cssReport);

    console.log(`✅ ${cssClasses.length} classes CSS documentadas`);
  });
});
