# Đoàn tàu V02 trong Three.js

Ngày 2026-12-31, người dùng đã duyệt [mô hình đầu tàu V3](../engine/v3/README.md) tại `79f4336`. [Đoàn tàu V02](../references/train-v02/README.md) đã được duyệt ở bước thiết kế 2D. Các ảnh dưới đây là bản dựng mới để đối chiếu.

![Tàu đỏ](side.jpg)
![Tàu ngà](ivory.jpg)

| [Toa khách](coach.jpg) | [Hai khớp nối khi vào cua](top.jpg) |
| --- | --- |
| ![Toa khách](coach.jpg) | ![Nhìn từ trên](top.jpg) |

## Lắp ráp và kiểm chứng 4.1

- Một đầu tàu kéo trực tiếp hai bản sao của [coach.glb](../../public/coach.glb). Cả hai đoàn dùng chung hình học. Chỉ đổi sơn của đoàn ngà. Đèn hổ phách, rèm kem, đồng, thép và lớp sơn là các vật liệu riêng.
- D là đường kính bánh chủ động, bằng 0,734375 đơn vị cảnh. Tâm toa nằm trên mặt ray, trục X hướng về đầu máy. Một toa dài 7,80 D, rộng 2,05 D, cao 2,60 D. Hai khe thẳng 0,40 D mỗi khe. Toàn đoàn dài 23,80 D.
- Giá chuyển tại ±1,95 D xoay theo tiếp tuyến. Mỗi cặp trục cách nhau 0,90 D và bánh có bán kính 0,31 D. Điểm neo tại ±3,90 D cao 0,65 D. Hai nửa móc cùng hướng về trung điểm. Bốn cửa có bản lề riêng tại X bằng ±3,65 D và giữ đóng trong hành trình.
- Kiểm thử đọc GLB và đo 721 vị trí tiến rồi lùi trên tuyến đỏ. Khe nhỏ nhất giữa hai hộp bao dọc trục thân là 0,295 D. Độ lệch lớn nhất của tâm trục toa khách là 0,00182 đơn vị cảnh sau khi làm tròn lên. Hai tuyến song song có cùng độ cong. Xem [kiểm thử toa](../../tests/fleet.test.ts) và [kiểm thử đầu máy](../../tests/drive.test.ts).
- Toa khách nặng 908.952 byte, 21.720 tam giác, 55 lệnh vẽ. Mặt bên toàn đoàn có 110.696 tam giác, 205 lệnh vẽ, đo bằng Chromium ở 1440 × 480. Xem [kết quả khi chạy trên tuyến](../phase4/README.md).

## Xem lại

Mở `/art/train/` bằng máy chủ phát triển Vite để chuyển góc nhìn. Chạy các lệnh sau từ thư mục gốc với Blender 4.3.2 và Chromium.

```sh
blender -b -P art/train/coach.py
npm test
node tests/train.mjs
```
