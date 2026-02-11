const cds = require('@sap/cds');

module.exports = cds.service.impl(function () {

  const { teas } = this.entities;

  // Validation before update
this.before('UPDATE', teas, req => {
  if (req.data.stock < 0) {
    req.error(400, 'Stock cannot be negative');
  }
});

this.on('sellTea', async (req) => {

  const { teaID, qty } = req.data;

  // ✅ 1. Validate input
  if (!teaID) {
    return req.error(400, 'Tea ID is required');
  }

  if (!qty || qty <= 0) {
    return req.error(400, 'Quantity must be greater than zero');
  }

  // ✅ 2. Read current tea data
  const tea = await SELECT.one
    .from(this.entities.teas)
    .where({ ID: teaID });

  if (!tea) {
    return req.error(404, 'Tea not found');
  }

  // ✅ 3. Business rule validation
  if (tea.stock < qty) {
    return req.error(400, 'Not enough stock');
  }

  // ✅ 4. Atomic stock update (BEST PRACTICE)
  await UPDATE(this.entities.teas)
    .set({ stock: { '-=': qty } })
    .where({ ID: teaID });

  // ✅ 5. Action response
  return {
    message: `Sold ${qty} tea(s) successfully ☕`,
    remainingStock: tea.stock - qty
  };
});


});
