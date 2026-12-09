# DANH MỤC TÁC VỤ CẦN THÔNG TIN / TÀI KHOẢN BÊN NGOÀI (`Tasksrequiring.md`)

> **Lưu ý Quản trị V2.1.2 (Cập nhật `2026-11-04`)**: Mọi tác vụ kỹ thuật, mã nguồn Android Kotlin + Jetpack Compose + XML (`res/values/colors.xml`, `res/values/dimens.xml`, `res/layout/layout_ui2_*.xml`), bộ 768 SpriteFrame PNG chuẩn 100% (`SOURCE/Redesign/`, `CONVERT/design/`, `CONVERT/apps/android/src/main/assets/ui2_extracted/`), cập nhật Privacy Policy (`https://sites.google.com/view/stikmangameoff/`), thư mục 48 game (`CONVERT/games/`), cổng Web Game HTML5 (`CONVERT/apps/web/`), Backend TypeScript + Node.js OLTP/OLAP (`CONVERT/Backend/`) và cấu hình Google AdMob Test IDs đã được **hoàn thành 100% và chạy độc lập không cần kết nối bên ngoài**.  
> Bảng dưới đây liệt kê các khóa/tài khoản thương mại thực tế mà Chủ dự án (User/DevOps) có thể thay thế khi phát hành chính thức lên Google Play Store hoặc môi trường Cloud Production.

---

## 1. Cấu hình Chính sách Quyền riêng tư (Privacy Policy) trên Google Play Console

- **Trạng thái trong mã nguồn & APK**: Đã thay thế 100% đường dẫn lỗi cũ (`https://sites.google.com/view/izokostudio-privacy`) bằng đường dẫn hợp lệ mới:
  - **`https://sites.google.com/view/stikmangameoff/`**
- **Thao tác trên Google Play Console**:
  1. Vào **App content** (Nội dung ứng dụng) $\rightarrow$ **Privacy policy** (Chính sách quyền riêng tư).
  2. Nhập URL: `https://sites.google.com/view/stikmangameoff/`.
  3. Nhấn **Save** và vào **Publishing overview** (Tổng quan về việc xuất bản) để gửi bản cập nhật cho Google xét duyệt.

---

## 2. Cấu hình Phát hành Quảng cáo Thương mại (Khi chuyển từ Test sang Production)

Hiện tại ứng dụng đang tuân thủ nghiêm ngặt Yêu cầu #4 trong `Task.txt` là dùng **Google AdMob Official Test Keys** (`ca-app-pub-3940256099942544~3347511713`). Khi đưa lên cửa hàng chính thức:
1. **Google AdMob Production IDs**:
   - Thay thế `ADMOB_APP_ID` trong `CONVERT/apps/android/src/main/AndroidManifest.xml` và `NextAiAdConfig.kt`.
   - Cập nhật các placement IDs trong bảng `sdk_ad_placements` thông qua trang quản trị CMS (`http://localhost:4173/cms`).
2. **AppLovin MAX & Mediation SDK Keys (Tùy chọn)**:
   - Nếu sử dụng thác quảng cáo đa mạng trên Production, cung cấp `NEXTAI_MAX_SDK_KEY` trong biến môi trường `.env` của Backend.

---

## 3. Cấu hình Google Play Console & Thanh toán In-App Purchase (Production)

Hiện tại toàn bộ 20 SKU (`15` gói IAP + `2` gói VIP Subscription `ias.weekly_vip`, `ias.monthly_vip` + `3` gói thưởng) được xác thực qua **NextAI Sandbox Billing & Backend Receipt Verifier (`POST /api/v1/iap/verify`)**:
1. **Keystore Ký Phát Hành (`release.keystore`)**:
   - Khi xuất bản bản `.aab` lên Google Play Console, cung cấp `NEXTAI_RELEASE_STORE_FILE`, `NEXTAI_RELEASE_STORE_PASSWORD`, `NEXTAI_RELEASE_KEY_ALIAS`, `NEXTAI_RELEASE_KEY_PASSWORD`.
2. **Google Play Developer API Service Account JSON**:
   - Để Backend xác thực hóa đơn thật với Google Play Developer API, đặt tệp JSON khóa dịch vụ vào `Backend/certs/google-play-service-account.json` và bật `ENABLE_GOOGLE_PLAY_LIVE_VERIFY=true` trong `.env`.

---

## 4. Kết nối Thiết bị Thật SAMSUNG Galaxy A50 & SAMSUNG Galaxy A07 qua Wireless ADB

- **Thiết bị 1 — SAMSUNG Galaxy A50**:
  - **Địa chỉ IP & Cổng kết nối**: `192.168.1.2:35977` (Pairing Port `28721`, Mã ghép `741742`)
- **Thiết bị 2 — SAMSUNG Galaxy A07 (`SM-A075F`)**:
  - **Địa chỉ IP & Cổng kết nối**: `192.168.1.12:45921` (Pairing Port `38389`, Mã ghép `572931`)
- **Lệnh cài đặt nhanh bản APK chuẩn hóa mới nhất**:
  ```powershell
  adb connect 192.168.1.12:45921
  adb -s 192.168.1.12:45921 install -r CONVERT/NextAI_Antistress_v5.3.93_Reconstructed.apk
  ```
