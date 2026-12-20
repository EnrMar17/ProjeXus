# ---------- Compilación ----------
FROM eclipse-temurin:17-jdk AS build
WORKDIR /app
COPY .mvn .mvn
COPY mvnw pom.xml ./
# mvnw puede llegar con finales de línea de Windows (CRLF) y sin permiso de ejecución
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw -q dependency:go-offline
COPY src src
RUN ./mvnw -q -DskipTests package

# ---------- Ejecución ----------
FROM eclipse-temurin:17-jre
WORKDIR /app

# El servicio de reconocimientos lee fuentes e imágenes de reconocimientos/resources
# (ruta relativa al directorio de trabajo) y escribe ahí los PDF generados.
COPY reconocimientos/resources reconocimientos/resources
RUN useradd --system --no-create-home app \
    && chown -R app /app
COPY --from=build /app/target/*.jar app.jar
USER app

# Pensado para ~512 MB de RAM (plan gratuito): heap limitado, GC simple y arranque rápido.
ENV JAVA_OPTS="-XX:MaxRAMPercentage=65 -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Xss512k"
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
