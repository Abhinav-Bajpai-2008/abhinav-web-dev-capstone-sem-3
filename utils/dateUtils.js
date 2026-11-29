/**
 * Return a date at UTC midnight. Accepts Date-compatible values.
 * @param {Date|string|number} value
 * @returns {Date}
 */
function normalizeToUtcMidnight(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    const error = new TypeError('A valid date is required');
    error.statusCode = 400;
    throw error;
  }
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

module.exports = { normalizeToUtcMidnight };
