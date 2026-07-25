import type { ScriptKind, WizardForms } from '../types'

type ScriptFormProps = {
  kind: ScriptKind
  forms: WizardForms
  onChange: (forms: WizardForms) => void
  onBack: () => void
  onGenerate: () => void
  meta: { title: string; blurb: string }
}

export function ScriptForm({
  kind,
  forms,
  onChange,
  onBack,
  onGenerate,
  meta,
}: ScriptFormProps) {
  const patch = <K extends ScriptKind>(key: K, value: WizardForms[K]) => {
    onChange({ ...forms, [key]: value })
  }

  return (
    <section className="panel form-panel" aria-labelledby="form-title">
      <div className="panel-head">
        <h2 id="form-title">{meta.title}設定</h2>
        <p>{meta.blurb}</p>
      </div>

      <div className="form-body">
        {kind === 'npc' && (
          <>
            <label className="field">
              <span>NPC 名稱</span>
              <input
                value={forms.npc.npcName}
                onChange={(e) =>
                  patch('npc', { ...forms.npc, npcName: e.target.value })
                }
              />
            </label>
            <label className="field">
              <span>開場白</span>
              <textarea
                rows={3}
                value={forms.npc.greeting}
                onChange={(e) =>
                  patch('npc', { ...forms.npc, greeting: e.target.value })
                }
              />
            </label>
            <fieldset className="field-set">
              <legend>選項（每行一個）</legend>
              {forms.npc.options.map((opt, i) => (
                <div className="option-row" key={i}>
                  <input
                    value={opt}
                    onChange={(e) => {
                      const options = [...forms.npc.options]
                      options[i] = e.target.value
                      patch('npc', { ...forms.npc, options })
                    }}
                    aria-label={`選項 ${i + 1}`}
                  />
                  <button
                    type="button"
                    className="btn btn-tiny"
                    onClick={() => {
                      const options = forms.npc.options.filter((_, idx) => idx !== i)
                      patch('npc', {
                        ...forms.npc,
                        options: options.length ? options : [''],
                      })
                    }}
                    disabled={forms.npc.options.length <= 1}
                  >
                    刪
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() =>
                  patch('npc', {
                    ...forms.npc,
                    options: [...forms.npc.options, '新選項'],
                  })
                }
              >
                新增選項
              </button>
            </fieldset>
            <label className="field">
              <span>結尾台詞</span>
              <input
                value={forms.npc.farewell}
                onChange={(e) =>
                  patch('npc', { ...forms.npc, farewell: e.target.value })
                }
              />
            </label>
          </>
        )}

        {kind === 'portal' && (
          <>
            <label className="field">
              <span>傳送門名稱</span>
              <input
                value={forms.portal.portalName}
                onChange={(e) =>
                  patch('portal', { ...forms.portal, portalName: e.target.value })
                }
              />
            </label>
            <div className="field-row">
              <label className="field">
                <span>目標地圖 ID</span>
                <input
                  value={forms.portal.targetMapId}
                  onChange={(e) =>
                    patch('portal', {
                      ...forms.portal,
                      targetMapId: e.target.value,
                    })
                  }
                />
              </label>
              <label className="field">
                <span>目標 Portal</span>
                <input
                  value={forms.portal.targetPortal}
                  onChange={(e) =>
                    patch('portal', {
                      ...forms.portal,
                      targetPortal: e.target.value,
                    })
                  }
                />
              </label>
            </div>
            <label className="field">
              <span>最低等級（0 表示不限制）</span>
              <input
                inputMode="numeric"
                value={forms.portal.levelMin}
                onChange={(e) =>
                  patch('portal', { ...forms.portal, levelMin: e.target.value })
                }
              />
            </label>
            <label className="field">
              <span>拒絕提示</span>
              <textarea
                rows={2}
                value={forms.portal.denyMessage}
                onChange={(e) =>
                  patch('portal', {
                    ...forms.portal,
                    denyMessage: e.target.value,
                  })
                }
              />
            </label>
          </>
        )}

        {kind === 'quest' && (
          <>
            <div className="field-row">
              <label className="field">
                <span>任務 ID</span>
                <input
                  value={forms.quest.questId}
                  onChange={(e) =>
                    patch('quest', { ...forms.quest, questId: e.target.value })
                  }
                />
              </label>
              <label className="field">
                <span>任務名稱</span>
                <input
                  value={forms.quest.questName}
                  onChange={(e) =>
                    patch('quest', { ...forms.quest, questName: e.target.value })
                  }
                />
              </label>
            </div>
            <label className="field">
              <span>接取對話</span>
              <textarea
                rows={3}
                value={forms.quest.startText}
                onChange={(e) =>
                  patch('quest', { ...forms.quest, startText: e.target.value })
                }
              />
            </label>
            <label className="field">
              <span>完成對話</span>
              <textarea
                rows={2}
                value={forms.quest.completeText}
                onChange={(e) =>
                  patch('quest', {
                    ...forms.quest,
                    completeText: e.target.value,
                  })
                }
              />
            </label>
            <div className="field-row">
              <label className="field">
                <span>獎勵楓幣</span>
                <input
                  inputMode="numeric"
                  value={forms.quest.rewardMesos}
                  onChange={(e) =>
                    patch('quest', {
                      ...forms.quest,
                      rewardMesos: e.target.value,
                    })
                  }
                />
              </label>
              <label className="field">
                <span>獎勵經驗</span>
                <input
                  inputMode="numeric"
                  value={forms.quest.rewardExp}
                  onChange={(e) =>
                    patch('quest', { ...forms.quest, rewardExp: e.target.value })
                  }
                />
              </label>
            </div>
          </>
        )}

        {kind === 'shop' && (
          <>
            <label className="field">
              <span>商店名稱</span>
              <input
                value={forms.shop.shopName}
                onChange={(e) =>
                  patch('shop', { ...forms.shop, shopName: e.target.value })
                }
              />
            </label>
            <label className="field">
              <span>招呼語</span>
              <textarea
                rows={2}
                value={forms.shop.greeting}
                onChange={(e) =>
                  patch('shop', { ...forms.shop, greeting: e.target.value })
                }
              />
            </label>
            <fieldset className="field-set">
              <legend>商品清單</legend>
              {forms.shop.items.map((item, i) => (
                <div className="shop-row" key={i}>
                  <input
                    placeholder="物品 ID"
                    value={item.itemId}
                    onChange={(e) => {
                      const items = [...forms.shop.items]
                      items[i] = { ...item, itemId: e.target.value }
                      patch('shop', { ...forms.shop, items })
                    }}
                    aria-label={`物品 ID ${i + 1}`}
                  />
                  <input
                    placeholder="價格"
                    inputMode="numeric"
                    value={item.price}
                    onChange={(e) => {
                      const items = [...forms.shop.items]
                      items[i] = { ...item, price: e.target.value }
                      patch('shop', { ...forms.shop, items })
                    }}
                    aria-label={`價格 ${i + 1}`}
                  />
                  <input
                    placeholder="備註"
                    value={item.label}
                    onChange={(e) => {
                      const items = [...forms.shop.items]
                      items[i] = { ...item, label: e.target.value }
                      patch('shop', { ...forms.shop, items })
                    }}
                    aria-label={`備註 ${i + 1}`}
                  />
                  <button
                    type="button"
                    className="btn btn-tiny"
                    onClick={() => {
                      const items = forms.shop.items.filter((_, idx) => idx !== i)
                      patch('shop', {
                        ...forms.shop,
                        items: items.length
                          ? items
                          : [{ itemId: '', price: '', label: '' }],
                      })
                    }}
                    disabled={forms.shop.items.length <= 1}
                  >
                    刪
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() =>
                  patch('shop', {
                    ...forms.shop,
                    items: [
                      ...forms.shop.items,
                      { itemId: '', price: '', label: '' },
                    ],
                  })
                }
              >
                新增商品
              </button>
            </fieldset>
          </>
        )}
      </div>

      <div className="panel-actions">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          上一步
        </button>
        <button type="button" className="btn btn-primary" onClick={onGenerate}>
          產生腳本
        </button>
      </div>
    </section>
  )
}
