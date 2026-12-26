# Flint Phân quyền

Màn hình quản lý người dùng và phân quyền cho phần mềm bán hàng: tạo vai trò, tích những việc vai trò đó được làm, rồi gán cho từng tài khoản ở từng chi nhánh. Chỉ có giao diện, viết bằng **TypeScript** (React), chưa nối máy chủ.

Demo: https://flint-phan-quyen.pages.dev

![Cửa sổ Sửa vai trò](docs/vai-tro.webp)

- **Tài khoản người dùng:** bấm một dòng để mở thông tin, phân quyền, giờ truy cập và thiết bị đăng nhập ngay tại chỗ. Có lọc, chọn cột, tạo, sao chép, ngừng hoạt động.
- **Quản lý vai trò:** các mục quyền thu gọn, mở ra có cột Xem, Tạo, Chỉnh sửa, Xóa và Khác; ô tìm (Ctrl+F) và mục lục bên phải.
- **Phân quyền một người:** mỗi chi nhánh một vai trò, chỉnh thêm từng quyền, giới hạn nhóm hàng.

## Chạy

Cần Node 22.

```bash
npm install
npm run dev     # chỉ mở trên máy mình
npm run build   # trang tĩnh, ra dist/
```

## Đưa vào dự án

- `src/data.ts`: danh sách quyền, chi nhánh, nhóm hàng, vai trò và tài khoản mẫu. Khách mới chủ yếu sửa file này.
- `src/store.ts`: đọc và lưu. Bản này lưu trong trình duyệt; thay `load` và `save` bằng lời gọi tới máy chủ của dự án.
- `src/Editor.tsx`: phần các ô tích, dùng chung cho vai trò và tài khoản.
- Màu chính là biến CSS `--accent`.

Giao diện chỉ hiển thị quyền. Máy chủ vẫn phải tự kiểm tra quyền ở mỗi yêu cầu.

## Quy tắc

- Các quyền độc lập với nhau: tích Tạo không tự tích Xem.
- Chưa bấm Lưu thì chưa có gì thay đổi; đóng khi chưa lưu sẽ được hỏi lại.
- Mỗi tài khoản giữ một vai trò ở mỗi chi nhánh, kèm bản quyền riêng của mình. Sửa vai trò sẽ hỏi có áp dụng cho các tài khoản đang dùng hay không.
- Vai trò hoặc chi nhánh đang có người dùng thì không xóa được.
- Mật khẩu chỉ được kiểm tra độ dài, không lưu ở đâu.

Giấy phép: xem [LICENSE](LICENSE).
