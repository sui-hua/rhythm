export const REDIS_KEYS = {
  REFRESH_TOKEN: (userId: string) => `user:refresh:${userId}`,
}