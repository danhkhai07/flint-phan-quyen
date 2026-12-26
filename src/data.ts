// Everything a client project changes lives here: what can be done, where, and who the roles are.

/** Actions are bits, so one number holds everything a role may do in a feature. */
export const ACTIONS = [
  { bit: 1, key: 'view', name: 'Xem' },
  { bit: 2, key: 'add', name: 'Thêm' },
  { bit: 4, key: 'edit', name: 'Sửa' },
  { bit: 8, key: 'remove', name: 'Xóa' },
  { bit: 16, key: 'approve', name: 'Duyệt' },
  { bit: 32, key: 'export', name: 'Xuất file' },
] as const;
export type Action = (typeof ACTIONS)[number];

export type Feature = { id: string; name: string; image: string; mask: number };
export type Role = { id: string; name: string; short: string; people: number; locked?: boolean };
export type Grants = Record<string, Record<string, number>>;

const ALL = 63;
export const FEATURES: Feature[] = [
  { id: 'ban', name: 'Bán hàng', image: 'ban', mask: 1 + 2 + 4 + 8 },
  { id: 'don', name: 'Đơn hàng', image: 'don', mask: ALL },
  { id: 'giao', name: 'Giao hàng', image: 'giao', mask: 1 + 2 + 4 + 16 },
  { id: 'khach', name: 'Khách hàng', image: 'khach', mask: 1 + 2 + 4 + 8 + 32 },
  { id: 'kho', name: 'Tồn kho', image: 'kho', mask: 1 + 4 + 16 + 32 },
  { id: 'nhap', name: 'Nhập hàng', image: 'nhap', mask: ALL },
  { id: 'thu', name: 'Thu chi', image: 'thu', mask: ALL },
  { id: 'baocao', name: 'Báo cáo', image: 'baocao', mask: 1 + 32 },
  { id: 'lich', name: 'Ca làm', image: 'lich', mask: 1 + 2 + 4 + 8 + 16 },
  { id: 'khoa', name: 'Tài khoản', image: 'khoa', mask: 1 + 2 + 4 + 8 },
];

export const ROLES: Role[] = [
  { id: 'chu', name: 'Chủ cửa hàng', short: 'CH', people: 1, locked: true },
  { id: 'quanly', name: 'Quản lý', short: 'QL', people: 2 },
  { id: 'thungan', name: 'Thu ngân', short: 'TN', people: 4 },
  { id: 'banhang', name: 'Bán hàng', short: 'BH', people: 7 },
  { id: 'thukho', name: 'Thủ kho', short: 'TK', people: 2 },
  { id: 'ketoan', name: 'Kế toán', short: 'KT', people: 1 },
];

export const GRANTS: Grants = {
  chu: Object.fromEntries(FEATURES.map((f) => [f.id, f.mask])),
  quanly: { ban: 15, don: 63, giao: 23, khach: 47, kho: 53, nhap: 23, thu: 7, baocao: 33, lich: 31, khoa: 1 },
  thungan: { ban: 7, don: 7, giao: 1, khach: 7, kho: 1, nhap: 0, thu: 3, baocao: 0, lich: 1, khoa: 0 },
  banhang: { ban: 7, don: 3, giao: 1, khach: 3, kho: 1, nhap: 0, thu: 0, baocao: 0, lich: 1, khoa: 0 },
  thukho: { ban: 0, don: 1, giao: 23, khach: 0, kho: 53, nhap: 7, thu: 0, baocao: 0, lich: 1, khoa: 0 },
  ketoan: { ban: 1, don: 33, giao: 1, khach: 33, kho: 33, nhap: 33, thu: 63, baocao: 33, lich: 1, khoa: 0 },
};
