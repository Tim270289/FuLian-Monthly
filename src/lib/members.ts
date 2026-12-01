import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Redis } from "@upstash/redis";

// 會員總名單與產業鏈的儲存層（後台各模組共用）
// 正式環境：Upstash Redis（跟瀏覽次數同一個資料庫）
// 本機開發且沒有設定 Redis 時：存在專案的 .data/store.json，方便測試

export type Member = {
  id: string;
  name: string;
  /** 專業別，例如 社群經營 */
  profession: string;
  /** 產業鏈，例如 建築工程與土地升級 */
  chain: string;
  /** 去背照網址 */
  photo?: string;
  createdAt: number;
  updatedAt: number;
};

/** 001 期月刊使用的產業鏈，第一次使用時當作預設值 */
export const DEFAULT_CHAINS = [
  "食品通路服務",
  "企業資產",
  "大健康產業服務",
  "身心靈與美學",
  "建築工程與土地升級",
  "貿易代理與製造代工",
  "企業公關與採購服務",
];

const MEMBERS_KEY = "fulian:members";
const CHAINS_KEY = "fulian:chains";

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

function db() {
  if (!store) throw new Error("尚未串接資料庫（Upstash Redis），無法讀寫會員名單");
  return store;
}

export const membersAvailable = store !== null;

export async function listChains(): Promise<string[]> {
  return (await db().get<string[]>(CHAINS_KEY)) ?? DEFAULT_CHAINS;
}

export async function saveChains(chains: string[]) {
  await db().set(CHAINS_KEY, chains);
}

export async function listMembers(): Promise<Member[]> {
  return (await db().get<Member[]>(MEMBERS_KEY)) ?? [];
}

export async function saveMembers(members: Member[]) {
  await db().set(MEMBERS_KEY, members);
}
