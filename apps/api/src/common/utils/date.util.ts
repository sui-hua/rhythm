import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek.js';
import timezone from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';
import z from 'zod';

// 统一按 UTC 与东八区处理，避免受服务器时区影响
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isoWeek);

export const APP_TIMEZONE = 'Asia/Shanghai';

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

/**
 * 根据 YYYY-MM 获取该月 UTC 日期区间 [start, end)
 */
export function getMonthDateRange(monthStr: string): { start: Date; end: Date } {
  const start = dayjs.utc(`${monthStr}-01`);
  return {
    start: start.toDate(),
    end: start.add(1, 'month').toDate(),
  };
}