import "server-only";
import type { PhotoCrop } from "@/lib/member-photo";
import { kv, kvAvailable } from "@/lib/kv";

// 會員總名單與產業鏈的儲存層（後台各模組共用）

export type Member = {
  id: string;
  name: string;
  /** 專業別，例如 社群經營 */
  profession: string;
  /** 產業鏈，例如 建築工程與土地升級 */
  chain: string;
  /** 公司與職稱，例如 蜂電綠能有限公司 負責人（領導團隊等頁面會自動帶出） */
  company?: string;
  /** 介紹／品牌簡介（可換行；領導團隊、畢業導生頁面會自動帶出） */
  intro?: string;
  /** 理想合作對象，例如 家事律師 企業顧問 勞資顧問（畢業導生頁面會自動帶出） */
  partners?: string;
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

const db = kv;

export const membersAvailable = kvAvailable;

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
