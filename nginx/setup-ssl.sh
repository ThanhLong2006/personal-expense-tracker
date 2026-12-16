#!/bin/bash

# ============================================
# Script thiết lập SSL với Let's Encrypt
# Chạy script này trên server production
# ============================================

set -e

DOMAIN="${1:-yourdomain.com}"
EMAIL="${2:-admin@yourdomain.com}"
COMPOSE_FILES="-f docker-compose.yml -f docker-compose.prod.yml"

if [ "$DOMAIN" == "yourdomain.com" ]; then
    echo "ERROR: Vui lòng cung cấp domain name"
    echo "Usage: ./nginx/setup-ssl.sh yourdomain.com admin@yourdomain.com"
    exit 1
fi

if docker compose version &> /dev/null; then
    COMPOSE_CMD="docker compose"
elif command -v docker-compose &> /dev/null; then
    COMPOSE_CMD="docker-compose"
else
    echo "ERROR: Docker Compose chưa được cài đặt"
    exit 1
fi

echo "============================================"
echo "Thiết lập SSL cho domain: $DOMAIN"
echo "Email: $EMAIL"
echo "============================================"

# Tạo thư mục cho certbot
mkdir -p certbot/conf certbot/www

# Tạm thời chạy nginx HTTP-only để certbot verify ACME challenge
echo "Đang khởi động nginx HTTP-only để xác thực domain..."
cp nginx/nginx.conf nginx/nginx.conf.bak
cp nginx/nginx-http-only.conf nginx/nginx.conf
$COMPOSE_CMD $COMPOSE_FILES up -d nginx frontend backend

sleep 5

# Chạy certbot để lấy certificate
echo "Đang lấy SSL certificate từ Let's Encrypt..."
docker run --rm \
    -v "$(pwd)/certbot/conf:/etc/letsencrypt" \
    -v "$(pwd)/certbot/www:/var/www/certbot" \
    certbot/certbot certonly \
    --webroot \
    --webroot-path=/var/www/certbot \
    --email "$EMAIL" \
    --agree-tos \
    --no-eff-email \
    -d "$DOMAIN"

# Khôi phục nginx.conf bản SSL và thay domain thực tế
mv nginx/nginx.conf.bak nginx/nginx.conf
sed -i "s/YOUR_DOMAIN/$DOMAIN/g" nginx/nginx.conf

# Khởi động lại nginx với SSL
echo "Đang khởi động lại nginx với SSL..."
$COMPOSE_CMD $COMPOSE_FILES restart nginx

# Thiết lập auto-renewal
echo "Đang thiết lập auto-renewal..."
cat > certbot/renew.sh << EOF
#!/bin/bash
docker run --rm \\
    -v "\$(pwd)/certbot/conf:/etc/letsencrypt" \\
    -v "\$(pwd)/certbot/www:/var/www/certbot" \\
    certbot/certbot renew

$COMPOSE_CMD $COMPOSE_FILES exec -T nginx nginx -s reload || $COMPOSE_CMD $COMPOSE_FILES restart nginx
EOF

chmod +x certbot/renew.sh

# Thêm cronjob để renew tự động (chạy mỗi ngày lúc 3h sáng)
(crontab -l 2>/dev/null | grep -v "certbot/renew.sh"; echo "0 3 * * * cd $(pwd) && ./certbot/renew.sh >> certbot/renew.log 2>&1") | crontab -

echo "============================================"
echo "Hoàn tất!"
echo "SSL đã được cấu hình cho domain: $DOMAIN"
echo "Certificate sẽ tự động renew mỗi ngày lúc 3h sáng"
echo "============================================"
