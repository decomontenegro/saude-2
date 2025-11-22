/**
 * Helper utilities for PosMedico competitive analysis tests
 */

import { Page, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

export const BASE_URL = 'https://posmedico.manus.space';

/**
 * Captura screenshot com nome descritivo
 */
export async function captureScreenshot(
  page: Page,
  name: string,
  folder: string = 'posmedico'
): Promise<void> {
  const screenshotPath = path.join(
    __dirname,
    '../reports/screenshots',
    folder,
    `${name}.png`
  );

  // Criar diretório se não existir
  const dir = path.dirname(screenshotPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`📸 Screenshot salvo: ${name}.png`);
}

/**
 * Aguarda a aplicação React carregar completamente
 */
export async function waitForReactApp(page: Page): Promise<void> {
  // Aguardar elemento raiz do React aparecer
  await page.waitForSelector('#root, [data-reactroot]', { timeout: 10000 });

  // Aguardar JavaScript terminar de executar
  await page.waitForLoadState('networkidle');

  console.log('✅ Aplicação React carregada');
}

/**
 * Tenta fazer login no PosMedico
 */
export async function login(
  page: Page,
  email: string,
  password: string
): Promise<boolean> {
  try {
    console.log(`🔐 Tentando login com ${email}...`);

    // Procurar por campo de email/usuário
    const emailInput = page.locator('input[type="email"], input[name="email"], input[placeholder*="email" i]').first();
    const passwordInput = page.locator('input[type="password"]').first();

    if (await emailInput.isVisible({ timeout: 2000 })) {
      await emailInput.fill(email);
      await passwordInput.fill(password);

      // Procurar botão de login
      const loginButton = page.locator('button[type="submit"], button:has-text("Entrar"), button:has-text("Login")').first();
      await loginButton.click();

      // Aguardar navegação ou mensagem de sucesso
      await page.waitForTimeout(2000);

      console.log('✅ Login realizado');
      return true;
    }

    return false;
  } catch (error) {
    console.log('❌ Erro no login:', error);
    return false;
  }
}

/**
 * Tenta fazer signup no PosMedico
 */
export async function signup(
  page: Page,
  name: string,
  email: string,
  password: string
): Promise<boolean> {
  try {
    console.log(`📝 Tentando signup com ${email}...`);

    // Procurar link/botão de signup
    const signupLink = page.locator('a:has-text("Cadastr"), a:has-text("Criar conta"), button:has-text("Cadastr")').first();

    if (await signupLink.isVisible({ timeout: 2000 })) {
      await signupLink.click();
      await page.waitForTimeout(1000);

      // Preencher formulário de cadastro
      const nameInput = page.locator('input[name="name"], input[placeholder*="nome" i]').first();
      const emailInput = page.locator('input[type="email"], input[name="email"]').first();
      const passwordInput = page.locator('input[type="password"]').first();

      if (await nameInput.isVisible({ timeout: 2000 })) {
        await nameInput.fill(name);
        await emailInput.fill(email);
        await passwordInput.fill(password);

        // Procurar botão de submit
        const submitButton = page.locator('button[type="submit"], button:has-text("Cadastrar"), button:has-text("Criar")').first();
        await submitButton.click();

        await page.waitForTimeout(3000);

        console.log('✅ Signup realizado');
        return true;
      }
    }

    return false;
  } catch (error) {
    console.log('❌ Erro no signup:', error);
    return false;
  }
}

/**
 * Explora navegação da aplicação
 */
export async function exploreNavigation(page: Page): Promise<string[]> {
  const links: string[] = [];

  try {
    // Procurar por menu de navegação
    const navLinks = await page.locator('nav a, [role="navigation"] a, header a').all();

    for (const link of navLinks) {
      const text = await link.textContent();
      const href = await link.getAttribute('href');

      if (text && href) {
        links.push(`${text.trim()} -> ${href}`);
      }
    }

    console.log(`🗺️  Encontrados ${links.length} links de navegação`);
  } catch (error) {
    console.log('⚠️  Erro ao explorar navegação:', error);
  }

  return links;
}

/**
 * Captura requisições de API
 */
export async function captureNetworkRequests(page: Page): Promise<NetworkRequest[]> {
  const requests: NetworkRequest[] = [];

  page.on('request', (request) => {
    if (request.resourceType() === 'fetch' || request.resourceType() === 'xhr') {
      requests.push({
        url: request.url(),
        method: request.method(),
        headers: request.headers(),
        timestamp: new Date().toISOString(),
      });
    }
  });

  page.on('response', async (response) => {
    if (response.request().resourceType() === 'fetch' || response.request().resourceType() === 'xhr') {
      const matchingRequest = requests.find(r => r.url === response.url() && !r.status);
      if (matchingRequest) {
        matchingRequest.status = response.status();
        try {
          matchingRequest.responseBody = await response.text();
        } catch (e) {
          // Ignore error reading response body
        }
      }
    }
  });

  return requests;
}

export interface NetworkRequest {
  url: string;
  method: string;
  headers: Record<string, string>;
  timestamp: string;
  status?: number;
  responseBody?: string;
}

/**
 * Testa se há funcionalidade de OCR/scanner
 */
export async function testOCRFeature(page: Page): Promise<OCRTestResult> {
  const result: OCRTestResult = {
    hasOCRButton: false,
    ocrWorks: false,
    errorMessage: null,
    screenshots: [],
  };

  try {
    console.log('📷 Procurando funcionalidade de OCR...');

    // Procurar por botões relacionados a camera/scanner/OCR
    const ocrButtons = page.locator(
      'button:has-text("Escanear"), button:has-text("Camera"), button:has-text("Foto"), button:has-text("OCR"), [aria-label*="scan" i], [aria-label*="camera" i]'
    );

    const count = await ocrButtons.count();

    if (count > 0) {
      result.hasOCRButton = true;
      await captureScreenshot(page, 'ocr-button-found', 'ocr-analysis');

      // Tentar clicar no botão de OCR
      await ocrButtons.first().click();
      await page.waitForTimeout(2000);

      await captureScreenshot(page, 'ocr-interface', 'ocr-analysis');

      // Procurar por input de arquivo ou mensagens de erro
      const fileInput = page.locator('input[type="file"]');
      const errorMessages = page.locator('text=/erro|error|falha|não disponível/i');

      if (await fileInput.count() > 0) {
        console.log('📤 Input de arquivo encontrado - OCR pode estar funcional');
        result.ocrWorks = true;
      } else if (await errorMessages.count() > 0) {
        const errorText = await errorMessages.first().textContent();
        result.errorMessage = errorText || 'Erro desconhecido';
        console.log('❌ Mensagem de erro encontrada:', result.errorMessage);
      }
    } else {
      console.log('🔍 Nenhum botão de OCR encontrado');
    }
  } catch (error) {
    console.log('⚠️  Erro ao testar OCR:', error);
    result.errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
  }

  return result;
}

export interface OCRTestResult {
  hasOCRButton: boolean;
  ocrWorks: boolean;
  errorMessage: string | null;
  screenshots: string[];
}

/**
 * Documenta descobertas em arquivo
 */
export async function documentFindings(
  filename: string,
  content: string
): Promise<void> {
  const filePath = path.join(__dirname, '../reports', filename);
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`📄 Relatório salvo: ${filename}`);
}

/**
 * Extrai informações técnicas da página
 */
export async function extractTechnicalInfo(page: Page): Promise<TechnicalInfo> {
  const info: TechnicalInfo = {
    reactVersion: null,
    libraries: [],
    localStorage: {},
    cookies: [],
  };

  try {
    // Tentar detectar versão do React
    const reactVersion = await page.evaluate(() => {
      // @ts-ignore
      if (window.React && window.React.version) {
        // @ts-ignore
        return window.React.version;
      }
      return null;
    });

    info.reactVersion = reactVersion;

    // Capturar localStorage
    const localStorage = await page.evaluate(() => {
      const items: Record<string, string> = {};
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key) {
          items[key] = window.localStorage.getItem(key) || '';
        }
      }
      return items;
    });

    info.localStorage = localStorage;

    // Capturar cookies
    const cookies = await page.context().cookies();
    info.cookies = cookies.map(c => ({ name: c.name, domain: c.domain }));

    console.log('🔧 Informações técnicas extraídas');
  } catch (error) {
    console.log('⚠️  Erro ao extrair informações técnicas:', error);
  }

  return info;
}

export interface TechnicalInfo {
  reactVersion: string | null;
  libraries: string[];
  localStorage: Record<string, string>;
  cookies: Array<{ name: string; domain: string }>;
}
