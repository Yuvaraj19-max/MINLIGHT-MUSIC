
# Stage 1: Build Spring Boot application
FROM eclipse-temurin:17-jdk AS build

WORKDIR /app

COPY . .

RUN chmod +x gradlew && ./gradlew bootJar --no-daemon

# Stage 2: Run Spring Boot application
FROM eclipse-temurin:17-jre

WORKDIR /app

RUN groupadd --system spring && useradd --system --gid spring spring

COPY --from=build --chown=spring:spring /app/build/libs/minlight-music-*-SNAPSHOT.jar app.jar

RUN mkdir -p /app/uploads && chown -R spring:spring /app/uploads

USER spring

# Create application user
RUN groupadd --system spring && useradd --system --gid spring spring

# Copy application jar
COPY --from=build --chown=spring:spring /app/build/libs/minlight-music-*-SNAPSHOT.jar app.jar

# Create upload directories
RUN mkdir -p /app/uploads/audio /app/uploads/covers \
    && chown -R spring:spring /app/uploads

EXPOSE 8080

# Fix mounted volume permissions at startup,
# then run the application as the non-root spring user.
ENTRYPOINT ["sh", "-c", "chown -R spring:spring /app/uploads && exec su -s /bin/sh spring -c 'exec /opt/java/openjdk/bin/java -jar /app/app.jar'"]
