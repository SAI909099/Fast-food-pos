function padRight(str, len) {
  return String(str).padEnd(len);
}

function padLeft(str, len) {
  return String(str).padStart(len);
}

function centerText(text, width) {
  const padding = Math.max(0, Math.floor((width - text.length) / 2));
  return ' '.repeat(padding) + text;
}

function formatPrice(val) {
  const num = Number(val);
  if (num === 0) return "0 so'm";
  return num.toLocaleString('uz-UZ') + " so'm";
}

const PAYMENT_LABELS = {
  cash: 'Naqd',
  card: 'Karta',
  click: 'Click',
  payme: 'Payme',
};

const PERIOD_LABELS = {
  today: 'Bugun',
  week: 'Haftalik',
  month: 'Oylik',
  year: 'Yillik',
  custom: 'Maxsus',
};

export function buildReportHTML(report, settings = {}, restaurant = {}) {
  const width = settings.character_width || 48;
  const rName = restaurant?.name || 'RESTAURANT';
  const branch = restaurant?.branch || '';

  const periodLabel = PERIOD_LABELS[report.period] || report.period || '';
  const dateRange = report.date_from === report.date_to
    ? report.date_from
    : `${report.date_from} - ${report.date_to}`;

  let timeRange = '';
  if (report.time_from || report.time_to) {
    timeRange = `${report.time_from || '00:00'} - ${report.time_to || '23:59'}`;
  }

  const payLabel = report.payment_method
    ? PAYMENT_LABELS[report.payment_method] || report.payment_method
    : 'Hammasi';

  const lines = [];
  const sep = '─'.repeat(width);

  // Header
  lines.push(centerText(rName, width));
  if (branch) lines.push(centerText(branch, width));
  lines.push(centerText('HISOBOT', width));
  lines.push(sep);

  // Period info
  lines.push(`Davr:    ${periodLabel}`);
  lines.push(`Sana:    ${dateRange}`);
  if (timeRange) lines.push(`Vaqt:    ${timeRange}`);
  lines.push(`To'lov:  ${payLabel}`);
  lines.push(sep);

  // Summary
  lines.push('UMUMIY');
  lines.push(`${padRight('Savdo:', 20)}${padLeft(formatPrice(report.period_income), width - 20)}`);
  lines.push(`${padRight('Xarajat:', 20)}${padLeft('-' + formatPrice(report.period_expenses), width - 20)}`);
  lines.push(`${padRight('Sof foyda:', 20)}${padLeft(formatPrice(report.net_profit), width - 20)}`);
  lines.push(sep);

  // Cancel stats
  lines.push('BEKOR QILINGANLAR');
  lines.push(`${padRight('Soni:', 20)}${padLeft(String(report.cancelled_count), width - 20)}`);
  lines.push(`${padRight('Summa:', 20)}${padLeft('-' + formatPrice(report.cancelled_amount), width - 20)}`);
  lines.push(sep);

  // Orders stats
  lines.push('BUYURTMALAR');
  lines.push(`${padRight('Jami:', 20)}${padLeft(String(report.total_orders_count), width - 20)}`);
  lines.push(`${padRight('Tugallangan:', 20)}${padLeft(String(report.completed_count), width - 20)}`);
  lines.push(`${padRight('O\'rtacha chek:', 20)}${padLeft(formatPrice(report.average_check), width - 20)}`);
  lines.push(sep);

  // Payment breakdown
  if (report.payment_breakdown && Object.keys(report.payment_breakdown).length > 0) {
    lines.push("TO'LOV USULLARI");
    for (const [method, data] of Object.entries(report.payment_breakdown)) {
      const label = PAYMENT_LABELS[method] || method;
      const pct = report.completed_count > 0
        ? Math.round((data.count / report.completed_count) * 100)
        : 0;
      lines.push(`${padRight(label + ':', 16)}${padLeft(formatPrice(data.total), width - 16)} ${pct}%`);
    }
    lines.push(sep);
  }

  // Footer
  lines.push(centerText(new Date().toLocaleString('uz-UZ'), width));

  return lines.join('\n');
}

export function buildReportHTMLForPrint(report, settings = {}, restaurant = {}) {
  const width = settings.character_width || 48;
  const rName = restaurant?.name || 'RESTAURANT';
  const branch = restaurant?.branch || '';

  const periodLabel = PERIOD_LABELS[report.period] || report.period || '';
  const dateRange = report.date_from === report.date_to
    ? report.date_from
    : `${report.date_from} - ${report.date_to}`;

  let timeRange = '';
  if (report.time_from || report.time_to) {
    timeRange = `${report.time_from || '00:00'} - ${report.time_to || '23:59'}`;
  }

  const payLabel = report.payment_method
    ? PAYMENT_LABELS[report.payment_method] || report.payment_method
    : 'Hammasi';

  let html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Hisobot</title>
<style>
  body {
    width: 80mm;
    padding: 6mm;
    margin: 0;
    font-family: 'Courier New', monospace;
    font-size: 14px;
    line-height: 1.4;
    color: #000;
    background: #fff;
  }
  @media print {
    body { width: 80mm !important; padding: 8mm !important; }
    @page { size: 80mm auto; margin: 0; }
  }
  .center { text-align: center; }
  .bold { font-weight: bold; }
  .sep { border-top: 1px dashed #000; margin: 6px 0; }
  .row { display: flex; justify-content: space-between; }
  .row-between { display: flex; justify-content: space-between; align-items: center; }
  h2 { margin: 0; font-size: 16px; }
  h3 { margin: 4px 0; font-size: 14px; }
  p { margin: 2px 0; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  td { padding: 2px 0; }
  .text-right { text-align: right; }
  .text-center { text-align: center; }
  .small { font-size: 11px; color: #555; }
</style>
</head>
<body>
  <div class="center bold"><h2>${rName}</h2></div>
  ${branch ? `<div class="center small">${branch}</div>` : ''}
  <div class="center bold"><h3>HISOBOT</h3></div>
  <div class="sep"></div>

  <p><strong>Davr:</strong> ${periodLabel}</p>
  <p><strong>Sana:</strong> ${dateRange}</p>
  ${timeRange ? `<p><strong>Vaqt:</strong> ${timeRange}</p>` : ''}
  <p><strong>To'lov:</strong> ${payLabel}</p>
  <div class="sep"></div>

  <h3>UMUMIY</h3>
  <div class="row-between"><span>Savdo:</span><span class="bold">${formatPrice(report.period_income)}</span></div>
  <div class="row-between"><span>Xarajat:</span><span class="bold">-${formatPrice(report.period_expenses)}</span></div>
  <div class="row-between"><span>Sof foyda:</span><span class="bold">${formatPrice(report.net_profit)}</span></div>
  <div class="sep"></div>

  <h3>BEKOR QILINGANLAR</h3>
  <div class="row-between"><span>Soni:</span><span>${report.cancelled_count}</span></div>
  <div class="row-between"><span>Summa:</span><span>-${formatPrice(report.cancelled_amount)}</span></div>
  <div class="sep"></div>

  <h3>BUYURTMALAR</h3>
  <div class="row-between"><span>Jami:</span><span>${report.total_orders_count}</span></div>
  <div class="row-between"><span>Tugallangan:</span><span>${report.completed_count}</span></div>
  <div class="row-between"><span>O'rtacha chek:</span><span class="bold">${formatPrice(report.average_check)}</span></div>
  <div class="sep"></div>
`;

  if (report.payment_breakdown && Object.keys(report.payment_breakdown).length > 0) {
    html += `<h3>TO'LOV USULLARI</h3>`;
    for (const [method, data] of Object.entries(report.payment_breakdown)) {
      const label = PAYMENT_LABELS[method] || method;
      const pct = report.completed_count > 0
        ? Math.round((data.count / report.completed_count) * 100)
        : 0;
      html += `<div class="row-between"><span>${label}:</span><span>${formatPrice(data.total)} (${pct}%)</span></div>`;
    }
    html += `<div class="sep"></div>`;
  }

  html += `
  <div class="center small">${new Date().toLocaleString('uz-UZ')}</div>
</body>
</html>`;

  return html;
}

export function printReport(report, settings = {}, restaurant = {}) {
  const html = buildReportHTMLForPrint(report, settings, restaurant);
  const printWindow = window.open('', '_blank', 'width=400,height=600');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  }
}
