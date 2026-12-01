import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Redis } from "@upstash/redis";

// 後台資料（會員名單、線上月刊）的鍵值儲存
// 正式環境：Upstash Redis（跟瀏覽次數同一個資料庫）
// 本機開發且沒有設定 Redis 時：存在專案的 .data/store.json，方便測試

type Store = {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
};

const hasRedisEnv =
  !!(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL) &&
  !!(process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN);

function redisStore(): Store {
  const redis = Redis.fromEnv();
  return {
    get: (key) => redis.get(key),
    async set(key, value) {
      await redis.set(key, value);
    },
  };
}

function fileStore(): Store {
  const file = path.join(process.cwd(), ".data", "store.json");
  const load = async (): Promise<Record<string, unknown>> => {
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch {
      return {};
    }
  };
  return {
    async get<T>(key: string) {
      return ((await load())[key] as T) ?? null;
    },
    async set(key, value) {
      const data = await load();
      data[key] = value;
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, JSON.stringify(data, null, 2));
    },
  };
}

const store: Store | null = hasRedisEnv ? redisStore() : process.env.NODE_ENV !== "production" ? fileStore() : null;

export const kvAvailable = store !== null;

export function kv() {
  if (!store) throw new Error("尚未串接資料庫（Upstash Redis）");
  return store;
}
