export type KitOption = {
  key: string; name: string; quantity: number; cents: number;
  fixed: boolean; checked: boolean; available: boolean;
};
export type KitOptions = { rows: KitOption[]; percent: boolean; discount: number };

export function kitTotal(kit: KitOptions, selected: string[]) {
  const subtotal = kit.rows.filter(row => row.fixed || selected.includes(row.key))
    .reduce((sum, row) => sum + row.cents, 0);
  return Math.max(0, Math.round(kit.percent ? subtotal * (1 - kit.discount / 100) : subtotal - kit.discount * 100));
}
