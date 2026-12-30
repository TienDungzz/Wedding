# Thử nghiệm Hybrid 3D

Bản thử kiểm tra khả năng dựng tàu bằng mã và đồng bộ chuyển động trên hai đường ray cong. Đây là cảnh thử kỹ thuật, chưa thay thế [mockup](../references/README.md).

| Góc máy | Desktop | Điện thoại mô phỏng |
| --- | --- | --- |
| Cận cảnh | [Tàu đỏ](desktop-close.png) | [Tàu đỏ](mobile-close.png) |
| Bám theo | [Hai tàu](desktop-pair.png) | [Hai tàu](mobile-pair.png) |

## Đã kiểm tra

- Nền trời CSS, giao diện HTML và hình học Three.js. Cảnh không tải ảnh mockup. Các hình khối cùng loại dùng chung một lệnh vẽ qua InstancedMesh.
- Bánh xe quay theo quãng đường, thanh truyền chuyển động theo chốt bánh. Mỗi toa lấy vị trí và hướng riêng trên đường cong. Vitest kiểm tra khoảng cách tâm toa, khoảng cách hai tuyến và thay đổi góc tiếp tuyến. Chưa mô phỏng lực kéo, khớp nối hoặc tiếp xúc từng bánh với ray.
- Playwright mở bản build trên Chromium, chụp cận cảnh và toàn cảnh, kiểm tra tàu tiến khi tự chạy, cuộn về đầu, xoay camera và vuốt mô phỏng ở khung dọc.

## Cách đọc kết quả

Chạy theo [README](../../README.md). Đo nhịp requestAnimationFrame trong ít nhất 4 giây khi tự chạy ở góc hai tàu, DPR 1. Số byte lấy từ Performance API trên máy cục bộ. SwiftShader dùng CPU nên kết quả không dự báo FPS trên GPU điện thoại.

## Giới hạn

Tàu đã có hình khối chính, viền đồng, đèn, cửa sổ và bộ bánh. Khói còn lộ từng khối, cầu thiếu vật liệu đá, mặt nước tĩnh và cây đơn giản. Góc sau đang đặt tàu đỏ bên phải, ngược với bố cục tham khảo. Chưa có nhà ga, nhân vật, bóng đổ hoặc ánh sáng hoàn thiện. Chưa kiểm chứng chi phí các phần này hay luồng mở thiệp.

Trước khi dựng toàn tuyến, thử một đoạn cầu có vật liệu hoàn thiện, bóng đổ và cây gần camera. Đo lại trên Android tầm trung, iPhone và máy tính có GPU, cả khi xoay và chạy hết đoạn đường. Kiểm tra khung hình chậm và bộ nhớ khi xem lại.

## Kết quả trên Chromium với SwiftShader

| Khung hình | FPS trung bình | Khung đo | Byte truyền | Lệnh vẽ | Tam giác |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1280 × 720 | 2,67 | 11 | 140504 | 7 | 107952 |
| 390 × 844 | 7,36 | 30 | 140204 | 7 | 107952 |

Đạt ngân sách thử nghiệm dưới 100 lệnh vẽ, 200.000 tam giác và 5 MB. Không đạt 60/30 FPS trên máy này. Vite cảnh báo gói JS 558 kB trước gzip, sau gzip còn khoảng 140 kB.
