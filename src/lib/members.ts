import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Redis } from "@upstash/redis";
import type { PhotoCrop } from "@/lib/member-photo";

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
  /** 取景（不裁切原圖）；沒有就用預設：寬度填滿、上緣對齊 */
  crop?: PhotoCrop;
  /** 隱藏：暫停、退會等，各模組挑人時不會出現 */
  hidden?: boolean;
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

/** 001 期「會員夥伴」名冊各產業鏈的圓框底色（從月刊頁面取樣） */
export const DEFAULT_CHAIN_COLORS: Record<string, string> = {
  食品通路服務: "#3370a7",
  企業資產: "#ffb142",
  大健康產業服務: "#53bec1",
  身心靈與美學: "#e47a74",
  建築工程與土地升級: "#a94b37",
  貿易代理與製造代工: "#71ab71",
  企業公關與採購服務: "#f95a5e",
};

/** 新增的產業鏈還沒設定顏色時用月刊的深藍 */
export const FALLBACK_CHAIN_COLOR = "#1b2a4e";

const MEMBERS_KEY = "fulian:members";
const CHAIN_COLORS_KEY = "fulian:chain-colors";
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

/** 每個產業鏈的顏色（自己設定過的優先，其次是月刊預設色） */
export async function listChainColors(): Promise<Record<string, string>> {
  return { ...DEFAULT_CHAIN_COLORS, ...((await db().get<Record<string, string>>(CHAIN_COLORS_KEY)) ?? {}) };
}

export async function saveChainColors(colors: Record<string, string>) {
  await db().set(CHAIN_COLORS_KEY, colors);
}

export async function listMembers(): Promise<Member[]> {
  return (await db().get<Member[]>(MEMBERS_KEY)) ?? [];
}

export async function saveMembers(members: Member[]) {
  await db().set(MEMBERS_KEY, members);
}
