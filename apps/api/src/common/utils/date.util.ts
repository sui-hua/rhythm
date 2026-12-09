import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import z from 'zod';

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
/** 日期编解码：入参 YYYY-MM-DD <-> 内部 Date */
export const dateCodec = z.codec(z.iso.date(), z.date(), {
  decode: parseDate,
  encode: formatDate,
});

/** 时间编解码：入参 HH:mm <-> 内部 Date */
export const timeCodec = z.codec(z.iso.time(), z.date(), {
  decode: parseTime,
  encode: formatTime,
});