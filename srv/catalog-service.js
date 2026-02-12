const cds = require('@sap/cds');

module.exports = cds.service.impl(function () {

  const { teas } = this.entities;

  /* ----------------------------------
     🔒 CREATE (POST) – Tea name restriction
  ---------------------------------- */
  this.before('CREATE', teas, async (req) => {

    const { name } = req.data;

    // ❌ Empty or missing name
    if (!name || name.trim().length === 0) {
      req.error(400, 'Tea name is required');
    }

    // ❌ Name length restriction
    if (name.length < 3) {
      req.error(400, 'Tea name must be at least 3 characters long');
    }

    // ❌ Restrict special characters (optional)
    const validNameRegex = /^[a-zA-Z\s]+$/;
    if (!validNameRegex.test(name)) {
      req.error(400, 'Tea name can contain only letters and spaces');
    }

    // ❌ Duplicate tea name check
    const existingTea = await SELECT.one
      .from(teas)
      .where({ name });

    if (existingTea) {
      req.error(409, `Tea with name "${name}" already exists`);
    }
  });

  /* ----------------------------------
     🔒 UPDATE – Stock validation
  ---------------------------------- */
  this.before('UPDATE', teas, req => {
    if (req.data.stock < 0) {
      req.error(400, 'Stock cannot be negative');
    }
  });

  /* ----------------------------------
     ☕ sellTea Action
  ---------------------------------- */
  this.on('sellTea', async (req) => {

    const { teaID, qty } = req.data;

    // ✅ Input validation
    if (!teaID) {
      return req.error(400, 'Tea ID is required');
    }

    if (!qty || qty <= 0) {
      return req.error(400, 'Quantity must be greater than zero');
    }

    // ✅ Read tea
    const tea = await SELECT.one
      .from(teas)
      .where({ ID: teaID });

    if (!tea) {
      return req.error(404, 'Tea not found');
    }

    // ✅ Business rule
    if (tea.stock < qty) {
      return req.error(400, 'Not enough stock');
    }

    // ✅ Atomic update
    await UPDATE(teas)
      .set({ stock: { '-=': qty } })
      .where({ ID: teaID });

    // ✅ Response
    return {
      message: `Sold ${qty} tea(s) successfully ☕`,
      remainingStock: tea.stock - qty
    };
  });

});
