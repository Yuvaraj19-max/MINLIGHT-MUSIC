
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

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
