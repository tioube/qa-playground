import { Hono } from 'hono';

export const utilRoutes = new Hono();

// Helper handler for health check
async function handleHealth(c) {
  const uptime = typeof process !== 'undefined' && process.uptime ? process.uptime() : 0;
  return c.json({
    status: 'ok',
    uptime,
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    service: 'QA Playground Backend'
  });
}

// Helper handler for slow latency simulation
async function handleSlow(c) {
  const delayParam = c.req.query('delay');
  let delayMs = Number(delayParam) || 2000;

  // Clamp delay between 100ms and 10000ms
  delayMs = Math.min(Math.max(100, delayMs), 10000);

  await new Promise((resolve) => setTimeout(resolve, delayMs));

  return c.json({
    status: 'ok',
    delayedMs: delayMs,
    message: `Respons berhasil dikembalikan setelah simulasi jeda ${delayMs}ms`,
    timestamp: new Date().toISOString()
  });
}

// Helper handler for CSV report download
async function handleCsvDownload(c) {
  const store = c.get('store');
  const orders = store ? store.getOrders() : [];

  const headers = [
    'Order ID',
    'Tanggal',
    'Pelanggan',
    'Jumlah Item',
    'Subtotal (IDR)',
    'Diskon (IDR)',
    'Ongkir (IDR)',
    'Total (IDR)',
    'Status',
    'Metode Pembayaran'
  ];

  const rows = orders.map((o) => {
    const totalItems = (o.items || []).reduce((sum, item) => sum + item.quantity, 0);
    return [
      `"${o.id}"`,
      `"${o.createdAt}"`,
      `"${(o.recipientName || '').replace(/"/g, '""')}"`,
      totalItems,
      o.subtotal,
      o.discountAmount || 0,
      o.shippingFee || 0,
      o.total,
      `"${o.status}"`,
      `"${o.paymentMethod || 'bank_transfer'}"`
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\r\n');

  return c.body(csvContent, 200, {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': 'attachment; filename="laporan-penjualan.csv"',
    'Cache-Control': 'no-cache'
  });
}

// Support both /api/health and /health
utilRoutes.get('/api/health', handleHealth);
utilRoutes.get('/health', handleHealth);

// Support both /api/slow and /slow
utilRoutes.get('/api/slow', handleSlow);
utilRoutes.get('/slow', handleSlow);

// Support both /download/laporan.csv and /api/download/laporan.csv
utilRoutes.get('/download/laporan.csv', handleCsvDownload);
utilRoutes.get('/api/download/laporan.csv', handleCsvDownload);
