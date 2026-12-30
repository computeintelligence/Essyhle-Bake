export const toList = (result) =>
  Array.isArray(result) ? result : (result?.items ?? []);

export const currentMonth = () => new Date().toISOString().slice(0, 7);

export const monthOf = (value) => (value ? String(value).slice(0, 7) : "");

export const sumBy = (rows, key) =>
  rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);

export const isLive = (order) => order.status !== "Cancelled";