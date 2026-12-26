# Flint Phân quyền

Tám kiểu giao diện cho bảng ma trận phân quyền, dùng chung một bộ dữ liệu: đổi quyền ở kiểu này thì các kiểu khác đổi theo. Chỉ có giao diện, viết bằng **TypeScript** (React), chưa nối máy chủ.

Demo: https://flint-phan-quyen.pages.dev

![Kiểu Chìa khóa](docs/chia-khoa.webp)

| Kiểu | Địa chỉ | Hợp khi |
| --- | --- | --- |
| Bảng tích | `#bang-tich` | Cần chỉnh kỹ từng thao tác, tích nhanh nhiều ô |
| Cột sóng | `#cot-song` | Chỉ cần mức Không, Xem, Sửa, Toàn quyền |
| Ô gọn | `#o-gon` | Muốn thấy hết, hoặc hỏi "ai được xóa?" |
| Từng vai trò | `#vai-tro` | Chỉnh trọn một vai trò, dùng trên điện thoại |
| Chìa khóa | `#chia-khoa` | Trình bày cho chủ doanh nghiệp, nhìn là hiểu |
| Kéo thả | `#keo-tha` | Ít vai trò, muốn xem theo từng mức |
| So sánh | `#so-sanh` | Hai vai trò gần giống nhau |
| Câu chữ | `#cau-chu` | Người không quen bảng biểu |

## Chạy

Cần Node 22.

```bash
npm install
npm run dev     # chỉ mở trên máy mình
npm run build   # trang tĩnh, ra dist/
```

## Đưa vào dự án

- `src/data.ts`: thao tác, mục, vai trò, quyền ban đầu. Khách mới chỉ cần sửa file này. Mỗi thao tác là một bit, nên quyền của một vai trò ở một mục là một con số.
- `src/matrix.ts`: đọc và đổi quyền, danh sách thay đổi chưa lưu. Bản này lưu trong trình duyệt; muốn lưu lên máy chủ thì thay `load` và `save`.
- `src/kinds/`: mỗi kiểu một file, đều nhận `m` từ `useMatrix()`. Lấy kiểu cần dùng, bỏ các kiểu còn lại.
- Màu chính là biến CSS `--accent`.

Giao diện chỉ hiển thị quyền. Máy chủ vẫn phải tự kiểm tra quyền ở mỗi yêu cầu.

## Quy tắc

- Cho bất kỳ thao tác nào là tự có Xem. Bỏ Xem là bỏ hết.
- Dấu `+` sau tên mức: có thêm thao tác chọn riêng ngoài mức đó.
- Vai trò có `locked` luôn đủ quyền và không sửa được.

Giấy phép: xem [LICENSE](LICENSE).
