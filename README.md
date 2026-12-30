# Wedding — The Journey to Us

Wedding là dự án thiệp cưới 3D tương tác dành cho điện thoại. Tàu đỏ và tàu trắng ngà chạy song song và cùng dừng tại ga lễ cưới.

**Trạng thái hiện tại** — Đã duyệt toàn bộ [17 trang mockup V04](art/references/story-v04/review.pdf) ngày 2026-12-30. Đã có [bản thử Hybrid 3D](art/poc/README.md). Thiệp hoàn chỉnh chưa được triển khai.

## Trải nghiệm dự kiến

- **Khởi hành.** Khách chạm vào tấm vé mời để bấm một lỗ hình trái tim và bắt đầu hành trình.
- **Đi qua những kỷ niệm.** Sau khi hai người xuống tàu, khách vuốt qua buổi dã ngoại, cây cầu dưới mưa và lời cầu hôn bên hồ.
- **Đến ga lễ cưới.** Bảng giờ tàu hiển thị lịch cưới. Bản đồ nhà ga mở chỉ đường đến địa điểm tổ chức.
- **Bên nhau.** Cảnh cuối khép lại ở đôi uyên ương nắm tay dưới cổng hoa.

Khách cần xem nhanh giờ và địa điểm có thể chọn **Đến ngay lễ đường** từ màn hình đầu. Thiệp HTML sẽ giữ thông tin này dễ truy cập ngay cả khi thiết bị không hỗ trợ WebGL.

## Bắt đầu phát triển

Bản bàn giao Phase 1 gồm thiết kế và tài liệu. Các lệnh dưới đây dùng cho bản thử nghiệm có mã nguồn và package.json, được quản lý riêng.

Xem [đầu tàu Blender trong Three.js](art/engine/README.md) tại `/?engine` sau khi chạy máy chủ.

Bản thử dùng Node.js 24.22.3, npm 11, TypeScript, Vite và Three.js. Chạy từ thư mục Wedding.

```sh
npm ci
npm run dev
```

Cuộn hoặc vuốt để di chuyển tàu. Dùng “Chạy thử” để tự chạy, “Hai đoàn tàu” để đổi camera và “Xoay góc nhìn” để kiểm tra mô hình. Thêm `?qa=1` để xem số lệnh vẽ và tam giác.

```sh
npm test
npm run build
npm run profile
```

Playwright dùng Chromium tại `/usr/bin/chromium` hoặc đường dẫn trong biến `CHROME`. Lệnh profile chạy bản build và ghi lại ảnh trong `art/poc/`. Trên máy thử không có GPU, dùng `SOFTWARE=1 npm run profile` cho mã cục bộ tin cậy.

## Tài liệu dự án

- [Kế hoạch triển khai](implementation-plan.md) — Các chặng của câu chuyện, công việc và tiêu chí hoàn thành từng giai đoạn.
- [Quy tắc làm việc](AGENTS.md) — Quản lý nhánh, duyệt hình ảnh tham khảo và kiểm tra trải nghiệm.
- [Nhật ký thay đổi](CHANGELOG.md) — Những thay đổi đã thực hiện theo ngày.
