# Checklist Triển khai Production

## Cloudflare Pages + Cloudflare Tunnel

- Trong **Cloudflare Pages → Settings → Environment variables**, đặt `VITE_API_URL` thành URL API đầy đủ, ví dụ `https://minds-approximate-specified-drugs.trycloudflare.com/api`, rồi deploy lại frontend. Vite nhúng biến này lúc build.
- Trên backend, đặt `CORS_ALLOWED_ORIGINS=https://personal-expense-tracker-9ya.pages.dev`.
- Vì Pages và tunnel là hai site khác nhau, đặt `USE_HTTP_ONLY_COOKIE=true`, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=None`; để `COOKIE_DOMAIN` trống để cookie chỉ thuộc host API.
- URL `trycloudflare.com` của quick tunnel có thể đổi. Khi đổi URL, cập nhật `VITE_API_URL` ở Pages và build lại.
- Đăng ký yêu cầu gửi OTP thành công. Cấu hình `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` và `OTP_ENABLED=true` trong môi trường Backend. `MAIL_FROM` phải là địa chỉ gửi đã xác minh với dịch vụ SMTP; với SendGrid, `MAIL_USERNAME=apikey` là thông tin đăng nhập, không phải địa chỉ người gửi. Nếu gửi email lỗi, API trả lỗi thay vì để tài khoản PENDING không nhận được OTP.
- `backend/uploads` được bind mount vào `/app/uploads` trong Docker Compose để giữ file cục bộ qua lần recreate container. Không đổi/xóa thư mục hoặc volume này khi cập nhật Backend. Nếu chạy nhiều backend hoặc cần lưu trữ ngoài máy chủ, chuyển sang S3 tương thích và sao lưu ảnh hiện có trước khi migrate.
- Với Tunnel chạy trực tiếp trên Windows host, dùng `docker-compose.override.yml` đã giới hạn các port ở `127.0.0.1` và cấu hình Tunnel origin là `http://localhost:8085`. Cấu hình Tunnel hiện tại không có trong workspace nên cần kiểm tra origin trong dashboard/config của Cloudflare trước khi áp dụng; MySQL/Redis/monitoring không nên lắng nghe trên giao diện mạng bên ngoài.

## Cấu hình Cloudflare Pages

- **Root directory**: `frontend`
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- Đặt `VITE_API_URL` trong **Settings → Environment variables → Production** trước khi build; đây là biến build-time, thay đổi giá trị cần redeploy.
- Commit và push thay đổi lên nhánh mà Pages đang theo dõi. Build local chưa commit không được tự động triển khai. Sau deploy, kiểm tra URL trang, các file trong `/image/` và `manifest.webmanifest`; hard refresh hoặc cập nhật service worker nếu máy khách đang giữ ứng dụng đã cài.

## Cấu hình Backend production cho Cloudflare Tunnel

- Tạo `.env` từ `.env.example`, sau đó bắt buộc điền `JWT_SECRET` duy nhất (`openssl rand -base64 48`), `SENSITIVE_ENCRYPTION_KEY` (`openssl rand -base64 32`), mật khẩu database, SMTP, và xác nhận `SPRING_PROFILES_ACTIVE=prod`.
- Khởi chạy mô hình Pages + Tunnel bằng `docker compose --env-file .env up -d --build`. Lệnh này dùng base Compose cùng `docker-compose.override.yml` mặc định, không mở database/Redis ra ngoài; không thêm `docker-compose.prod.yml` vì file đó bật Nginx public cho mô hình tự host trực tiếp.
- Profile `prod` kiểm tra JWT secret khi khởi động. Nếu chưa cấu hình secret hoặc SMTP, không triển khai thay thế; đăng ký và xác thực OTP sẽ không hoạt động đúng.
- Không dùng giá trị placeholder trong `.env`; không đưa `.env`, JWT secret, mật khẩu DB/Redis hoặc SMTP credentials lên GitHub hay Cloudflare Pages.
- Nếu chạy mô hình tự host trực tiếp qua Nginx, dùng cấu hình riêng `docker-compose.prod.yml` và rà soát port/public exposure trước khi triển khai.

## 1. Bảo mật

- [ ] **CORS**: Set `CORS_ALLOWED_ORIGINS` chỉ domain chính thức (vd: `https://yourdomain.com`)
- [ ] **JWT_SECRET**: Tối thiểu 32 ký tự. Generate: `openssl rand -base64 48`
- [ ] **SENSITIVE_ENCRYPTION_KEY**: Base64 32 bytes để mã hóa 2FA secret. Generate: `openssl rand -base64 32`
- [ ] **REDIS_PASSWORD** & **GF_SECURITY_ADMIN_PASSWORD**: Đặt mật khẩu mạnh trong `.env`
- [ ] **Secrets**: Dùng Docker Secrets hoặc AWS Secrets Manager thay vì file `.env` cho production
- [ ] **Cookie cross-site**: Với frontend Cloudflare Pages gọi API qua domain khác, đặt `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=None` và để `COOKIE_DOMAIN` trống (host-only cookie). Dùng `strict` chỉ khi frontend và API cùng site.

## 2. File Storage

- [ ] **S3**: Set `FILE_STORAGE_PROVIDER=s3` và cấu hình AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET
- [ ] Hoặc dùng MinIO/DigitalOcean Spaces (tương thích S3 API)

## 3. Email

- [ ] **AWS SES / SendGrid**: Không dùng Gmail cá nhân (giới hạn, spam)
- [ ] Set `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` và `MAIL_FROM` cho dịch vụ đã chọn; xác minh địa chỉ người gửi với nhà cung cấp

## 4. Cảnh báo (Alertmanager)

- [ ] Set `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` hoặc SMTP cho email
- [ ] Chạy `./scripts/generate-alertmanager-config.sh` để tạo config
- [ ] Khởi động lại: `docker-compose restart alertmanager`

## 5. SSL/TLS

- [ ] Chạy `./nginx/setup-ssl.sh yourdomain.com admin@yourdomain.com`
- [ ] Xác nhận cron auto-renewal: `crontab -l | grep certbot`

## 6. JVM Tuning

- [ ] Điều chỉnh `JAVA_OPTS` trong `.env` theo RAM server:
  - Server 1GB RAM: `-Xms256m -Xmx512m`
  - Server 2GB RAM: `-Xms512m -Xmx1g`
  - Xmx nên = 50-70% tổng RAM

## 7. Database

- [ ] Flyway migration V2–V6 sẽ tự cập nhật indexes và bảng khi khởi động
- [ ] (Tùy chọn) MySQL Replication / Redis Cluster cho HA 99.99%

## 8. Khởi chạy Production

```bash
# 1. Tạo .env từ env.example và điền đầy đủ giá trị production
cp env.example .env

# 2. Cấp SSL certificate (chạy trên server Linux với domain đã trỏ DNS)
chmod +x nginx/setup-ssl.sh
./nginx/setup-ssl.sh yourdomain.com admin@yourdomain.com

# 3. Khởi chạy toàn bộ stack production (chỉ mở port 80/443 qua Nginx)
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

