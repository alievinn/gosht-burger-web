// Bu cihazdan verilen siparişlerin kimlikleri (müşteri gizliliği için siparişler
// telefon numarasıyla değil, yalnızca sipariş veren cihazda listelenir)
const KEY = 'gosht_my_orders';

export const getMyOrderIds = (): string[] => {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; }
  catch { return []; }
};

export const saveMyOrder = (id: string) => {
  try { localStorage.setItem(KEY, JSON.stringify([id, ...getMyOrderIds().filter(x => x !== id)].slice(0, 30))); }
  catch { /* depolama kapalıysa yoksay */ }
};
