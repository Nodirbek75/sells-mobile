import { Share } from 'react-native';
import { Sale, Store, Currency } from '../../types';
import { formatCurrency, formatDate } from '../../shared/utils';

export interface ReceiptData {
  sale: Sale;
  store: Store;
}

export const generateReceiptText = (data: ReceiptData): string => {
  const { sale, store } = data;
  const currency = store.currency;
  const lineWidth = 40;

  const centerText = (text: string): string => {
    const padding = Math.max(0, Math.floor((lineWidth - text.length) / 2));
    return ' '.repeat(padding) + text;
  };

  const formatLine = (left: string, right: string): string => {
    const spaces = lineWidth - left.length - right.length;
    return left + ' '.repeat(Math.max(1, spaces)) + right;
  };

  const divider = '='.repeat(lineWidth);
  const thinDivider = '-'.repeat(lineWidth);

  let receipt = '';

  // Header
  receipt += centerText(store.name) + '\n';
  if (store.address) {
    receipt += centerText(store.address) + '\n';
  }
  if (store.phone) {
    receipt += centerText(store.phone) + '\n';
  }
  receipt += divider + '\n';

  // Sale info
  receipt += `Sale #: ${sale.id.slice(0, 8)}\n`;
  receipt += `Date: ${formatDate(new Date(sale.createdAt))}\n`;
  receipt += `Cashier: ${sale.cashierName}\n`;
  receipt += thinDivider + '\n';

  // Items
  sale.items.forEach(item => {
    receipt += `${item.productName}\n`;
    const qtyLabel =
      item.unitType === 'kg' ? `${item.quantity} kg` : `${item.quantity}`;
    const itemLine = `  ${qtyLabel} x ${formatCurrency(
      item.unitPrice,
      currency,
    )}`;
    const itemTotal = formatCurrency(item.total, currency);
    receipt += formatLine(itemLine, itemTotal) + '\n';
    if (item.discount > 0) {
      receipt +=
        formatLine(
          '  Discount',
          `-${formatCurrency(item.discount, currency)}`,
        ) + '\n';
    }
  });

  receipt += thinDivider + '\n';

  // Totals
  receipt +=
    formatLine('Subtotal:', formatCurrency(sale.subtotal, currency)) + '\n';
  if (sale.discount > 0) {
    receipt +=
      formatLine('Discount:', `-${formatCurrency(sale.discount, currency)}`) +
      '\n';
  }
  receipt += divider + '\n';
  receipt += formatLine('TOTAL:', formatCurrency(sale.total, currency)) + '\n';
  receipt += divider + '\n';

  // Payment info
  const paymentMethodText = sale.paymentMethod === 'cash' ? 'Cash' : 'Card';
  receipt += formatLine('Payment:', paymentMethodText) + '\n';

  receipt += '\n';
  receipt += centerText('Thank you for your purchase!') + '\n';
  receipt += centerText('Please come again') + '\n';

  return receipt;
};

export const generateReceiptHtml = (data: ReceiptData): string => {
  const { sale, store } = data;
  const currency = store.currency;

  const itemsHtml = sale.items
    .map(
      item => `
      <tr>
        <td>${item.productName}</td>
        <td style="text-align: center;">${
          item.unitType === 'kg' ? `${item.quantity} kg` : item.quantity
        }</td>
        <td style="text-align: right;">${formatCurrency(
          item.unitPrice,
          currency,
        )}</td>
        <td style="text-align: right;">${formatCurrency(
          item.total,
          currency,
        )}</td>
      </tr>
      ${
        item.discount > 0
          ? `<tr><td colspan="3" style="font-size: 12px; color: #666;">Discount</td><td style="text-align: right; color: #22C55E;">-${formatCurrency(
              item.discount,
              currency,
            )}</td></tr>`
          : ''
      }
    `,
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          max-width: 400px;
          margin: 0 auto;
          padding: 20px;
          background: #fff;
        }
        .header {
          text-align: center;
          margin-bottom: 20px;
          padding-bottom: 15px;
          border-bottom: 2px solid #000;
        }
        .store-name {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        .store-info {
          font-size: 14px;
          color: #666;
        }
        .sale-info {
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 1px dashed #ccc;
        }
        .sale-info p {
          margin: 5px 0;
          font-size: 14px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 15px;
        }
        th {
          text-align: left;
          padding: 8px 4px;
          border-bottom: 1px solid #000;
          font-size: 14px;
        }
        td {
          padding: 8px 4px;
          font-size: 14px;
          border-bottom: 1px solid #eee;
        }
        .totals {
          margin-top: 15px;
          padding-top: 15px;
          border-top: 2px solid #000;
        }
        .totals .row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 14px;
        }
        .totals .total {
          font-size: 20px;
          font-weight: bold;
        }
        .payment {
          margin-top: 15px;
          padding: 10px;
          background: #f5f5f5;
          border-radius: 8px;
        }
        .footer {
          text-align: center;
          margin-top: 20px;
          padding-top: 15px;
          border-top: 1px dashed #ccc;
          color: #666;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="store-name">${store.name}</div>
        ${store.address ? `<div class="store-info">${store.address}</div>` : ''}
        ${store.phone ? `<div class="store-info">${store.phone}</div>` : ''}
      </div>

      <div class="sale-info">
        <p><strong>Sale #:</strong> ${sale.id.slice(0, 8)}</p>
        <p><strong>Date:</strong> ${formatDate(new Date(sale.createdAt))}</p>
        <p><strong>Cashier:</strong> ${sale.cashierName}</p>
      </div>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th style="text-align: center;">Qty</th>
            <th style="text-align: right;">Price</th>
            <th style="text-align: right;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <div class="totals">
        <div class="row">
          <span>Subtotal</span>
          <span>${formatCurrency(sale.subtotal, currency)}</span>
        </div>
        ${
          sale.discount > 0
            ? `<div class="row" style="color: #22C55E;">
                <span>Discount</span>
                <span>-${formatCurrency(sale.discount, currency)}</span>
              </div>`
            : ''
        }
        <div class="row total">
          <span>TOTAL</span>
          <span>${formatCurrency(sale.total, currency)}</span>
        </div>
      </div>

      <div class="payment">
        <strong>Payment Method:</strong> ${
          sale.paymentMethod === 'cash' ? 'Cash' : 'Card'
        }
      </div>

      <div class="footer">
        <p>Thank you for your purchase!</p>
        <p>Please come again</p>
      </div>
    </body>
    </html>
  `;
};

export const shareReceipt = async (data: ReceiptData): Promise<void> => {
  const receiptText = generateReceiptText(data);

  try {
    await Share.share({
      message: receiptText,
      title: `Receipt - ${data.store.name}`,
    });
  } catch (error) {
    console.error('Failed to share receipt:', error);
    throw error;
  }
};
