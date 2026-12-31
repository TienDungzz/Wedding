# Wedding Express · Duyệt đầu tàu V3

![Mẫu vé và mô hình WebGL](compare.png)

Ảnh bên trái lấy từ [vé v03](../../references/ticket-v03-desktop.png). Bên phải là ảnh chụp mô hình Three.js ở góc gần với vé, dùng ánh sáng ấm trong studio. Hai ảnh được cắt để đầu tàu có kích thước hiển thị tương đương. Bản này chưa ghép nền, hơi nước và các toa khách.

[So sánh tấm chắn trước và sau chỉnh sửa](pilot.png). Tấm chắn gồm 9 nan dẹt, 8 khe xuyên và thanh viền dưới liền khối. [Khoảng hở với mặt ray](clearance.png) tăng từ 0,075 D lên 0,135 D, với D là đường kính bánh chủ động. Kiểm thử đo trên GLB tại tâm viền và ngay trên hai ray.

## Góc máy

| [Mặt bên](side.png) | [Góc ba phần tư](hero.png) |
|---|---|
| ![Mặt bên](side.png) | ![Góc ba phần tư](hero.png) |
| [Mặt trước](front.png) | [Mặt sau](rear.png) |
| ![Mặt trước](front.png) | ![Mặt sau](rear.png) |

[Điện thoại](mobile.png) · [Góc vé](ticket.png) · [Cận cảnh](drive.png) · [GLB V3](../../../public/engine-v3.glb) · [Bản thử 02](../README.md)

![Một vòng bánh chủ động, 36 góc quay trong Three.js](drive.gif)

GIF dùng 36 ảnh cách nhau 10°, phát 12 khung hình/giây. Tốc độ phát GIF độc lập với tốc độ kết xuất trực tiếp. Mở `/?engine=v3` sau khi chạy máy chủ, chọn **Bộ truyền** để kéo thanh góc quay, thử bước 90° hoặc cho chạy tiến và lùi. `/?engine` vẫn mở V2.

## Kiểm chứng 4.1

- D là đường kính bánh chủ động. Xuất từ Blender 4.3.2 theo [bản thiết kế V3](../../references/engine-v03/README.md), trục X hướng về đèn. Ba trục lớn ở 1,55 / 2,61 / 3,67 D và hai trục nhỏ ở 5 / 6,12 D. Trong Three.js, Y hướng lên. Chưa đổi tỉ lệ sang đường ray của bản thử toàn tuyến.
- Thân, mười bánh, hai thanh nối, hai cần piston và hai con trượt được tách riêng. Điểm neo Exhaust ở miệng ống, Hitch ở đuôi. Sơn phủ bóng, đồng, thép, kính hổ phách và đèn tách vật liệu. Biến thiên ánh sáng cửa sổ được thêm ở trình xem.
- Kiểm thử đọc GLB thật, kiểm tra kích thước bao trong ±3%, tiếp xúc ray ở vị trí gốc và chuyển động mỗi 5° theo hai chiều. Bánh nhỏ quay hai vòng trên một vòng bánh lớn. Hai bên lệch 90°, bán kính chốt 0,18 D, hành trình con trượt 0,36 D.
- GLB 2.319.976 byte, 66.816 tam giác. Góc ba phần tư có 202 lệnh vẽ và 133.680 tam giác tính cả bóng và các bề mặt phụ. Chromium 390 × 844 trên SwiftShader đạt 1,8–2,5 FPS khi quay bánh, đo 15 khung mỗi chiều. Chưa đo trên GPU thật. Trước khi ghép nhiều tàu cần giảm số lệnh vẽ và dùng mô hình ít chi tiết ở xa.
- Chưa có điểm duyệt. Theo [phiếu V3](../../references/engine-v03/README.md), mỗi mục tỉ lệ, chi tiết, vật liệu, ánh sáng và chuyển động có tối đa 2 điểm. Cần người dùng xác nhận tổng từ 8/10 để mở rộng cảnh.

## Tạo lại

Từ thư mục gốc, chạy các lệnh sau với Blender 4.3.2, Node 24 và Chromium.

```sh
blender -b -t 4 --python-exit-code 1 -P art/engine/v3/build.py
npm test
npm run build
node tests/engine-v3.mjs
```

Mở `/art/engine/v3/compare.html` trên máy chủ phát triển để xem lại bảng đối chiếu. Đặt `CHROME` nếu Chromium nằm ngoài `/usr/bin/chromium`. Để ghi thêm GIF, chọn thư mục tạm trống rồi chạy với FFmpeg.

```sh
frames=$(mktemp -d)
FRAMES="$frames" node tests/engine-v3.mjs
ffmpeg -framerate 12 -i "$frames/%d.png" -filter_complex 'split[a][b];[a]palettegen=stats_mode=diff[pal];[b][pal]paletteuse=dither=bayer:diff_mode=rectangle' art/engine/v3/drive.gif
```
