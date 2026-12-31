# Đối chiếu Phase 4 · 2026-12-31

Ảnh chụp từ bản build bằng Chromium 156 trên Linux, SwiftShader, dữ liệu mẫu, chế độ giảm chuyển động. Chọn từng ảnh để xem kích thước gốc. Các mẫu trong cột đầu là thiết kế đã duyệt. Ảnh Three.js trong hai cột kế tiếp chưa được người dùng đánh giá.

| Mẫu | 1280 × 720 | 390 × 844 | Nhận xét |
| --- | --- | --- | --- |
| [01 · Vé](../references/ticket-v03-desktop.png) | ![Vé ngang](1280-0.jpg) | ![Vé dọc](390-0.jpg) | Góc ba phần tư, tàu đỏ đi về bên phải. Phần giấy vé và thao tác bấm lỗ còn thuộc Phase 0. |
| [02 · Song song](../references/strangers-v01-mobile.png) | ![Hai tàu ngang](1280-1.jpg) | ![Hai tàu dọc](390-1.jpg) | Đỏ bên trái, ngà bên phải. Mỗi đoàn có hai toa khách. |
| [02 · Dừng ở ga](../references/strangers-v01-desktop.png) | ![Ga ngang](1280-2.jpg) | ![Ga dọc](390-2.jpg) | Hai đầu máy dừng trước sân ga, chưa có người. |
| [03 · Gặp gỡ](../references/story-v04/03.png) | ![Gặp ngang](1280-3.jpg) | ![Gặp dọc](390-3.jpg) | Áo xanh, vali, váy ngà và hoa trắng. Cận cảnh ngang chỉ lấy một phần đồng hồ. |
| [04 · Mùa hè](../references/story-v04/04.png) | ![Hè ngang](1280-4.jpg) | ![Hè dọc](390-4.jpg) | Ngồi trên khăn kẻ cạnh hồ. Máy ảnh hướng về cô gái. Cối xay ở ngoài khung dọc. |
| [05 · Mưa thu](../references/story-v04/05.png) | ![Mưa ngang](1280-5.jpg) | ![Mưa dọc](390-5.jpg) | Hai người chung ô trên cầu, có mưa và tán lá cam. Hiện dùng tư thế đứng. |
| [06 · Cầu hôn](../references/story-v04/06.png) | ![Cầu hôn ngang](1280-6.jpg) | ![Cầu hôn dọc](390-6.jpg) | Quỳ một gối, hộp nhẫn mở, hai người nhìn nhau dưới trăng. |
| [07 · Lễ cưới](../references/story-v04/07.png) | ![Cổng hoa ngang](1280-7.jpg) | ![Cổng hoa dọc](390-7.jpg) | Lễ phục, mái xanh và cổng hoa. Thông tin mẫu bên phải trên desktop, bên dưới trên điện thoại. Chưa dựng khách ở hai hàng ghế. |
| [08 · Bên nhau](../references/story-v04/08.png) | ![Đôi nhẫn ngang](1280-8.jpg) | ![Đôi nhẫn dọc](390-8.jpg) | Hai vòng vàng lồng nhau ở vị trí hai bàn tay. Khung dọc lấy gần hơn để thấy cả hai vòng. |

## Quy chuẩn mô hình 4.1

- [Tàu V02](../train/README.md) và [đầu máy V3](../engine/v3/README.md) dùng GLB. Những cảnh tiếp theo dùng hình học Three.js, có tỷ lệ riêng cho cảnh cận. Không đưa ảnh mockup vào nền cảnh. Hai ảnh mẫu của album chỉ xuất hiện trong giao diện.
- Nhân vật V04 cao khoảng 2,15 đơn vị khi đứng. Góc chính diện cho cầu mưa và lễ cưới, góc nghiêng khi cầu hôn. Tóc nâu, áo xanh sage, váy ngà và nơ. Đổi sang áo đen, hoa cài tóc và váy trắng ở lễ cưới. Dùng vật liệu nhám cho vải, kim loại cho khuy và nhẫn. Kiểm tra tư thế tay, chân và hướng nhìn. Các tư thế được dựng riêng. Khoảng cách thay đổi theo tiến trình lúc gặp gỡ.
- Nhà ga V04 rộng 12 đơn vị, tâm đồng hồ cao 3,72. Giữ mái xanh, khung cửa vòm và viền đồng khi nhìn từ sau tàu và chính diện. Cổng hoa có bán kính 1,59. Kiểm tra trục cổng trùng với đồng hồ và khoảng trống giữa hai người.
- Đôi nhẫn bán kính 0,083 đơn vị, vật liệu kim loại phản chiếu môi trường, nghiêng khác chiều. Camera tiến gần theo thao tác cuộn. Kiểm tra hai vành và viên đá khi đi hết hành trình rồi quay lại.

## Cách kiểm tra 4.2 và 4.3

Mỗi chương sau ga có cảnh riêng, dựng sẵn chương kế tiếp và dùng lại khi quay ngược. Gộp các bộ phận tĩnh cùng hình học bằng InstancedMesh, gồm tà vẹt, cây, hoa và các phần của nhân vật. Mưa và đom đóm chuyển động theo thời gian. Chế độ giảm chuyển động giữ chúng đứng yên khi chụp.

```sh
npm test
npm run build
npm run test:journey
MEASURE=1 node tests/scenes.mjs
```

Tại 18% tiến trình trên khung dọc, cảnh hai tàu dùng 429 lệnh vẽ và 389.864 tam giác. Thử 10 khung liên tiếp, đọc điểm ảnh để đợi GPU hoàn thành, đạt khoảng 0,5 FPS khi Chromium đang chạy đồng thời kiểm thử hành trình.

Kết quả đo bằng trình kết xuất phần mềm không đại diện cho điện thoại thật. Cần đo lại trên thiết bị thật ở Phase 6. Cây, khuôn mặt và chất liệu vải vẫn cách điệu hơn mẫu.
