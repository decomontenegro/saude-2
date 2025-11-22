/**
 * Serviço de Geração de Relatórios PDF
 * Usa expo-print para gerar PDFs em React Native
 */

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

// Safe import of Print and Sharing (only on native) - lazy load
function getPrint() {
  if (isWeb) {
    return {
      printToFileAsync: async (options: any) => {
        if (typeof window === 'undefined') {
          throw new Error('Window not available');
        }
        const html = options.html;
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        return { uri: url };
      },
    };
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-print');
  } catch (error) {
    return null;
  }
}

function getSharing() {
  if (isWeb) {
    return {
      isAvailableAsync: async () => false,
      shareAsync: async (uri: string) => {
        if (typeof window === 'undefined') {
          throw new Error('Window not available');
        }
        const link = document.createElement('a');
        link.href = uri;
        link.download = 'relatorio-medicamentos.pdf';
        link.click();
      },
    };
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-sharing');
  } catch (error) {
    return null;
  }
}

export interface ReportData {
  user: {
    name: string;
    email: string;
    birthDate: Date | null;
  };
  period: {
    startDate: Date;
    endDate: Date;
    days: number;
  };
  summary: {
    totalMedications: number;
    totalDoses: number;
    takenDoses: number;
    skippedDoses: number;
    pendingDoses: number;
    adherenceRate: number;
    currentStreak: number;
    longestStreak: number;
  };
  medications: Array<{
    id: string;
    name: string;
    dosage: string;
    totalDoses: number;
    takenDoses: number;
    skippedDoses: number;
    adherenceRate: number;
  }>;
  dailyAdherence: Array<{
    date: Date;
    adherenceRate: number;
  }>;
  dailyNotes: Array<{
    date: Date;
    mood: number | null;
    notes: string | null;
    symptoms: any;
    sideEffects: any;
  }>;
}

/**
 * Gera HTML do relatório
 */
function generateReportHTML(data: ReportData): string {
  const { user, period, summary, medications, dailyAdherence, dailyNotes } = data;

  const formatDate = (date: Date) => format(date, "d 'de' MMMM 'de' yyyy", { locale: ptBR });
  const formatShortDate = (date: Date) => format(date, 'dd/MM/yyyy', { locale: ptBR });

  const getMoodEmoji = (mood: number | null) => {
    if (!mood) return '';
    const emojis = ['', '😊', '😐', '😕', '😣'];
    return emojis[mood] || '';
  };

  const getAdherenceColor = (rate: number) => {
    if (rate >= 80) return '#A8D5BA';
    if (rate >= 50) return '#FFC857';
    return '#FF6B6B';
  };

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            color: #1A1A1A;
            line-height: 1.6;
            padding: 40px;
            background: #F6F9FB;
          }
          .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .header {
            border-bottom: 3px solid #78A8CF;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .header h1 {
            color: #78A8CF;
            font-size: 28px;
            margin-bottom: 10px;
          }
          .header .meta {
            color: #666;
            font-size: 14px;
          }
          .section {
            margin-bottom: 30px;
          }
          .section-title {
            color: #1A1A1A;
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 15px;
            padding-bottom: 8px;
            border-bottom: 2px solid #E8EEF2;
          }
          .summary-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
            margin-bottom: 20px;
          }
          .summary-card {
            background: #F6F9FB;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #78A8CF;
          }
          .summary-card .label {
            font-size: 12px;
            color: #666;
            margin-bottom: 5px;
          }
          .summary-card .value {
            font-size: 24px;
            font-weight: 700;
            color: #1A1A1A;
          }
          .adherence-badge {
            display: inline-block;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: 600;
            font-size: 18px;
            color: white;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
          }
          th {
            background: #F6F9FB;
            padding: 12px;
            text-align: left;
            font-weight: 600;
            font-size: 14px;
            color: #1A1A1A;
            border-bottom: 2px solid #E8EEF2;
          }
          td {
            padding: 12px;
            border-bottom: 1px solid #E8EEF2;
            font-size: 14px;
          }
          tr:hover {
            background: #F6F9FB;
          }
          .medication-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px;
            border-bottom: 1px solid #E8EEF2;
          }
          .medication-info {
            flex: 1;
          }
          .medication-name {
            font-weight: 600;
            margin-bottom: 4px;
          }
          .medication-dosage {
            font-size: 12px;
            color: #666;
          }
          .medication-stats {
            text-align: right;
            font-size: 14px;
          }
          .adherence-bar {
            width: 100%;
            height: 8px;
            background: #E8EEF2;
            border-radius: 4px;
            margin-top: 8px;
            overflow: hidden;
          }
          .adherence-fill {
            height: 100%;
            border-radius: 4px;
            transition: width 0.3s;
          }
          .daily-adherence {
            display: grid;
            grid-template-columns: repeat(7, 1fr);
            gap: 8px;
            margin-top: 15px;
          }
          .day-cell {
            text-align: center;
            padding: 8px;
            border-radius: 6px;
            font-size: 12px;
            background: #F6F9FB;
          }
          .day-cell .date {
            font-weight: 600;
            margin-bottom: 4px;
          }
          .day-cell .rate {
            font-size: 14px;
            font-weight: 700;
          }
          .note-item {
            padding: 12px;
            border-bottom: 1px solid #E8EEF2;
            margin-bottom: 8px;
          }
          .note-date {
            font-weight: 600;
            margin-bottom: 4px;
          }
          .note-content {
            color: #666;
            font-size: 14px;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #E8EEF2;
            text-align: center;
            color: #666;
            font-size: 12px;
          }
          .disclaimer {
            margin-top: 20px;
            padding: 15px;
            background: #FFF9E6;
            border-left: 4px solid #FFC857;
            border-radius: 4px;
            font-size: 12px;
            color: #666;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header -->
          <div class="header">
            <h1>Relatório de Adesão Medicamentosa</h1>
            <div class="meta">
              <p><strong>Paciente:</strong> ${user.name}</p>
              <p><strong>Período:</strong> ${formatDate(period.startDate)} a ${formatDate(period.endDate)}</p>
              <p><strong>Gerado em:</strong> ${formatDate(new Date())}</p>
            </div>
          </div>

          <!-- Resumo Geral -->
          <div class="section">
            <h2 class="section-title">Resumo Geral</h2>
            <div class="summary-grid">
              <div class="summary-card">
                <div class="label">Taxa de Adesão</div>
                <div class="value" style="color: ${getAdherenceColor(summary.adherenceRate)}">
                  ${summary.adherenceRate}%
                </div>
              </div>
              <div class="summary-card">
                <div class="label">Medicamentos Ativos</div>
                <div class="value">${summary.totalMedications}</div>
              </div>
              <div class="summary-card">
                <div class="label">Doses Totais</div>
                <div class="value">${summary.totalDoses}</div>
              </div>
              <div class="summary-card">
                <div class="label">Doses Tomadas</div>
                <div class="value" style="color: #A8D5BA">${summary.takenDoses}</div>
              </div>
              <div class="summary-card">
                <div class="label">Sequência Atual</div>
                <div class="value">${summary.currentStreak} dias</div>
              </div>
              <div class="summary-card">
                <div class="label">Melhor Sequência</div>
                <div class="value">${summary.longestStreak} dias</div>
              </div>
            </div>
          </div>

          <!-- Medicamentos -->
          <div class="section">
            <h2 class="section-title">Medicamentos e Adesão</h2>
            <table>
              <thead>
                <tr>
                  <th>Medicamento</th>
                  <th>Doses</th>
                  <th>Tomadas</th>
                  <th>Adesão</th>
                </tr>
              </thead>
              <tbody>
                ${medications
                  .map(
                    (med) => `
                  <tr>
                    <td>
                      <div class="medication-info">
                        <div class="medication-name">${med.name}</div>
                        <div class="medication-dosage">${med.dosage}</div>
                      </div>
                    </td>
                    <td>${med.totalDoses}</td>
                    <td>${med.takenDoses}</td>
                    <td>
                      <div style="color: ${getAdherenceColor(med.adherenceRate)}; font-weight: 600;">
                        ${med.adherenceRate}%
                      </div>
                      <div class="adherence-bar">
                        <div class="adherence-fill" style="width: ${med.adherenceRate}%; background: ${getAdherenceColor(med.adherenceRate)};"></div>
                      </div>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          <!-- Adesão Diária -->
          <div class="section">
            <h2 class="section-title">Adesão por Dia</h2>
            <div class="daily-adherence">
              ${dailyAdherence
                .map(
                  (day) => `
                <div class="day-cell" style="background: ${getAdherenceColor(day.adherenceRate)}20;">
                  <div class="date">${formatShortDate(day.date)}</div>
                  <div class="rate" style="color: ${getAdherenceColor(day.adherenceRate)};">
                    ${day.adherenceRate}%
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <!-- Notas Diárias -->
          ${dailyNotes.length > 0 ? `
          <div class="section">
            <h2 class="section-title">Notas e Observações</h2>
            ${dailyNotes
              .map(
                (note) => `
              <div class="note-item">
                <div class="note-date">
                  ${formatShortDate(note.date)} ${getMoodEmoji(note.mood)}
                </div>
                ${note.notes ? `<div class="note-content">${note.notes}</div>` : ''}
              </div>
            `
              )
              .join('')}
          </div>
          ` : ''}

          <!-- Footer -->
          <div class="footer">
            <p>Gerado por Health Medication Manager</p>
            <p>${formatDate(new Date())}</p>
          </div>

          <!-- Disclaimer -->
          <div class="disclaimer">
            <strong>⚠️ Aviso Importante:</strong> Este relatório é apenas informativo e não substitui avaliação médica profissional. 
            Sempre consulte seu médico antes de fazer alterações no tratamento medicamentoso.
          </div>
        </div>
      </body>
    </html>
  `;
}

/**
 * Gera e compartilha PDF do relatório
 */
export async function generateAndSharePDF(data: ReportData): Promise<void> {
  try {
    const html = generateReportHTML(data);

    if (isWeb) {
      // No web, usar window.print() ou download direto
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.print();
      } else {
        // Fallback: download como HTML
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'relatorio-medicamentos.html';
        link.click();
        URL.revokeObjectURL(url);
      }
      return;
    }

    const Print = getPrint();
    const Sharing = getSharing();

    if (!Print || !Sharing) {
      throw new Error('Geração de PDF não disponível nesta plataforma');
    }

    // Gerar PDF (native)
    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
    });

    // Compartilhar PDF
    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Compartilhar Relatório',
      });
    } else {
      throw new Error('Compartilhamento não disponível neste dispositivo');
    }
  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    throw error;
  }
}

/**
 * Gera PDF sem compartilhar (para salvar localmente)
 */
export async function generatePDF(data: ReportData): Promise<string> {
  try {
    const html = generateReportHTML(data);

    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
    });

    return uri;
  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    throw error;
  }
}

