// Everything a client project changes lives here: what can be permitted, the branches, the roles and the accounts.

export type Column = 'view' | 'add' | 'edit' | 'remove' | 'other';
export type Permission = { id: string; name: string; column: Column };
export type Resource = { id: string; name: string; permissions: Permission[]; last: string; note?: string };
export type Card = { name: string; resources: Resource[] };
export type Section = { id: string; name: string; cards: Card[]; single?: Permission };
export type Role = { id: string; name: string; about: string; grants: string[] };
/** What an account may do in one branch: a role as the starting point, and its own copy of the ticks. */
export type Post = { role: string; grants: string[] };
export type Slot = [from: string, to: string];
export type User = {
  id: string; name: string; login: string; phone: string; email: string; birthday: string; address: string; note: string;
  active: boolean; owner?: boolean; posts: Record<string, Post>; general: boolean; others: boolean;
  /** Ids of the product groups this account may reach; no list means every group. */
  groups?: string[];
  /** Monday first; an empty day is a day without access. No list at all: any time. */
  hours?: Slot[][]; devices: { id: string; name: string; seen: string }[];
};
export type Branch = { id: string; name: string };
export type Group = { id: string; name: string; children: { id: string; name: string }[] };

type Spec = { v?: string; a?: string; e?: string; r?: string; h?: string; o?: string; note?: string };
const COLUMN = { v: 'view', a: 'add', e: 'edit', r: 'remove', h: 'remove', o: 'other' } as const;
/** v: Xem, a: Tạo, e: Chỉnh sửa, r: Xóa or h: Hủy, o: Khác. Several permissions in one column are parted by "|". */
function res(id: string, name: string, spec: Spec): Resource {
  const permissions = (['v', 'a', 'e', 'r', 'h', 'o'] as const).flatMap((k) => (spec[k] ? spec[k].split('|').map((n, i) => ({ id: `${id}.${k}${i || ''}`, name: n, column: COLUMN[k] })) : []));
  return { id, name, permissions, last: spec.h ? 'Hủy' : 'Xóa', note: spec.note };
}

export const SECTIONS: Section[] = [
  { id: 'tong-quan', name: 'Tổng quan', cards: [], single: { id: 'tong-quan.v', name: 'Xem tổng quan', column: 'view' } },
  { id: 'hang-hoa', name: 'Hàng hóa', cards: [
    { name: 'Hàng hóa', resources: [
      res('hang', 'Danh sách hàng hóa', { v: 'Hàng hóa', a: 'Hàng hóa', e: 'Hàng hóa', r: 'Hàng hóa', o: 'Import|Xem và sửa giá vốn|Xuất file|Xem và sửa giá nhập' }),
      res('gia', 'Thiết lập giá', { v: 'Bảng giá', a: 'Bảng giá', e: 'Bảng giá', r: 'Bảng giá', o: 'Import|Xuất file' }),
      res('bao-hanh', 'Bảo hành & Bảo trì', { v: 'Phiếu bảo hành', e: 'Phiếu bảo hành', o: 'Xuất file' }),
    ] },
    { name: 'Kho hàng', resources: [
      res('chuyen', 'Chuyển hàng', { v: 'Phiếu chuyển hàng|Tồn kho', a: 'Phiếu chuyển hàng', e: 'Phiếu chuyển hàng|Nhận hàng', h: 'Phiếu chuyển hàng', o: 'Xuất file|Sao chép' }),
      res('san-xuat', 'Sản xuất', { v: 'Phiếu sản xuất', a: 'Phiếu sản xuất', e: 'Phiếu sản xuất', h: 'Phiếu sản xuất', o: 'Xuất file' }),
      res('kiem', 'Kiểm kho', { v: 'Phiếu kiểm kho|Tồn kho', a: 'Phiếu kiểm kho', e: 'Hoàn thành phiếu', h: 'Phiếu kiểm kho', o: 'Xuất file|Sao chép' }),
      res('xuat-huy', 'Xuất hủy', { v: 'Phiếu xuất hủy', a: 'Phiếu xuất hủy', e: 'Phiếu xuất hủy', h: 'Phiếu xuất hủy', o: 'Xuất file|Sao chép' }),
    ] },
    { name: 'Nhập hàng', resources: [
      res('ncc', 'Nhà cung cấp', { v: 'Nhà cung cấp|Điện thoại', a: 'Nhà cung cấp', e: 'Nhà cung cấp', r: 'Nhà cung cấp', o: 'Import|Xuất file' }),
      res('no-ncc', 'Công nợ nhà cung cấp', { v: 'Công nợ', a: 'Thanh toán', e: 'Điều chỉnh công nợ', h: 'Thanh toán', o: 'Xuất file' }),
      res('dat-nhap', 'Đặt hàng nhập', { v: 'Phiếu đặt hàng nhập', a: 'Phiếu đặt hàng nhập', e: 'Phiếu đặt hàng nhập', h: 'Phiếu đặt hàng nhập', o: 'Xuất file|Sao chép' }),
      res('nhap', 'Nhập hàng', { v: 'Phiếu nhập hàng', a: 'Phiếu nhập hàng', e: 'Phiếu nhập hàng', h: 'Phiếu nhập hàng', o: 'Xuất file|Sao chép' }),
      res('tra-nhap', 'Trả hàng nhập', { v: 'Phiếu trả hàng nhập', a: 'Phiếu trả hàng nhập', e: 'Phiếu trả hàng nhập', h: 'Phiếu trả hàng nhập', o: 'Xuất file|Sao chép' }),
    ] },
  ] },
  { id: 'don-hang', name: 'Đơn hàng', cards: [
    { name: 'Đơn hàng', resources: [
      res('dat', 'Đặt hàng', { v: 'Phiếu đặt hàng', a: 'Phiếu đặt hàng', e: 'Phiếu đặt hàng', h: 'Phiếu đặt hàng', o: 'Xuất file|Sao chép|In lại' }),
      res('hoa-don', 'Hóa đơn', { v: 'Hóa đơn|Tồn kho', a: 'Hóa đơn', e: 'Hóa đơn|Giá bán|Giảm giá hóa đơn|Người bán', h: 'Hóa đơn', o: 'Xuất file|Sao chép|Phát hành hóa đơn điện tử|In lại' }),
      res('tra', 'Trả hàng', { v: 'Phiếu trả hàng', a: 'Phiếu trả hàng', e: 'Phiếu trả hàng', h: 'Phiếu trả hàng', o: 'Xuất file|Sao chép|In lại' }),
    ] },
    { name: 'Giao hàng', resources: [
      res('van-don', 'Vận đơn', { v: 'Vận đơn', a: 'Vận đơn', e: 'Trạng thái giao', h: 'Vận đơn', o: 'Xuất file' }),
      res('doi-tac', 'Đối tác giao hàng', { v: 'Đối tác giao hàng', a: 'Đối tác giao hàng', e: 'Đối tác giao hàng', r: 'Đối tác giao hàng', o: 'Đối soát COD' }),
    ] },
  ] },
  { id: 'khach-hang', name: 'Khách hàng', cards: [{ name: 'Khách hàng', resources: [
    res('khach', 'Danh sách khách hàng', { v: 'Khách hàng|Điện thoại', a: 'Khách hàng', e: 'Khách hàng', r: 'Khách hàng', o: 'Import|Xuất file' }),
    res('no-khach', 'Công nợ khách hàng', { v: 'Công nợ', e: 'Điều chỉnh công nợ', o: 'Xuất file' }),
    res('tt-khach', 'Thanh toán khách hàng', { a: 'Thanh toán', e: 'Thanh toán', h: 'Thanh toán', note: 'Phiếu thu tiền khách còn nợ, không gồm tiền thu ngay khi bán.' }),
    res('diem', 'Tích điểm', { v: 'Lịch sử tích điểm', e: 'Điểm tích lũy' }),
    res('khuyen-mai', 'Khuyến mại', { v: 'Khuyến mại', a: 'Khuyến mại', e: 'Khuyến mại', r: 'Khuyến mại' }),
    res('voucher', 'Voucher', { v: 'Voucher', a: 'Voucher', e: 'Voucher', r: 'Voucher', o: 'Phát hành|Xuất file' }),
    res('coupon', 'Coupon', { v: 'Coupon', a: 'Coupon', e: 'Coupon', r: 'Coupon', o: 'Phát hành|Xuất file' }),
  ] }] },
  { id: 'so-quy', name: 'Sổ quỹ', cards: [{ name: 'Sổ quỹ', resources: [
    res('quy', 'Phiếu thu chi', { v: 'Sổ quỹ|Tồn quỹ', a: 'Phiếu thu chi', e: 'Phiếu thu chi', h: 'Phiếu thu chi', o: 'Xuất file' }),
    res('tai-khoan-nh', 'Tài khoản ngân hàng', { v: 'Tài khoản', a: 'Tài khoản', e: 'Tài khoản', r: 'Tài khoản' }),
  ] }] },
  { id: 'ban-online', name: 'Bán online', cards: [{ name: 'Bán online', resources: [
    res('mang-xh', 'Mạng xã hội', { v: 'Tin nhắn, bình luận', e: 'Trả lời khách', o: 'Kết nối trang' }),
    res('san-tmdt', 'Sàn thương mại điện tử', { v: 'Đơn hàng từ sàn', e: 'Đồng bộ hàng hóa', o: 'Kết nối gian hàng' }),
    res('web', 'Website bán hàng', { v: 'Website', e: 'Website' }),
  ] }] },
  { id: 'bao-cao', name: 'Phân tích & Báo cáo', cards: [
    { name: 'Phân tích', resources: [res('phan-tich', 'Phân tích', { v: 'Kinh doanh|Hàng hóa|Khách hàng|Hiệu quả' })] },
    { name: 'Báo cáo', resources: [
      res('bc-ngay', 'Báo cáo cuối ngày', { v: 'Báo cáo cuối ngày', o: 'Xuất file' }),
      res('bc-ban', 'Báo cáo bán hàng', { v: 'Thời gian|Lợi nhuận|Giảm giá hóa đơn|Nhân viên', o: 'Xuất file' }),
      res('bc-hang', 'Báo cáo hàng hóa', { v: 'Bán hàng|Lợi nhuận|Xuất nhập tồn', o: 'Xuất file' }),
      res('bc-tc', 'Báo cáo tài chính', { v: 'Báo cáo tài chính', o: 'Xuất file' }),
    ] },
  ] },
  { id: 'nhan-vien', name: 'Nhân viên', cards: [{ name: 'Nhân viên', resources: [
    res('nv', 'Danh sách nhân viên', { v: 'Nhân viên', a: 'Nhân viên', e: 'Nhân viên', r: 'Nhân viên', o: 'Import|Xuất file' }),
    res('cong', 'Lịch làm việc và chấm công', { v: 'Lịch làm việc|Bảng chấm công', a: 'Lịch làm việc', e: 'Lịch làm việc|Chấm công', o: 'Xuất file' }),
    res('luong', 'Bảng tính lương', { v: 'Bảng lương', a: 'Bảng lương', e: 'Bảng lương', h: 'Bảng lương', o: 'Chốt lương|Xuất file' }),
  ] }] },
  { id: 'thiet-lap', name: 'Thiết lập', cards: [{ name: 'Thiết lập', resources: [
    res('cua-hang', 'Thông tin cửa hàng', { v: 'Thông tin cửa hàng', e: 'Thông tin cửa hàng' }),
    res('chi-nhanh', 'Chi nhánh', { v: 'Chi nhánh', a: 'Chi nhánh', e: 'Chi nhánh', r: 'Chi nhánh' }),
    res('nguoi-dung', 'Người dùng', { v: 'Người dùng|Vai trò', a: 'Người dùng|Vai trò', e: 'Người dùng|Vai trò', r: 'Người dùng|Vai trò' }),
    res('mau-in', 'Mẫu in', { v: 'Mẫu in', a: 'Mẫu in', e: 'Mẫu in', r: 'Mẫu in' }),
    res('khoa-so', 'Khóa sổ', { v: 'Khóa sổ', e: 'Khóa sổ' }),
    res('lich-su', 'Lịch sử thao tác', { v: 'Lịch sử thao tác' }),
  ] }] },
];

export const permissionsOf = (s: Section) => [...(s.single ? [s.single] : []), ...s.cards.flatMap((c) => c.resources.flatMap((r) => r.permissions))];
export const PERMISSIONS = SECTIONS.flatMap(permissionsOf);

/** 'hang' takes a whole resource, 'hang:vae' its columns, 'hang.o1' one permission. */
const pick = (list: string) => { const want = list.split(' '); return PERMISSIONS.filter((p) => { const [r, k] = p.id.split('.'); return want.some((w) => w === r || w === p.id || (w.startsWith(r + ':') && w.slice(r.length + 1).includes(k[0]))); }).map((p) => p.id); };
const manager = PERMISSIONS.map((p) => p.id).filter((id) => !/^(cua-hang|chi-nhanh|nguoi-dung|khoa-so)\.[aer]/.test(id) && id !== 'bc-tc.v');

export const BRANCHES: Branch[] = [{ id: 'trung-tam', name: 'Chi nhánh trung tâm' }, { id: 'thu-duc', name: 'Chi nhánh Thủ Đức' }, { id: 'da-nang', name: 'Chi nhánh Đà Nẵng' }];
const group = (id: string, name: string, children: string): Group => ({ id, name, children: children.split('|').map((n, i) => ({ id: `${id}.${i}`, name: n })) });
export const GROUPS: Group[] = [
  group('do-uong', 'Đồ uống', 'Nước ngọt|Cà phê, trà|Sữa'),
  group('thuc-pham', 'Thực phẩm', 'Bánh kẹo|Mì, cháo ăn liền|Gia vị'),
  group('gia-dung', 'Đồ gia dụng', 'Giặt rửa|Đồ bếp|Giấy, khăn'),
  group('cham-soc', 'Chăm sóc cá nhân', 'Dầu gội, sữa tắm|Răng miệng'),
];
export const ROLES: Role[] = [
  { id: 'quan-tri', name: 'Quản trị chi nhánh', about: 'Quản lý mọi việc trong chi nhánh', grants: manager },
  { id: 'kho', name: 'Nhân viên kho', about: '', grants: pick('hang:v gia:v chuyen kiem:vaeo kiem.h xuat-huy:va ncc:v dat-nhap:v nhap:vae tra-nhap:va') },
  { id: 'thu-ngan', name: 'Nhân viên thu ngân', about: '', grants: pick('hang:v gia:v dat:vaeo hoa-don:vao hoa-don.e3 tra:va van-don:va khach:vae diem:v tt-khach:a khuyen-mai:v quy:va bc-ngay:v') },
  { id: 'ke-toan', name: 'Kế toán', about: '', grants: pick('tong-quan hang.v hang.o1 hang.o2 hang.o3 ncc:v no-ncc nhap:v nhap.o hoa-don:v hoa-don.o hoa-don.o2 khach:v no-khach tt-khach quy tai-khoan-nh:v bc-ngay bc-ban bc-hang bc-tc cong:v luong:vae') },
];
const post = (role: string, extra: string[] = []): Post => { const g = new Set([...ROLES.find((r) => r.id === role)!.grants, ...extra]); return { role, grants: PERMISSIONS.filter((p) => g.has(p.id)).map((p) => p.id) }; };
const user = (u: Partial<User> & Pick<User, 'id' | 'name' | 'login'>): User => ({ phone: '', email: '', birthday: '', address: '', note: '', active: true, posts: {}, general: true, others: true, devices: [], ...u });
const office: Slot[][] = [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 6 ? [['08:00', '18:00']] : []));
export const USERS: User[] = [
  user({ id: 'u0', name: 'Admin', login: 'admin', owner: true, devices: [{ id: 'd1', name: 'Chrome trên Windows', seen: 'Đang dùng' }] }),
  user({ id: 'u1', name: 'Minh Thư', login: 'NV01', phone: '0900 000 001', posts: { 'trung-tam': post('thu-ngan', ['hoa-don.h']) }, others: false, hours: office, devices: [{ id: 'd2', name: 'Máy tính quầy 1', seen: '08:02 hôm nay' }, { id: 'd3', name: 'iPhone 15', seen: 'Hôm qua' }] }),
  user({ id: 'u2', name: 'Quốc Bảo', login: 'NV02', phone: '0900 000 002', posts: { 'trung-tam': post('quan-tri'), 'thu-duc': post('quan-tri') } }),
  user({ id: 'u3', name: 'Hoài An', login: 'NV03', phone: '0900 000 003', posts: { 'thu-duc': post('kho') } }),
  user({ id: 'u4', name: 'Ngọc Lan', login: 'NV04', phone: '0900 000 004', posts: { 'trung-tam': post('ke-toan') } }),
  user({ id: 'u5', name: 'Văn Tâm', login: 'NV05', phone: '0900 000 005', posts: { 'da-nang': post('thu-ngan') }, active: false }),
];
