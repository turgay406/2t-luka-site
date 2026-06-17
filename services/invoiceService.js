const { jsPDF } = require('jspdf');
require('jspdf-autotable');

class InvoiceService {
  static async generateInvoicePDF(order) {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // Header
    doc.setFontSize(22);
    doc.setTextColor(40, 44, 52);
    doc.text('2T LUKA E-TICARET', 15, 20);
    
    doc.setFontSize(10);
    doc.text('Ataturk Mah. Teknoloji Cad. No:1', 15, 28);
    doc.text('Umraniye / Istanbul', 15, 33);
    doc.text('Tel: 0850 000 00 00', 15, 38);

    doc.setFontSize(18);
    doc.text('FATURA', pageWidth - 60, 20);
    
    doc.setFontSize(10);
    doc.text(`Fatura No: ${order.orderNumber}`, pageWidth - 60, 28);
    doc.text(`Tarih: ${new Date(order.createdAt).toLocaleDateString('tr-TR')}`, pageWidth - 60, 33);

    // Billing Info
    doc.setFontSize(12);
    doc.text('Fatura Adresi:', 15, 55);
    doc.setFontSize(10);
    const b = order.billingAddress;
    doc.text(`${b.firstName} ${b.lastName}`, 15, 62);
    doc.text(b.address, 15, 67);
    doc.text(`${b.district} / ${b.city}`, 15, 72);
    if (b.taxNumber) {
      doc.text(`VKN: ${b.taxNumber} - Daire: ${b.taxOffice}`, 15, 77);
    }

    // Items Table
    const tableData = order.items.map(item => [
      item.product?.name || 'Urun',
      item.quantity.toString(),
      `${item.price} ${order.currency}`,
      `${(item.price * item.quantity).toFixed(2)} ${order.currency}`
    ]);

    doc.autoTable({
      startY: 90,
      head: [['Urun Adi', 'Adet', 'Birim Fiyat', 'Toplam']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillStyle: [15, 23, 42] }
    });

    // Totals
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.text(`Ara Toplam: ${order.subtotal.toFixed(2)} ${order.currency}`, pageWidth - 60, finalY);
    doc.text(`Kargo: ${order.shippingCost.toFixed(2)} ${order.currency}`, pageWidth - 60, finalY + 7);
    if (order.discount) {
      doc.text(`Indirim: -${order.discount.toFixed(2)} ${order.currency}`, pageWidth - 60, finalY + 14);
    }
    doc.setFontSize(14);
    doc.text(`GENEL TOPLAM: ${order.total.toFixed(2)} ${order.currency}`, pageWidth - 60, finalY + 25);

    return doc.output('arraybuffer');
  }
}

module.exports = InvoiceService;
