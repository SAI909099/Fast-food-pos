const ORDER_TYPE_LABELS = {
  dine_in: 'Buyurtma (Stol)',
  yandex: 'Yandex Yetkazib berish',
  uzum: 'Uzum Yetkazib berish',
  delivery: 'Yetkazib berish',
};

const PAYMENT_LABELS = {
  cash: 'Naqd',
  card: 'Karta',
  click: 'Click',
  payme: 'Payme',
};

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('uz-UZ');
}

function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
}

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + " so'm";
}

function centerText(text, width = 32) {
  const padding = Math.max(0, Math.floor((width - text.length) / 2));
  return ' '.repeat(padding) + text;
}

function padRight(text, width = 32) {
  const len = text.replace(/[^\x00-\x7F]/g, '?').length;
  const diff = text.length - len;
  return text + ' '.repeat(Math.max(0, width - len - diff));
}

function padLeft(text, width = 32) {
  const len = text.replace(/[^\x00-\x7F]/g, '?').length;
  const diff = text.length - len;
  return ' '.repeat(Math.max(0, width - len - diff)) + text;
}

function buildReceiptText(order, settings = {}, restaurant = {}) {
  const s = settings;
  const width = 32;
  const line = '-'.repeat(width);

  let text = '';

  // Logo (if exists)
  if (s.show_logo !== false && (s.logo || restaurant?.logo)) {
    text += '\n';
    text += centerText('===== RESTAURANT =====', width) + '\n';
    if (restaurant?.name) {
      text += centerText(restaurant.name.toUpperCase(), width) + '\n';
    }
    text += '\n';
  }

  // Receipt number in box
  if (s.show_receipt_number !== false) {
    text += '\n';
    text += centerText('Receipt #' + (order.daily_number || order.id), width) + '\n';
    text += '\n';
  }

  // Header info
  if (s.show_cashier !== false && order.cashier_name) {
    text += 'Kassir: ' + order.cashier_name + '\n';
  }
  if (s.show_table_number !== false && order.table_number) {
    text += 'Stol: ' + order.table_number + '\n';
  }
  if (s.show_date !== false) {
    text += 'Sana: ' + formatDate(order.created_at) + '\n';
  }
  if (s.show_time !== false) {
    text += 'Vaqt: ' + formatTime(order.created_at) + '\n';
  }

  text += '\n' + line + '\n';

  // Table header
  text += padRight('Mahsulot', 14) + padRight('Son', 6) + padLeft('Narx', 12) + '\n';
  text += line + '\n';

  // Items
  const items = order.items || [];
  items.forEach(item => {
    const name = item.product_name.length > 14 ? item.product_name.substring(0, 12) + '..' : item.product_name;
    const qty = 'x' + item.quantity;
    const price = Number(item.price * item.quantity).toLocaleString('uz-UZ');
    text += padRight(name, 14) + padRight(qty, 6) + padLeft(price, 12) + '\n';
  });

  text += line + '\n';

  // Total
  if (s.show_grand_total !== false) {
    const total = Number(order.total).toLocaleString('uz-UZ');
    text += padRight('JAMI:', 20) + padLeft(total + " so'm", 12) + '\n';
  }

  // Payment method
  if (s.show_payment_method !== false) {
    const paymentLabel = PAYMENT_LABELS[order.payment_method] || order.payment_method || 'Naqd';
    text += 'To\'lov: ' + paymentLabel + '\n';
  }

  text += '\n' + line + '\n';

  // Footer
  if (s.thank_you_message) {
    text += centerText(s.thank_you_message, width) + '\n';
  }
  if (s.complaint_phone) {
    text += centerText('Shikoyat: ' + s.complaint_phone, width) + '\n';
  }
  if (s.footer_website) {
    text += centerText(s.footer_website, width) + '\n';
  }
  if (s.footer_telegram) {
    text += centerText('TG: ' + s.footer_telegram, width) + '\n';
  }
  if (s.return_policy) {
    text += '\n' + centerText(s.return_policy, width) + '\n';
  }

  text += '\n';
  text += centerText('- XARIDNAT UCHUN RAHMAT -', width) + '\n';
  text += '\n\n\n';

  return text;
}

function buildReceiptHTML(order, settings = {}, restaurant = {}, baseUrl = '') {
  const s = settings;

  const logoUrl = s.logo
    ? (s.logo.startsWith('http') ? s.logo : baseUrl + s.logo)
    : (restaurant?.logo ? (restaurant.logo.startsWith('http') ? restaurant.logo : baseUrl + restaurant.logo) : null);

  let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Chek #${order.daily_number || order.id}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Arial Black', 'Arial', sans-serif;
      width: 80mm;
      margin: 0 auto;
      padding: 6mm;
      font-size: 14px;
      line-height: 1.5;
      color: #000;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .center { text-align: center; }
    .bold { font-weight: 900; }
    .line { border-top: 2px dashed #000; margin: 12px 0; }
    .thick-line { border-top: 3px solid #000; margin: 12px 0; }
    .box {
      display: inline-block;
      border: 3px solid #000;
      border-radius: 6px;
      padding: 5px 16px;
      background: #f0f0f0;
      font-weight: 900;
      font-size: 18px;
    }
    .footer { font-size: 12px; color: #333; text-align: center; margin-top: 12px; }
    @media print {
      body { width: 80mm !important; margin: 0 !important; padding: 8mm !important; }
      @page { size: 80mm auto; margin: 0; }
    }
  </style>
</head>
<body>
`;

  // Logo
  if (s.show_logo !== false && logoUrl) {
    html += `<div class="center" style="margin-bottom: 15px;"><img src="${logoUrl}" style="max-width: 70mm; max-height: 45mm;" /></div>`;
  }

  // Restaurant name
  if (restaurant?.name) {
    html += `<div class="center bold" style="font-size: 18px; margin-bottom: 8px;">${restaurant.name}</div>`;
  }

  // Receipt number box
  if (s.show_receipt_number !== false) {
    html += `<div class="center" style="margin: 12px 0;"><span class="box">Chek: ${order.daily_number || order.id}</span></div>`;
  }

  // Header info
  html += `<div style="font-size: 13px;">`;
  if (s.show_cashier !== false && order.cashier_name) {
    html += `<div style="margin-bottom: 4px;"><span style="font-weight: 900;">Kassir:</span> ${order.cashier_name}</div>`;
  }
  if (s.show_table_number !== false && order.table_number) {
    html += `<div style="margin-bottom: 4px;"><span style="font-weight: 900;">Stol:</span> ${order.table_number}</div>`;
  }
  if (s.show_date !== false) {
    html += `<div style="margin-bottom: 4px;"><span style="font-weight: 900;">Sana:</span> ${formatDate(order.created_at)}</div>`;
  }
  if (s.show_time !== false) {
    html += `<div style="margin-bottom: 4px;"><span style="font-weight: 900;">Vaqt:</span> ${formatTime(order.created_at)}</div>`;
  }
  html += `</div>`;

  // Divider
  html += `<div class="line"></div>`;

  // Table header
  html += `<div style="display: flex; font-weight: 900; font-size: 12px; border-bottom: 2px solid #000; padding-bottom: 6px; margin-bottom: 6px;">
    <span style="flex: 2;">Mahsulot</span>
    <span style="flex: 1; text-align: center;">Son</span>
    <span style="flex: 1; text-align: right;">Narx</span>
    <span style="flex: 1; text-align: right;">Summa</span>
  </div>`;

  // Items
  const items = order.items || [];
  items.forEach(item => {
    html += `<div style="display: flex; font-size: 13px; margin-bottom: 5px;">
      <span style="flex: 2; font-weight: 900;">${item.product_name}</span>
      <span style="flex: 1; text-align: center; font-weight: 900;">${item.quantity}</span>
      <span style="flex: 1; text-align: right; font-weight: 900;">${Number(item.price).toLocaleString('uz-UZ')}</span>
      <span style="flex: 1; text-align: right; font-weight: 900;">${Number(item.price * item.quantity).toLocaleString('uz-UZ')}</span>
    </div>`;
  });

  // Divider
  html += `<div class="line"></div>`;

  // Total
  html += `<div style="font-size: 13px;">`;
  if (s.show_grand_total !== false) {
    html += `<div style="display: flex; justify-content: space-between; font-weight: 900; font-size: 20px; padding-top: 10px; border-top: 3px solid #000; margin-top: 10px;">
      <span>JAMI:</span>
      <span>${formatPrice(order.total)}</span>
    </div>`;
  }
  if (s.show_payment_method !== false) {
    if (order.payment_method === 'split' && order.payment_details && order.payment_details.length > 0) {
      html += `<div style="margin-top: 10px; font-size: 14px;">`;
      html += `<div style="font-weight: 900; margin-bottom: 6px;">To'lov:</div>`;
      order.payment_details.forEach(detail => {
        const methodLabel = PAYMENT_LABELS[detail.method] || detail.method;
        const amount = Number(detail.amount).toLocaleString('uz-UZ') + " so'm";
        html += `<div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
          <span>${methodLabel}:</span>
          <span style="font-weight: 900;">${amount}</span>
        </div>`;
      });
      html += `</div>`;
    } else {
      const paymentLabel = PAYMENT_LABELS[order.payment_method] || order.payment_method || 'Naqd';
      html += `<div style="display: flex; justify-content: space-between; margin-top: 10px; font-size: 16px;"><span style="font-weight: 900;">To'lov:</span><span style="font-weight: 900;">${paymentLabel}</span></div>`;
    }
  }
  html += `</div>`;

  // Divider
  html += `<div class="line"></div>`;

  // Footer
  html += `<div class="footer">`;
  const thankYouMsg = s.thank_you_message || "Haridingiz uchun raxmat, yoqimli ishtaha!";
  html += `<div style="margin-bottom: 6px; font-size: 14px; font-weight: 900;">${thankYouMsg}</div>`;
  if (s.complaint_phone) {
    html += `<div style="font-size: 13px; font-weight: bold;">Shikoyat: ${s.complaint_phone}</div>`;
  }
  if (s.footer_website) {
    html += `<div style="font-size: 13px; font-weight: bold;">${s.footer_website}</div>`;
  }
  if (s.footer_telegram) {
    html += `<div style="font-size: 13px; font-weight: bold;">TG: ${s.footer_telegram}</div>`;
  }
  if (s.return_policy) {
    html += `<div style="margin-top: 12px; font-size: 14px; font-weight: 900; text-align: center;">${s.return_policy}</div>`;
  }
  html += `</div>`;

  // Extra space for cut
  html += `<div style="height: 40px;"></div>`;

  html += `</body></html>`;

  return html;
}

export function printReceipt(order, settings = {}, restaurant = {}, copies = 1) {
  const baseUrl = window.location.origin;
  const html = buildReceiptHTML(order, settings, restaurant, baseUrl);

  function openPrintWindow() {
    try {
      const printWindow = window.open('', '_blank', 'width=450,height=700,left=100');
      if (!printWindow || printWindow.closed) {
        throw new Error('Popup blocked. Please allow popups for this site.');
      }

      printWindow.document.open('text/html', 'replace');
      printWindow.document.write(html);
      printWindow.document.close();

      printWindow.onload = function() {
        setTimeout(() => {
          try {
            printWindow.print();
          } catch (e) {
            console.error('Print error:', e);
          }
        }, 500);
      };

      // Fallback if onload doesn't fire
      setTimeout(() => {
        try {
          printWindow.print();
        } catch (e) {
          console.error('Print error:', e);
        }
      }, 1000);

      // Close window after print
      setTimeout(() => {
        try {
          printWindow.close();
        } catch (e) {
          // Window already closed
        }
      }, 3000);

      return true;
    } catch (err) {
      console.error('Print error:', err);
      throw err;
    }
  }

  for (let i = 0; i < copies; i++) {
    if (i === 0) {
      openPrintWindow();
    } else {
      setTimeout(() => {
        try {
          openPrintWindow();
        } catch (err) {
          console.error('Print copy error:', err);
        }
      }, 800 * i);
    }
  }
  return true;
}

export function getPrintSettings() {
  try {
    const raw = localStorage.getItem('print_settings');
    return raw ? JSON.parse(raw) : { auto_print: true, silent_print: true, print_copies: 1 };
  } catch {
    return { auto_print: true, silent_print: true, print_copies: 1 };
  }
}

export function savePrintSettings(settings) {
  localStorage.setItem('print_settings', JSON.stringify(settings));
}
