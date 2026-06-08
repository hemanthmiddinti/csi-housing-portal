FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY market-api/pom.xml .
RUN mvn dependency:go-offline -q
COPY market-api/src ./src
RUN mvn package -DskipTests -q

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
COPY --from=build /build/target/*.jar app.jar
COPY ["House Price Dataset.csv", "/data/house_prices.csv"]
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
