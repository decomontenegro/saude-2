/**
 * PosMedico - Deep Dive Analysis
 *
 * Teste profundo que CLICA em todos os botões encontrados
 * para explorar cada seção/funcionalidade do app
 */

import { test } from '@playwright/test';
import {
  BASE_URL,
  waitForReactApp,
  captureScreenshot,
  documentFindings,
} from './utils/posmedico-helpers';

test.describe('PosMedico - Deep Dive nas Funcionalidades', () => {

  test('deve clicar em TODOS os botões e explorar cada seção', async ({ page }) => {
    console.log('\n🔬 DEEP DIVE: Explorando TODAS as abas e funções...\n');

    await page.goto(BASE_URL);
    await waitForReactApp(page);

    const discoveries: string[] = [];
    discoveries.push('# PosMedico - Análise Profunda de Funcionalidades\n');

    await captureScreenshot(page, 'deepdive-00-inicio', 'deep-dive');

    // Lista de botões identificados na exploração inicial
    const buttonsToTest = [
      'Tendências',
      'Heatmap',
      'Distribuição',
      'Planner de Hoje',
      'Calendário Mensal',
      'Relatórios',
      'Receitas',
      'Estoque',
      'Alternar tema',
    ];

    discoveries.push('## Exploração de Cada Seção:\n');

    for (const buttonText of buttonsToTest) {
      try {
        console.log(`\n🖱️  Clicando em: "${buttonText}"...\n`);

        // Procurar o botão
        const button = page.locator(`button:has-text("${buttonText}")`).first();

        if (await button.isVisible({ timeout: 3000 })) {
          discoveries.push(`### ${buttonText}\n`);

          // Clicar no botão
          await button.click();
          await page.waitForTimeout(2000);

          // Capturar screenshot da seção
          const screenshotName = `deepdive-${buttonText.toLowerCase().replace(/\s+/g, '-')}`;
          await captureScreenshot(page, screenshotName, 'deep-dive');

          discoveries.push(`✅ **Encontrado e acessado**`);

          // Analisar conteúdo da seção
          const headings = await page.locator('h1, h2, h3').allTextContents();
          if (headings.length > 0) {
            discoveries.push(`**Títulos encontrados**: ${headings.join(', ')}`);
          }

          const cards = await page.locator('.card, [class*="card"]').count();
          discoveries.push(`**Cards**: ${cards}`);

          const tables = await page.locator('table').count();
          if (tables > 0) {
            discoveries.push(`**Tabelas**: ${tables}`);
          }

          const charts = await page.locator('canvas, svg').count();
          if (charts > 0) {
            discoveries.push(`**Gráficos/Charts**: ${charts} (canvas/svg elementos)`);
          }

          const inputs = await page.locator('input, select, textarea').count();
          if (inputs > 0) {
            discoveries.push(`**Inputs/Forms**: ${inputs} campos`);
          }

          const lists = await page.locator('ul, ol').count();
          if (lists > 0) {
            discoveries.push(`**Listas**: ${lists}`);
          }

          // Procurar por texto relevante
          const bodyText = await page.locator('body').textContent();
          if (bodyText) {
            // Procurar palavras-chave
            const keywords = {
              'medicamento': bodyText.match(/medicamento/gi)?.length || 0,
              'dose': bodyText.match(/dose/gi)?.length || 0,
              'horário': bodyText.match(/horário/gi)?.length || 0,
              'data': bodyText.match(/\d{1,2}\/\d{1,2}/g)?.length || 0,
            };

            const foundKeywords = Object.entries(keywords)
              .filter(([_, count]) => count > 0)
              .map(([word, count]) => `${word} (${count}x)`);

            if (foundKeywords.length > 0) {
              discoveries.push(`**Palavras-chave**: ${foundKeywords.join(', ')}`);
            }
          }

          discoveries.push('\n---\n');

          console.log(`✅ Seção "${buttonText}" explorada`);
        } else {
          discoveries.push(`### ${buttonText}\n`);
          discoveries.push(`❌ Botão não encontrado ou não visível\n`);
          discoveries.push('\n---\n');
          console.log(`⚠️  Botão "${buttonText}" não encontrado`);
        }

      } catch (error) {
        discoveries.push(`### ${buttonText}\n`);
        discoveries.push(`⚠️  Erro ao explorar: ${error}\n`);
        discoveries.push('\n---\n');
        console.log(`❌ Erro ao clicar em "${buttonText}":`, error);
      }

      // Pequena pausa entre cliques
      await page.waitForTimeout(500);
    }

    // Procurar por menu lateral/hamburguer
    console.log('\n🔍 Procurando menu lateral/hamburguer...\n');

    const menuSelectors = [
      'button[aria-label="Menu"]',
      'button[aria-label="Abrir menu"]',
      '[class*="menu-button"]',
      '[class*="hamburger"]',
      'button:has-text("☰")',
    ];

    for (const selector of menuSelectors) {
      const menuButton = page.locator(selector).first();
      if (await menuButton.isVisible({ timeout: 1000 }).catch(() => false)) {
        console.log('✅ Menu encontrado!');
        await menuButton.click();
        await page.waitForTimeout(1500);
        await captureScreenshot(page, 'deepdive-menu-aberto', 'deep-dive');

        // Capturar itens do menu
        const menuItems = await page.locator('nav a, nav button, [role="menuitem"]').allTextContents();
        discoveries.push('\n## Menu Lateral:\n');
        discoveries.push(`✅ Menu encontrado com ${menuItems.length} itens:\n`);
        menuItems.forEach(item => {
          if (item.trim()) {
            discoveries.push(`- ${item.trim()}`);
          }
        });

        break;
      }
    }

    // Verificar se há tabs/abas
    console.log('\n🔍 Procurando tabs/abas...\n');

    const tabSelectors = [
      '[role="tab"]',
      '[class*="tab"]',
      'button[aria-selected]',
    ];

    for (const selector of tabSelectors) {
      const tabs = await page.locator(selector).all();
      if (tabs.length > 0) {
        console.log(`✅ ${tabs.length} tabs encontradas`);
        discoveries.push(`\n## Tabs/Abas:\n`);
        discoveries.push(`✅ ${tabs.length} tabs encontradas:\n`);

        for (const tab of tabs) {
          const tabText = await tab.textContent();
          if (tabText && tabText.trim()) {
            discoveries.push(`- ${tabText.trim()}`);

            // Clicar na tab
            await tab.click();
            await page.waitForTimeout(1000);
            await captureScreenshot(page, `deepdive-tab-${tabText.trim().toLowerCase().replace(/\s+/g, '-')}`, 'deep-dive');
          }
        }

        break;
      }
    }

    // Verificar modals/popups
    console.log('\n🔍 Procurando modals/popups...\n');

    const modalTriggers = await page.locator('[data-modal], [aria-haspopup="dialog"]').all();
    if (modalTriggers.length > 0) {
      discoveries.push(`\n## Modals/Popups:\n`);
      discoveries.push(`✅ ${modalTriggers.length} triggers de modal encontrados\n`);

      for (const trigger of modalTriggers.slice(0, 3)) {
        try {
          const triggerText = await trigger.textContent();
          await trigger.click();
          await page.waitForTimeout(1500);

          await captureScreenshot(page, `deepdive-modal-${Date.now()}`, 'deep-dive');

          // Tentar fechar modal
          const closeButton = page.locator('[aria-label="Close"], button:has-text("Fechar"), button:has-text("×")').first();
          if (await closeButton.isVisible({ timeout: 1000 }).catch(() => false)) {
            await closeButton.click();
          }

          discoveries.push(`- Modal aberto: ${triggerText?.trim() || 'Sem texto'}`);
        } catch (error) {
          // Ignorar erros
        }
      }
    }

    // Gerar relatório final
    await documentFindings('deep-dive-analysis.md', discoveries.join('\n'));

    console.log('\n✅ Deep Dive completo!');
    console.log(`📸 Screenshots salvos em: screenshots/deep-dive/`);
    console.log(`📄 Relatório: deep-dive-analysis.md`);
  });

  test('deve testar TODAS as interações possíveis', async ({ page }) => {
    console.log('\n🎮 Testando TODAS as interações possíveis...\n');

    await page.goto(BASE_URL);
    await waitForReactApp(page);

    const interactions: string[] = [];

    // Capturar TODOS os elementos clicáveis
    const clickables = await page.locator('button, a, [role="button"], [onclick]').all();

    interactions.push(`# Teste de Interações Completo\n`);
    interactions.push(`**Total de elementos clicáveis**: ${clickables.length}\n`);

    for (let i = 0; i < Math.min(clickables.length, 30); i++) {
      try {
        const element = clickables[i];
        const text = await element.textContent();
        const tag = await element.evaluate(el => el.tagName);
        const ariaLabel = await element.getAttribute('aria-label');

        const label = text?.trim() || ariaLabel || `${tag}-${i}`;

        console.log(`${i + 1}/${clickables.length}: Clicando em "${label}"`);

        await element.click();
        await page.waitForTimeout(1000);

        await captureScreenshot(page, `interaction-${i + 1}-${label.slice(0, 20).replace(/[^a-z0-9]/gi, '-')}`, 'interactions');

        interactions.push(`${i + 1}. ${tag}: "${label}"`);

        // Voltar se necessário
        if (await page.url() !== BASE_URL) {
          await page.goBack();
          await page.waitForTimeout(500);
        }

      } catch (error) {
        // Ignorar erros e continuar
      }
    }

    await documentFindings('all-interactions.md', interactions.join('\n'));
    console.log('\n✅ Teste de interações completo!');
  });
});
