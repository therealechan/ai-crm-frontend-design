import dayjs from 'dayjs';

export function formatAmount(amount: number): string {
  return `\u00A5${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(date: string, format = 'YYYY-MM-DD'): string {
  if (!date) { return '-'; }
  return dayjs(date).format(format);
}

export function truncateText(text: string, maxLength = 20): string {
  if (!text) { return '-'; }
  if (text.length <= maxLength) { return text; }
  return `${text.slice(0, maxLength)}...`;
}

export function getStatusColorType(
  status: string,
  statusMap: Record<string, string>,
): string {
  return statusMap[status] ?? 'default';
}
