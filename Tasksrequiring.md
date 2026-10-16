# DANH MỤC TÁC VỤ CẦN THÔNG TIN / TÀI KHOẢN BÊN NGOÀI (`Tasksrequiring.md`)

> **Lưu ý Quản trị V2.1.2**: Mọi tác vụ kỹ thuật, mã nguồn Android Kotlin + Jetpack Compose, thư mục 48 game (`CONVERT/games/`), cổng Web Game HTML5 (`CONVERT/apps/web/`), Backend TypeScript + Node.js OLTP/OLAP (`CONVERT/Backend/`) và cấu hình Google AdMob Test IDs đã được **hoàn thành 100% và chạy độc lập không cần kết nối bên ngoài**.  
> Bảng dưới đây liệt kê các khóa/tài khoản thương mại thực tế mà Chủ dự án (User/DevOps) có thể thay thế khi phát hành chính thức lên Google Play Store hoặc môi trường Cloud Production.

---

## 1. Cấu hình Phát hành Quảng cáo Thương mại (Khi chuyển từ Test sang Production)

Hiện tại ứng dụng đang tuân thủ nghiêm ngặt Yêu cầu #4 trong `Task.txt` là dùng **Google AdMob Official Test Keys** (`ca-app-pub-3940256099942544~3347511713`). Khi đưa lên cửa hàng chính thức:
1. **Google AdMob Production IDs**:
   - Thay thế `ADMOB_APP_ID` trong `CONVERT/apps/android/src/main/AndroidManifest.xml` và `NextAiAdConfig.kt`.
   - Cập nhật các placement IDs trong bảng `sdk_ad_placements` thông qua trang quản trị CMS (`http://localhost:4173/cms`).
2. **AppLovin MAX & Mediation SDK Keys (Tùy chọn)**:
   - Nếu sử dụng thác quảng cáo đa mạng trên Production, cung cấp `NEXTAI_MAX_SDK_KEY` trong biến môi trường `.env` của Backend.

---

## 2. Cấu hình Google Play Console & Thanh toán In-App Purchase (Production)

Hiện tại toàn bộ 20 SKU (`15` gói IAP + `2` gói VIP Subscription `ias.weekly_vip`, `ias.monthly_vip` + `3` gói thưởng) được xác thực qua **NextAI Sandbox Billing & Backend Receipt Verifier (`POST /api/v1/iap/verify`)**:
1. **Keystore Ký Phát Hành (`release.keystore`)**:
   - Khi xuất bản bản `.aab` lên Google Play Console, cung cấp `NEXTAI_RELEASE_STORE_FILE`, `NEXTAI_RELEASE_STORE_PASSWORD`, `NEXTAI_RELEASE_KEY_ALIAS`, `NEXTAI_RELEASE_KEY_PASSWORD`.
2. **Google Play Developer API Service Account JSON**:
   - Để Backend xác thực hóa đơn thật với Google Play Developer API, đặt tệp JSON khóa dịch vụ vào `Backend/certs/google-play-service-account.json` và bật `ENABLE_GOOGLE_PLAY_LIVE_VERIFY=true` trong `.env`.

---

## 3. Kết nối Thiết bị Thật SAMSUNG Galaxy A50 qua Wireless ADB

- Thông tin thiết bị trong `VAN-HANH/Task.txt`:
  - **Địa chỉ IP & Cổng kết nối**: `192.168.1.2:35977`
  - **Cổng ghép nối (Pairing Port)**: `28721`
  - **Mã ghép nối (Pairing Code)**: `741742`
  - **Tên thiết bị**: `SAMSUNG A50`
- **Hướng dẫn khi mạng LAN đổi cổng động của Wireless Debugging**:
  - Chạy script tự động kết nối và cài đặt tại `CONVERT/scripts/deploy_samsung_a50.ps1` hoặc chạy lệnh:
    ```powershell
    adb pair 192.168.1.2:28721 741742
    adb connect 192.168.1.2:35977
    adb -s 192.168.1.2:35977 install -r CONVERT/apps/android/build/outputs/apk/debug/android-debug.apk
    ```
