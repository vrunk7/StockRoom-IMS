// Shared helpers used by StatusBadge, ProductTable, CSV export and the pages.

export const getStatus = ({ quantity, reorderLevel }) => {
  if (quantity <= 0) return 'Out of Stock';
  if (quantity <= reorderLevel) return 'Low Stock';
  return 'In Stock';
};

// Change currency/locale here once and the whole app follows.
export const formatCurrency = (amount, digits = 2) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount || 0);
