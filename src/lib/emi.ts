export const EMI_MONTHS = [3, 6, 9];
/** No-cost EMI: no interest. Rounded up to a whole rupee, so the last payment can be slightly lower. */
export const monthly = (price: number, months: number) => Math.ceil(price / months);
