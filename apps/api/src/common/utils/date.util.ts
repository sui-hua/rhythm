import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';

// 统一按 UTC 处理，避免受服务器时区影响
dayjs.extend(utc);

/**
 * 将日期字符串解析为 Date
 */
export function parseDate(dateStr: string): Date {
  return dayjs.utc(dateStr).toDate();
}

/**
 * 将 Date 格式化为 YYYY-MM-DD
 */
export function formatDate(date: Date): string {
  return dayjs.utc(date).format('YYYY-MM-DD');
}

/**
 * 将时间字符串解析为 Date
 */
export function parseTime(timeStr: string): Date {
  const [hour, minute] = timeStr.split(':').map(Number);
  return dayjs.utc(0).hour(hour).minute(minute).toDate();
}

/**
 * 将 Date 格式化为 HH:mm
 */
export function formatTime(time: Date): string {
  return dayjs.utc(time).format('HH:mm');
}