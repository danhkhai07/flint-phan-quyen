# Flint Phân quyền

Màn hình phân quyền cho phần mềm quản lý: chọn một vai trò, tích những việc vai trò đó được làm, bấm Lưu. Chỉ có giao diện, viết bằng **TypeScript** (React), chưa nối máy chủ.

Demo: https://flint-phan-quyen.pages.dev

![Trang Vai trò](docs/vai-tro.webp)

- **Vai trò:** danh sách vai trò bên trái, các nhóm quyền ở giữa, ô tìm và mục lục bên phải. Ô ở đầu mỗi mục tích hoặc bỏ cả mục. Tạo, sao chép, sửa tên, xóa vai trò.
- **Tài khoản:** đổi vai trò của một người, cho riêng hoặc chặn riêng từng quyền mà không đụng tới người khác.
- **So sánh vai trò:** bảng quyền theo từng vai trò, chỉ để xem.

## Chạy

Cần Node 22.

```bash
npm install
npm run dev     # chỉ mở trên máy mình
npm run build   # trang tĩnh, ra dist/
```

## Đưa vào dự án

- `src/data.ts`: danh sách quyền, vai trò và tài khoản mẫu. Khách mới chủ yếu sửa file này.
- `src/store.ts`: đọc và lưu. Bản này lưu trong trình duyệt; thay `load` và `save` bằng lời gọi tới máy chủ của dự án.
- `src/Editor.tsx`: phần các ô tích, dùng chung cho vai trò và tài khoản.
- Màu chính là biến CSS `--accent`.

Giao diện chỉ hiển thị quyền. Máy chủ vẫn phải tự kiểm tra quyền ở mỗi yêu cầu.

## Quy tắc

- Các quyền độc lập với nhau: tích Tạo không tự tích Xem.
- Chưa bấm Lưu thì chưa có gì thay đổi; rời đi khi chưa lưu sẽ được hỏi lại.
- Vai trò có `locked` luôn đủ quyền. Phải còn ít nhất một người giữ vai trò đó.
- Quyền riêng của một người chỉ lưu phần khác với vai trò.

Giấy phép: xem [LICENSE](LICENSE).
