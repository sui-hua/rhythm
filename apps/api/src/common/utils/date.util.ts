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
  // 固定拼接 1970-01-01，防止单独解析 HH:mm 时默认带入当天日期
  return dayjs.utc(`1970-01-01 ${timeStr}`).toDate();
}

/**
 * 将 Date 格式化为 HH:mm
 */
export function formatTime(time: Date): string {
  return dayjs.utc(time).format('HH:mm');
}