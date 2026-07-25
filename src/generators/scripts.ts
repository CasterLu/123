import type { NpcForm, PortalForm, QuestForm, ShopForm } from '../types'

function escapeJs(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, '\\n')
}

export function generateNpcScript(form: NpcForm): string {
  const options = form.options.filter((o) => o.trim().length > 0)
  const menu = options.map((o, i) => `#L${i}#${o}#l`).join('\\r\\n')

  const cases = options
    .map((opt, i) => {
      if (i === options.length - 1) {
        return `        case ${i}:
            cm.sendOk('${escapeJs(form.farewell || '再見！')}');
            break;`
      }
      return `        case ${i}:
            cm.sendOk('【${escapeJs(opt)}】\\r\\n\\r\\n（在此填入對應劇情）');
            break;`
    })
    .join('\n')

  return `/**
 * NPC：${form.npcName || '未命名'}
 * 由「楓之谷腳本精靈」產生 · OdinMS / HeavenMS 風格
 */
var status = -1;

function start() {
    status = -1;
    action(1, 0, 0);
}

function action(mode, type, selection) {
    if (mode === -1) {
        cm.dispose();
        return;
    }
    if (mode === 0 && status === 0) {
        cm.dispose();
        return;
    }
    if (mode === 1) {
        status++;
    } else {
        status--;
    }

    if (status === 0) {
        cm.sendSimple('${escapeJs(form.greeting)}\\r\\n\\r\\n${menu}');
    } else if (status === 1) {
        switch (selection) {
${cases}
            default:
                cm.sendOk('${escapeJs(form.farewell || '再見！')}');
                break;
        }
        cm.dispose();
    }
}
`
}

export function generatePortalScript(form: PortalForm): string {
  const levelMin = Number.parseInt(form.levelMin || '0', 10) || 0
  const mapId = form.targetMapId.trim() || '100000000'
  const portal = form.targetPortal.trim() || 'sp'

  return `/**
 * 傳送門：${form.portalName || '未命名'}
 * 目標地圖 ${mapId} / portal ${portal}
 * 由「楓之谷腳本精靈」產生
 */
function enter(pi) {
    var minLevel = ${levelMin};
    if (minLevel > 0 && pi.getPlayer().getLevel() < minLevel) {
        pi.playerMessage(5, '${escapeJs(form.denyMessage || '等級不足，無法通過。')}');
        return false;
    }
    pi.playPortalSound();
    pi.warp(${mapId}, '${escapeJs(portal)}');
    return true;
}
`
}

export function generateQuestScript(form: QuestForm): string {
  const questId = form.questId.trim() || '1000'
  const mesos = Number.parseInt(form.rewardMesos || '0', 10) || 0
  const exp = Number.parseInt(form.rewardExp || '0', 10) || 0

  return `/**
 * 任務：${form.questName || '未命名'} (#${questId})
 * 由「楓之谷腳本精靈」產生
 */
var status = -1;

function start(mode, type, selection) {
    if (mode === -1) {
        qm.dispose();
        return;
    }
    if (mode === 0 && status === 0) {
        qm.dispose();
        return;
    }
    if (mode === 1) {
        status++;
    } else {
        status--;
    }

    if (status === 0) {
        qm.sendAcceptDecline('${escapeJs(form.startText)}');
    } else if (status === 1) {
        qm.forceStartQuest(${questId});
        qm.sendOk('任務「${escapeJs(form.questName)}」已開始，加油！');
        qm.dispose();
    }
}

function end(mode, type, selection) {
    if (mode === -1) {
        qm.dispose();
        return;
    }
    if (mode === 0) {
        qm.dispose();
        return;
    }
    if (mode === 1) {
        status++;
    } else {
        status--;
    }

    if (status === 0) {
        qm.sendYesNo('${escapeJs(form.completeText)}');
    } else if (status === 1) {
${mesos > 0 ? `        qm.gainMeso(${mesos});\n` : ''}${exp > 0 ? `        qm.gainExp(${exp});\n` : ''}        qm.forceCompleteQuest(${questId});
        qm.sendOk('任務完成！');
        qm.dispose();
    }
}
`
}

export function generateShopScript(form: ShopForm): string {
  const itemLines = form.items
    .filter((i) => i.itemId.trim())
    .map((i) => {
      const price = Number.parseInt(i.price || '0', 10) || 0
      const comment = i.label.trim() ? ` // ${i.label.trim()}` : ''
      return `    cm.addItem(${i.itemId.trim()}, ${price});${comment}`
    })
    .join('\n')

  return `/**
 * 商店：${form.shopName || '未命名'}
 * 由「楓之谷腳本精靈」產生
 *
 * 注意：部分核心使用 cm.openShop(shopId)，
 * 若你的端是資料庫商店，請改成對應的 shopId。
 */
function start() {
    cm.sendYesNo('${escapeJs(form.greeting)}\\r\\n\\r\\n要看看商品嗎？');
}

function action(mode, type, selection) {
    if (mode !== 1) {
        cm.dispose();
        return;
    }
    // 示範：動態掛商品（需核心支援 addItem）
${itemLines || '    // cm.addItem(2000000, 50);'}
    cm.openShop(1);
    cm.dispose();
}
`
}
