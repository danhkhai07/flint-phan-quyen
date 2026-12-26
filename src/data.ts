// Everything a client project changes lives here: what can be permitted, the roles and the accounts.

export type Column = 'view' | 'add' | 'edit' | 'remove' | 'other';
export type Permission = { id: string; name: string; short: string; column: Column; note?: string };
export type Resource = { id: string; name: string; permissions: Permission[] };
export type Section = { id: string; name: string; image: string; cards: { name: string; resources: Resource[] }[] };
export type Role = { id: string; name: string; about: string; system?: boolean; locked?: boolean; grants: string[] };
export type Person = { id: string; name: string; login: string; role: string; allow: string[]; deny: string[] };

/** The first four stand under their own heading, always in the same place; the rest is listed under "Khác". */
export const COLUMNS: { key: Column; name: string }[] = [
  { key: 'view', name: 'Xem' }, { key: 'add', name: 'Tạo' }, { key: 'edit', name: 'Chỉnh sửa' }, { key: 'remove', name: 'Xóa' }, { key: 'other', name: 'Khác' },
];
const VERBS = { v: 'view', a: 'add', e: 'edit', r: 'remove' } as const;
type Other = string | [name: string, note: string];

/** res('kho', 'Kho hàng', 'vaer') gives Xem, Tạo, Chỉnh sửa and Xóa; what follows goes under "Khác". */
function res(id: string, name: string, verbs: string, other: Other[] = [], notes: Partial<Record<Column, string>> = {}): Resource {
  const low = name[0].toLowerCase() + name.slice(1);
  return { id, name, permissions: [
    ...[...verbs].map((v) => { const column = VERBS[v as keyof typeof VERBS]; return { id: `${id}.${column}`, name: `${COLUMNS.find((c) => c.key === column)!.name} ${low}`, short: low, column, note: notes[column] }; }),
    ...other.map((o, i) => { const [text, note] = typeof o === 'string' ? [o, undefined] : o; return { id: `${id}.${i + 1}`, name: text, short: text, column: 'other' as const, note }; }),
  ] };
}

export const SECTIONS: Section[] = [
  { id: 'hang-hoa', name: 'Hàng hóa', image: 'kho', cards: [
    { name: 'Hàng hóa', resources: [
      res('hang', 'Hàng hóa', 'vaer', ['Nhập hàng hóa từ Excel', 'Xuất danh sách hàng hóa']),
      res('nhom-hang', 'Nhóm hàng', 'vaer'),
      res('gia-ban', 'Giá bán', 've', [['Quản lý bảng giá', 'Tạo và sửa các bảng giá riêng, ví dụ giá sỉ, giá đại lý.']]),
      res('gia-von', 'Giá vốn', 've', [], { view: 'Thấy giá nhập và lãi của từng mặt hàng.', edit: 'Sửa giá vốn làm thay đổi lợi nhuận trong báo cáo.' }),
    ] },
    { name: 'Kho hàng', resources: [
      res('ton-kho', 'Tồn kho', 've', [], { edit: 'Đặt mức tồn ít nhất và nhiều nhất để phần mềm nhắc nhập hàng.' }),
      res('kiem-kho', 'Phiếu kiểm kho', 'va', [['Cân bằng kho', 'Đổi số tồn trên phần mềm theo số đếm được.'], 'Xuất phiếu kiểm kho']),
      res('chuyen-kho', 'Phiếu chuyển kho', 'va', ['Xác nhận nhận hàng']),
      res('xuat-huy', 'Phiếu xuất hủy', 'var'),
    ] },
  ] },
  { id: 'mua-hang', name: 'Mua hàng', image: 'nhap', cards: [{ name: 'Nhập hàng', resources: [
    res('nha-cung-cap', 'Nhà cung cấp', 'vaer', [['Xem công nợ nhà cung cấp', 'Thấy số tiền cửa hàng còn nợ.'], 'Xuất danh sách nhà cung cấp']),
    res('phieu-nhap', 'Phiếu nhập hàng', 'vaer', [['Hoàn tất phiếu nhập', 'Hàng được cộng vào kho và ghi công nợ.'], 'Xuất phiếu nhập']),
    res('tra-nhap', 'Phiếu trả hàng nhập', 'va', ['Hoàn tất trả hàng nhập']),
  ] }] },
  { id: 'don-hang', name: 'Đơn hàng', image: 'don', cards: [
    { name: 'Bán hàng', resources: [
      res('hoa-don', 'Hóa đơn', 'vaer', [['Giảm giá trên hóa đơn', 'Tự giảm tiền cho khách khi bán.'], ['Sửa giá khi bán', 'Bán khác giá niêm yết.'], 'In lại hóa đơn', 'Xuất danh sách hóa đơn'], { remove: 'Hóa đơn đã xóa vẫn còn trong nhật ký.' }),
      res('dat-hang', 'Đơn đặt hàng', 'vaer', ['Xác nhận đơn', 'Hoàn tất đơn']),
      res('tra-hang', 'Phiếu trả hàng', 'va', [['Hoàn tiền cho khách', 'Lấy tiền trong két trả lại khách.']]),
    ] },
    { name: 'Giao hàng', resources: [res('giao-hang', 'Đơn giao hàng', 'vae', ['Đổi trạng thái giao', 'Đối soát tiền thu hộ'])] },
  ] },
  { id: 'khach-hang', name: 'Khách hàng', image: 'khach', cards: [{ name: 'Khách hàng', resources: [
    res('khach', 'Khách hàng', 'vaer', [['Xem số điện thoại', 'Bỏ tích thì số điện thoại bị che, ví dụ 0903 *** 226.'], ['Xem công nợ khách hàng', 'Thấy số tiền khách còn nợ.'], 'Xuất danh sách khách hàng']),
    res('nhom-khach', 'Nhóm khách hàng', 'vaer'),
    res('khuyen-mai', 'Khuyến mại', 'vaer', ['Phát hành voucher']),
  ] }] },
  { id: 'so-quy', name: 'Sổ quỹ', image: 'thu', cards: [{ name: 'Sổ quỹ', resources: [
    res('thu-chi', 'Phiếu thu chi', 'vaer', [['Xem số dư quỹ', 'Thấy tổng tiền mặt và tiền ngân hàng.'], 'Xuất sổ quỹ']),
    res('ca-quay', 'Ca thu ngân', 'v', ['Mở ca và chốt ca', ['Sửa số tiền chốt ca', 'Chỉ nên giao cho người quản lý.']]),
  ] }] },
  { id: 'bao-cao', name: 'Báo cáo', image: 'baocao', cards: [{ name: 'Báo cáo', resources: [
    res('bc-ban', 'Báo cáo bán hàng', 'v', ['Xuất báo cáo bán hàng']),
    res('bc-lai', 'Báo cáo lợi nhuận', 'v', ['Xuất báo cáo lợi nhuận'], { view: 'Thấy doanh thu, giá vốn và lãi của cả cửa hàng.' }),
    res('bc-kho', 'Báo cáo kho', 'v', ['Xuất báo cáo kho']),
  ] }] },
  { id: 'nhan-vien', name: 'Nhân viên', image: 'ban', cards: [{ name: 'Quản lý nhân viên', resources: [
    res('nhan-vien', 'Nhân viên', 'vaer', ['Đặt lại mật khẩu']),
    res('cham-cong', 'Bảng chấm công', 've', ['Duyệt công']),
    res('luong', 'Bảng lương', 'vae', ['Chốt lương']),
  ] }] },
  { id: 'thiet-lap', name: 'Thiết lập', image: 'khoa', cards: [{ name: 'Cửa hàng', resources: [
    res('chi-nhanh', 'Chi nhánh', 'vaer'),
    res('vai-tro', 'Vai trò', 'vaer', [['Phân vai trò cho nhân viên', 'Người có quyền này có thể tự cho mình thêm quyền.']]),
    res('mau-in', 'Mẫu in', 've'),
    res('nhat-ky', 'Nhật ký hoạt động', 'v', ['Xuất nhật ký hoạt động']),
  ] }] },
];

export const RESOURCES = SECTIONS.flatMap((s) => s.cards.flatMap((c) => c.resources));
export const PERMISSIONS = RESOURCES.flatMap((r) => r.permissions);

/** 'hang' takes everything of a resource, 'hang:ve' some verbs, 'hang.1' one permission. */
const pick = (list: string) => list.split(' ').flatMap((x) => {
  const [id, verbs] = x.split(':');
  if (id.includes('.')) return [id];
  return verbs ? [...verbs].map((v) => `${id}.${VERBS[v as keyof typeof VERBS]}`) : RESOURCES.find((r) => r.id === id)!.permissions.map((p) => p.id);
});
const all = PERMISSIONS.map((p) => p.id);
const notManager = new Set(pick('luong.1 chi-nhanh:aer vai-tro:aer nhat-ky.1 nhan-vien:r'));

export const ROLES: Role[] = [
  { id: 'chu', name: 'Chủ cửa hàng', about: 'Luôn có mọi quyền, không sửa được.', system: true, locked: true, grants: all },
  { id: 'quan-ly', name: 'Quản lý', about: 'Vận hành cửa hàng hằng ngày, không sửa vai trò và chi nhánh.', system: true, grants: all.filter((id) => !notManager.has(id)) },
  { id: 'ban-hang', name: 'Nhân viên bán hàng', about: 'Bán hàng, nhận đơn, chăm sóc khách.', system: true, grants: pick('hang:v nhom-hang:v gia-ban:v ton-kho:v hoa-don:va hoa-don.3 dat-hang:vae dat-hang.1 tra-hang:v giao-hang:va khach:vae khach.1 nhom-khach:v khuyen-mai:v') },
  { id: 'thu-ngan', name: 'Thu ngân', about: 'Thanh toán tại quầy, thu chi trong ca.', system: true, grants: pick('hang:v gia-ban:v ton-kho:v hoa-don:vae hoa-don.1 hoa-don.3 dat-hang:v dat-hang.2 tra-hang giao-hang:v khach:vae khach.1 khach.2 khuyen-mai:v thu-chi:va ca-quay:v ca-quay.1') },
  { id: 'kho', name: 'Nhân viên kho', about: 'Nhập, xuất, chuyển và kiểm kho.', system: true, grants: pick('hang:v nhom-hang:v ton-kho kiem-kho chuyen-kho xuat-huy:va nha-cung-cap:v phieu-nhap:vae phieu-nhap.1 tra-nhap:va dat-hang:v giao-hang:ve giao-hang.1 bc-kho:v') },
  { id: 'ke-toan', name: 'Kế toán', about: 'Sổ quỹ, công nợ, giá vốn và báo cáo.', system: true, grants: pick('hang:v hang.2 gia-ban:v gia-von:v ton-kho:v nha-cung-cap:v nha-cung-cap.1 nha-cung-cap.2 phieu-nhap:v phieu-nhap.2 hoa-don:v hoa-don.4 tra-hang:v giao-hang.2 khach:v khach.2 khach.3 thu-chi ca-quay:v bc-ban bc-lai bc-kho cham-cong:v luong:vae') },
];

export const PEOPLE: Person[] = [
  { id: 'p1', name: 'Trần Minh Khoa', login: 'khoa', role: 'chu', allow: [], deny: [] },
  { id: 'p2', name: 'Lê Thu Hà', login: 'thuha', role: 'quan-ly', allow: [], deny: [] },
  { id: 'p3', name: 'Phạm Quốc Bảo', login: 'bao', role: 'ban-hang', allow: ['hoa-don.1'], deny: [] },
  { id: 'p4', name: 'Đỗ Ngọc Lan', login: 'lan', role: 'ban-hang', allow: [], deny: [] },
  { id: 'p5', name: 'Vũ Hoài An', login: 'hoaian', role: 'thu-ngan', allow: [], deny: ['tra-hang.1'] },
  { id: 'p6', name: 'Bùi Văn Tâm', login: 'tam', role: 'kho', allow: [], deny: [] },
  { id: 'p7', name: 'Ngô Mỹ Duyên', login: 'duyen', role: 'ke-toan', allow: [], deny: [] },
];
