export type ScriptKind = 'npc' | 'portal' | 'quest' | 'shop'

export type WizardStep = 'landing' | 'type' | 'form' | 'result'

export interface NpcForm {
  npcName: string
  greeting: string
  options: string[]
  farewell: string
}

export interface PortalForm {
  portalName: string
  targetMapId: string
  targetPortal: string
  levelMin: string
  denyMessage: string
}

export interface QuestForm {
  questId: string
  questName: string
  startText: string
  completeText: string
  rewardMesos: string
  rewardExp: string
}

export interface ShopForm {
  shopName: string
  greeting: string
  items: { itemId: string; price: string; label: string }[]
}

export interface WizardForms {
  npc: NpcForm
  portal: PortalForm
  quest: QuestForm
  shop: ShopForm
}

export const SCRIPT_KIND_META: Record<
  ScriptKind,
  { title: string; blurb: string; accent: string }
> = {
  npc: {
    title: 'NPC 對話',
    blurb: '產生 sendSimple / sendOk 多選對話腳本',
    accent: 'npc',
  },
  portal: {
    title: '傳送門',
    blurb: '進出地圖、等級限制與提示訊息',
    accent: 'portal',
  },
  quest: {
    title: '任務',
    blurb: '接取、完成與獎勵發放流程',
    accent: 'quest',
  },
  shop: {
    title: '商店',
    blurb: '開啟 NPC 商店並掛上商品清單',
    accent: 'shop',
  },
}

export const DEFAULT_FORMS: WizardForms = {
  npc: {
    npcName: '冒險島嚮導',
    greeting: '嗨～冒險者！需要我幫忙什麼嗎？',
    options: ['告訴我這裡的傳聞', '補充一下體力', '沒有，再見'],
    farewell: '加油喔，楓之谷等著你！',
  },
  portal: {
    portalName: '通往射手村',
    targetMapId: '100000000',
    targetPortal: 'sp',
    levelMin: '10',
    denyMessage: '等級不足 10 級，還不能通過這裡喔。',
  },
  quest: {
    questId: '1000',
    questName: '初次見面',
    startText: '幫我去村口打 10 隻綠水靈，完成後再回來找我。',
    completeText: '做得好！這是你的獎勵。',
    rewardMesos: '1000',
    rewardExp: '500',
  },
  shop: {
    shopName: '藥水商人',
    greeting: '歡迎光臨！今天想買點什麼？',
    items: [
      { itemId: '2000000', price: '50', label: '紅色藥水' },
      { itemId: '2000001', price: '160', label: '橘色藥水' },
      { itemId: '2000002', price: '320', label: '白色藥水' },
    ],
  },
}
