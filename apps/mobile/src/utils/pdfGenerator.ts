/**
 * PDF Generation Utilities
 * Generates PDF reports for medication adherence, history, and inventory
 * Uses HTML templates that can be converted to PDF
 */

import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export interface AdherenceReportData {
  userName: string;
  period: {
    start: Date;
    end: Date;
  };
  overallAdherence: number;
  totalDoses: number;
  takenDoses: number;
  missedDoses: number;
  medications: Array<{
    name: string;
    dosage: string;
    adherence: number;
    totalDoses: number;
    takenDoses: number;
  }>;
}

export interface MedicationHistoryReportData {
  userName: string;
  period: {
    start: Date;
    end: Date;
  };
  medications: Array<{
    name: string;
    dosage: string;
    frequency: string;
    startDate: Date;
    endDate?: Date;
    totalDoses: number;
    logs: Array<{
      date: Date;
      time: string;
      status: string;
      notes?: string;
    }>;
  }>;
}

export interface InventoryReportData {
  userName: string;
  generatedDate: Date;
  medications: Array<{
    name: string;
    dosage: string;
    stockQuantity: number;
    alertThreshold?: number;
    expirationDate?: Date;
    isLowStock: boolean;
    isExpiring: boolean;
    batches: Array<{
      batchNumber?: string;
      quantity: number;
      expirationDate: Date;
      location?: string;
    }>;
  }>;
}

/**
 * Format date for display in Portuguese
 */
const formatDate = (date: Date): string => {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

/**
 * Format date with time
 */
const formatDateTime = (date: Date): string => {
  return new Date(date).toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Generate HTML for Adherence Report
 */
const generateAdherenceHTML = (data: AdherenceReportData): string => {
  const adherenceColor = data.overallAdherence >= 90 ? '#4CAF50' : data.overallAdherence >= 70 ? '#FFC857' : '#FF6B6B';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Helvetica', 'Arial', sans-serif;
      font-size: 12px;
      line-height: 1.6;
      color: #333;
      padding: 40px;
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      border-bottom: 3px solid #78A8CF;
      padding-bottom: 20px;
    }
    .header h1 {
      font-size: 24px;
      color: #78A8CF;
      margin-bottom: 8px;
    }
    .header h2 {
      font-size: 16px;
      color: #666;
      font-weight: normal;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 20px;
      padding: 15px;
      background: #f5f5f5;
      border-radius: 8px;
    }
    .info-item {
      text-align: center;
    }
    .info-label {
      font-size: 11px;
      color: #666;
      text-transform: uppercase;
      margin-bottom: 5px;
    }
    .info-value {
      font-size: 20px;
      font-weight: bold;
      color: #333;
    }
    .adherence-value {
      color: ${adherenceColor};
    }
    .section {
      margin-bottom: 30px;
    }
    .section-title {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 15px;
      color: #78A8CF;
      border-bottom: 2px solid #e0e0e0;
      padding-bottom: 8px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #e0e0e0;
    }
    th {
      background: #f5f5f5;
      font-weight: 600;
      font-size: 11px;
      text-transform: uppercase;
      color: #666;
    }
    td {
      font-size: 12px;
    }
    .progress-bar {
      width: 100%;
      height: 8px;
      background: #e0e0e0;
      border-radius: 4px;
      overflow: hidden;
      margin-top: 5px;
    }
    .progress-fill {
      height: 100%;
      background: ${adherenceColor};
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
      text-align: center;
      font-size: 10px;
      color: #999;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Relatório de Adesão</h1>
    <h2>${data.userName}</h2>
    <p style="margin-top: 10px; color: #666;">
      Período: ${formatDate(data.period.start)} - ${formatDate(data.period.end)}
    </p>
  </div>

  <div class="info-row">
    <div class="info-item">
      <div class="info-label">Adesão Geral</div>
      <div class="info-value adherence-value">${data.overallAdherence.toFixed(1)}%</div>
    </div>
    <div class="info-item">
      <div class="info-label">Doses Totais</div>
      <div class="info-value">${data.totalDoses}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Doses Tomadas</div>
      <div class="info-value" style="color: #4CAF50;">${data.takenDoses}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Doses Perdidas</div>
      <div class="info-value" style="color: #FF6B6B;">${data.missedDoses}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Adesão por Medicamento</div>
    <table>
      <thead>
        <tr>
          <th>Medicamento</th>
          <th>Dosagem</th>
          <th style="text-align: center;">Tomadas</th>
          <th style="text-align: center;">Total</th>
          <th>Adesão</th>
        </tr>
      </thead>
      <tbody>
        ${data.medications.map(med => {
          const medColor = med.adherence >= 90 ? '#4CAF50' : med.adherence >= 70 ? '#FFC857' : '#FF6B6B';
          return `
            <tr>
              <td><strong>${med.name}</strong></td>
              <td>${med.dosage}</td>
              <td style="text-align: center;">${med.takenDoses}</td>
              <td style="text-align: center;">${med.totalDoses}</td>
              <td>
                <div style="color: ${medColor}; font-weight: bold;">${med.adherence.toFixed(1)}%</div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width: ${med.adherence}%; background: ${medColor};"></div>
                </div>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  </div>

  <div class="footer">
    <p>Gerado em: ${formatDateTime(new Date())}</p>
    <p style="margin-top: 5px;">Health Medication Manager</p>
  </div>
</body>
</html>
  `;
};

/**
 * Generate HTML for Medication History Report
 */
const generateHistoryHTML = (data: MedicationHistoryReportData): string => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Helvetica', 'Arial', sans-serif;
      font-size: 11px;
      line-height: 1.5;
      color: #333;
      padding: 30px;
    }
    .header {
      text-align: center;
      margin-bottom: 25px;
      border-bottom: 3px solid #78A8CF;
      padding-bottom: 15px;
    }
    .header h1 {
      font-size: 22px;
      color: #78A8CF;
      margin-bottom: 6px;
    }
    .header h2 {
      font-size: 15px;
      color: #666;
      font-weight: normal;
    }
    .medication-section {
      margin-bottom: 30px;
      page-break-inside: avoid;
    }
    .medication-header {
      background: #78A8CF;
      color: white;
      padding: 12px;
      border-radius: 6px 6px 0 0;
      margin-bottom: 0;
    }
    .medication-title {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 4px;
    }
    .medication-info {
      font-size: 11px;
      opacity: 0.95;
    }
    .logs-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #e0e0e0;
      border-top: none;
    }
    .logs-table th {
      background: #f5f5f5;
      padding: 10px;
      text-align: left;
      font-size: 10px;
      text-transform: uppercase;
      color: #666;
      font-weight: 600;
    }
    .logs-table td {
      padding: 8px 10px;
      border-bottom: 1px solid #f0f0f0;
      font-size: 11px;
    }
    .status-badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: 600;
    }
    .status-taken { background: #E8F5E9; color: #2E7D32; }
    .status-skipped { background: #FFEBEE; color: #C62828; }
    .status-delayed { background: #FFF3E0; color: #EF6C00; }
    .status-pending { background: #E3F2FD; color: #1565C0; }
    .footer {
      margin-top: 30px;
      padding-top: 15px;
      border-top: 1px solid #e0e0e0;
      text-align: center;
      font-size: 9px;
      color: #999;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Histórico de Medicamentos</h1>
    <h2>${data.userName}</h2>
    <p style="margin-top: 8px; color: #666;">
      Período: ${formatDate(data.period.start)} - ${formatDate(data.period.end)}
    </p>
  </div>

  ${data.medications.map(med => `
    <div class="medication-section">
      <div class="medication-header">
        <div class="medication-title">${med.name}</div>
        <div class="medication-info">
          ${med.dosage} • ${med.frequency} • ${med.totalDoses} doses registradas
        </div>
      </div>
      <table class="logs-table">
        <thead>
          <tr>
            <th>Data</th>
            <th>Horário</th>
            <th>Status</th>
            <th>Observações</th>
          </tr>
        </thead>
        <tbody>
          ${med.logs.map(log => {
            const statusClass = `status-${log.status.toLowerCase()}`;
            const statusText = {
              taken: 'Tomado',
              skipped: 'Pulado',
              delayed: 'Atrasado',
              pending: 'Pendente',
            }[log.status.toLowerCase()] || log.status;

            return `
              <tr>
                <td>${formatDate(log.date)}</td>
                <td>${log.time}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>${log.notes || '-'}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `).join('')}

  <div class="footer">
    <p>Gerado em: ${formatDateTime(new Date())}</p>
    <p style="margin-top: 5px;">Health Medication Manager</p>
  </div>
</body>
</html>
  `;
};

/**
 * Generate HTML for Inventory Report
 */
const generateInventoryHTML = (data: InventoryReportData): string => {
  const lowStockCount = data.medications.filter(m => m.isLowStock).length;
  const expiringCount = data.medications.filter(m => m.isExpiring).length;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Helvetica', 'Arial', sans-serif;
      font-size: 12px;
      line-height: 1.6;
      color: #333;
      padding: 40px;
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      border-bottom: 3px solid #78A8CF;
      padding-bottom: 20px;
    }
    .header h1 {
      font-size: 24px;
      color: #78A8CF;
      margin-bottom: 8px;
    }
    .alerts {
      display: flex;
      gap: 15px;
      margin-bottom: 25px;
      justify-content: center;
    }
    .alert-box {
      padding: 12px 20px;
      border-radius: 6px;
      text-align: center;
      flex: 1;
      max-width: 200px;
    }
    .alert-warning {
      background: #FFF3E0;
      border: 2px solid #FFC857;
    }
    .alert-error {
      background: #FFEBEE;
      border: 2px solid #FF6B6B;
    }
    .alert-number {
      font-size: 28px;
      font-weight: bold;
      margin-bottom: 4px;
    }
    .alert-label {
      font-size: 11px;
      text-transform: uppercase;
      color: #666;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #e0e0e0;
    }
    th {
      background: #f5f5f5;
      font-weight: 600;
      font-size: 11px;
      text-transform: uppercase;
      color: #666;
    }
    .batch-info {
      font-size: 10px;
      color: #666;
      margin-top: 4px;
      padding-left: 10px;
    }
    .alert-badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: 600;
      margin-right: 5px;
    }
    .badge-warning {
      background: #FFF3E0;
      color: #EF6C00;
    }
    .badge-error {
      background: #FFEBEE;
      color: #C62828;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
      text-align: center;
      font-size: 10px;
      color: #999;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Relatório de Inventário</h1>
    <h2>${data.userName}</h2>
    <p style="margin-top: 10px; color: #666;">
      Gerado em: ${formatDate(data.generatedDate)}
    </p>
  </div>

  ${(lowStockCount > 0 || expiringCount > 0) ? `
  <div class="alerts">
    ${lowStockCount > 0 ? `
      <div class="alert-box alert-warning">
        <div class="alert-number" style="color: #FFC857;">${lowStockCount}</div>
        <div class="alert-label">Estoque Baixo</div>
      </div>
    ` : ''}
    ${expiringCount > 0 ? `
      <div class="alert-box alert-error">
        <div class="alert-number" style="color: #FF6B6B;">${expiringCount}</div>
        <div class="alert-label">Vencendo</div>
      </div>
    ` : ''}
  </div>
  ` : ''}

  <table>
    <thead>
      <tr>
        <th>Medicamento</th>
        <th style="text-align: center;">Estoque</th>
        <th style="text-align: center;">Alerta</th>
        <th>Validade</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${data.medications.map(med => {
        const daysUntilExpiration = med.expirationDate
          ? Math.ceil((med.expirationDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
          : null;

        return `
          <tr>
            <td>
              <strong>${med.name}</strong><br>
              <span style="font-size: 11px; color: #666;">${med.dosage}</span>
              ${med.batches.length > 0 ? `
                <div class="batch-info">
                  ${med.batches.map(batch => `
                    • ${batch.quantity} un. - Lote ${batch.batchNumber || 'N/A'} - Validade: ${formatDate(batch.expirationDate)}${batch.location ? ` (${batch.location})` : ''}
                  `).join('<br>')}
                </div>
              ` : ''}
            </td>
            <td style="text-align: center; font-weight: bold; font-size: 16px;">
              ${med.stockQuantity}
            </td>
            <td style="text-align: center; color: #666;">
              ${med.alertThreshold || '-'}
            </td>
            <td>
              ${med.expirationDate ? `
                ${formatDate(med.expirationDate)}
                ${daysUntilExpiration !== null && daysUntilExpiration <= 30 ? `
                  <br><span style="font-size: 10px; color: ${daysUntilExpiration <= 0 ? '#C62828' : '#EF6C00'};">
                    ${daysUntilExpiration <= 0 ? 'Vencido' : `${daysUntilExpiration} dias`}
                  </span>
                ` : ''}
              ` : 'N/A'}
            </td>
            <td>
              ${med.isLowStock ? '<span class="alert-badge badge-warning">Estoque Baixo</span>' : ''}
              ${med.isExpiring ? '<span class="alert-badge badge-error">Vencendo</span>' : ''}
              ${!med.isLowStock && !med.isExpiring ? '<span style="color: #4CAF50;">OK</span>' : ''}
            </td>
          </tr>
        `;
      }).join('')}
    </tbody>
  </table>

  <div class="footer">
    <p>Total de medicamentos: ${data.medications.length}</p>
    <p style="margin-top: 5px;">Health Medication Manager</p>
  </div>
</body>
</html>
  `;
};

/**
 * Generate and save PDF from HTML
 */
const generatePDF = async (html: string, filename: string): Promise<string> => {
  try {
    // Create temporary HTML file
    const htmlPath = `${FileSystem.cacheDirectory}${filename}.html`;
    await FileSystem.writeAsStringAsync(htmlPath, html, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    // Note: In a real implementation, you would use a library like react-native-html-to-pdf
    // or expo-print to convert HTML to PDF. For now, we'll return the HTML path.
    // When implementing, replace this with actual PDF generation.

    return htmlPath;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};

/**
 * Generate Adherence Report PDF
 */
export const generateAdherenceReport = async (data: AdherenceReportData): Promise<string> => {
  const html = generateAdherenceHTML(data);
  const filename = `adherence_report_${Date.now()}`;
  return generatePDF(html, filename);
};

/**
 * Generate Medication History Report PDF
 */
export const generateHistoryReport = async (data: MedicationHistoryReportData): Promise<string> => {
  const html = generateHistoryHTML(data);
  const filename = `history_report_${Date.now()}`;
  return generatePDF(html, filename);
};

/**
 * Generate Inventory Report PDF
 */
export const generateInventoryReport = async (data: InventoryReportData): Promise<string> => {
  const html = generateInventoryHTML(data);
  const filename = `inventory_report_${Date.now()}`;
  return generatePDF(html, filename);
};

/**
 * Share PDF file
 */
export const sharePDF = async (filePath: string): Promise<void> => {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      throw new Error('Sharing is not available on this device');
    }

    await Sharing.shareAsync(filePath, {
      mimeType: 'application/pdf',
      dialogTitle: 'Compartilhar Relatório',
    });
  } catch (error) {
    console.error('Error sharing PDF:', error);
    throw error;
  }
};
