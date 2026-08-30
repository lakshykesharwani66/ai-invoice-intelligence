export function calculateInvoice(items = []) {
  let subtotal = 0;
  let taxTotal = 0;

  for (const item of items) {
    const quantity = Number(item.quantity || 0);
    const unitPrice = Number(item.unitPrice || 0);
    const taxPercent = Number(item.taxPercent || 0);
    const base = quantity * unitPrice;
    const tax = base * taxPercent / 100;
    subtotal += base;
    taxTotal += tax;
  }

  return {
    subtotal: Number(subtotal.toFixed(2)),
    taxTotal: Number(taxTotal.toFixed(2)),
    grandTotal: Number((subtotal + taxTotal).toFixed(2))
  };
}
