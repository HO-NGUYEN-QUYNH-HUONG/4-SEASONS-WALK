# Four Seasons Park Walk

Một góc công viên nhỏ ven sông để đi dạo, hóng gió và ngắm cảnh qua 4 mùa Xuân – Hạ – Thu – Đông. Không áp lực điểm số hay thắng thua, chỉ đơn giản là bước chậm lại, nghỉ chân và tận hưởng từng khoảnh khắc trôi qua trong ngày.

## Có gì trong công viên?

- **4 mùa & Thời gian trong ngày:** Cảnh vật, thời tiết và trang phục thay đổi theo Xuân (váy hoa, cà phê), Hạ (quần ngắn, dắt chó đi dạo), Thu (áo măng tô) và Đông (khăn quàng đỏ, tuyết rơi). Bầu trời chuyển dần từ Sáng, Hoàng hôn sang Đêm khuya kèm widget dự báo thời tiết nhỏ ở góc màn hình.
- **Trải nghiệm riêng từng mùa:**
  - **Mùa Xuân:** Ghé quầy hoa nhận một nhánh hoa kèm tấm thiệp nhỏ, vuốt ve chú mèo mướp đi dạo trên cỏ, hoặc ngồi trước giá vẽ ven hồ phác họa bức tranh hoa đào rơi.
  - **Mùa Hạ:** Chọn vị kem bên xe Gelato ven hồ, ra bến cầu gỗ ngồi câu cá cùng mọi người và chú chó nhỏ (có sổ tay lưu các loài cá đã câu), hoặc vào chòi gỗ uống trà, nghe chuông gió ngắm mưa rào bất chợt.
  - **Mùa Thu:** Mua bánh ngọt xách túi giấy đi dạo, ra bãi cỏ thả diều đón gió thu, hoặc ghé bốt điện thoại cổ điển để xoay đĩa số nghe lời nhắn và lật đọc vài trang sách cũ.
  - **Mùa Đông:** Ghé xe đẩy mua cacao nóng & bánh quế, tự tay đắp thêm người tuyết bên vệ đường, ngồi bên bếp lửa trại nướng kẹo marshmallow, hoặc ngắm mọi người trượt băng trên mặt hồ đóng băng.
- **Chế độ treo máy (Zen Mode):** Bật **Auto Walk** và thả tay sau 3 giây, các thanh công cụ sẽ tự động ẩn đi để giữ trọn khung hình toàn cảnh.
- **Âm thanh tách biệt:** Tự do bật/tắt riêng tiếng môi trường (bước chân, gió, mưa, chuông gió, tiếng lật sách, quay số, lửa trại) và hộp nhạc nền Lo-fi tạo bằng Web Audio API.
- **Nhật ký 4 mùa:** Lưu lại những khoảnh khắc nhỏ bạn đã ghé qua trong suốt chuyến đi.

## Phím tắt & Điều khiển

- `←` / `→` hoặc `A` / `D`: Đi bộ / Lái diều / Lật trang sách / Chọn món
- `Space`: Bật hoặc tắt chế độ tự động đi dạo (Auto Walk)
- `E`: Tương tác (ngồi ghế đá, trải thảm picnic, ghé quầy hàng, vào chòi, vào bốt điện thoại...)
- `F` / `V`: Tô màu, uống trà, nướng kẹo & đổi góc nhìn trong các cảnh tĩnh
- `B`: Mở sổ tay bộ sưu tập cá (khi đang câu cá)
- `J`: Mở nhật ký kỷ niệm 4 mùa
- *(Hỗ trợ đầy đủ nút bấm cảm ứng trên điện thoại và máy tính bảng)*

## Công nghệ sử dụng

- React + TypeScript + Vite
- CSS Modules (`.module.css`)
- Đồ họa SVG & Web Audio API (không dùng file âm thanh ngoài)

## Chạy thử trên máy

```bash
npm install
npm run dev