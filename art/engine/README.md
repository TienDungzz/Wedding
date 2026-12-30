# Đầu tàu đỏ · Bản thử 02

Mở [trang đối chiếu](compare.html) trong trình duyệt hoặc xem [mẫu v03](../references/ticket-v03-desktop.png), [Three.js](web.png), [góc trước](angle.png) và [Blender Cycles](studio.png). Dùng ảnh Three.js để đánh giá hình dáng, chi tiết cơ khí, vật liệu và ánh sáng. Chờ người dùng đánh giá đạt 8/10 trước khi mở rộng cảnh.

Từ thư mục Wedding, chạy `npm run dev`, thêm `?engine` vào đường dẫn gốc. Kéo để xoay, cuộn để phóng to, chọn “Thử bánh xe” để xem bánh và thanh nối chạy tại chỗ. Mô hình độc lập, chưa thay tàu trong cảnh cũ. Thanh piston chéo vẫn tĩnh.

Tạo lại bằng Blender 4.3.2 rồi chụp ảnh bản build bằng Chromium trên máy thử.

```sh
blender -b -t 4 --python-exit-code 1 -P art/engine/build.py
npm run build
SOFTWARE=1 node tests/engine.mjs
```

GLB có 77.080 tam giác, 13 cụm, 2.912.192 byte. Trình kết xuất ghi nhận 154.520 tam giác khi gồm cả ray và lượt vẽ bóng. Hai đầu tàu cùng mức chi tiết sẽ chiếm phần lớn ngân sách hình học trước khi thêm cảnh. Cần giảm chi tiết ở xa và đo lại trên GPU thật.
