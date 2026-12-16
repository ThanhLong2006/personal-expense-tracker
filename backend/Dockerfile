# Build stage
# backend/Dockerfile
FROM maven:3.9-eclipse-temurin-21 AS builder
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN mkdir -p /app/logs /app/uploads /var/log/quanlycanhan
COPY --from=builder /app/target/*.jar app.jar
EXPOSE 8085

# JVM Tuning: Điều chỉnh theo RAM server (Xmx = 50-70% RAM)
# Override bằng JAVA_OPTS trong docker-compose: -Xms256m -Xmx512m
ENV JAVA_OPTS="-Xms256m -Xmx512m -XX:+UseG1GC -XX:MaxGCPauseMillis=200 -XX:+UseStringDeduplication"
# Mặc định profile docker, có thể override bằng SPRING_PROFILES_ACTIVE=prod khi deploy production
ENV SPRING_PROFILES_ACTIVE=docker

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
