# minibank

A banking REST API built with Java 17, Spring Boot, Spring Data JPA, Spring Security and PostgreSQL, with a simple web page on top where you can register, log in, open accounts, deposit, withdraw and transfer.

## Problem

Money is where a small mistake costs the most: a transfer that half happens, a user who reads someone else's account, an error that leaks the wrong detail. A bank in miniature is a good way to get those parts right.

## What I did

- Endpoints to register, open and list accounts, deposit, withdraw and transfer, behind HTTP Basic authentication.
- Passwords stored as BCrypt hashes. A user can only read, deposit to, withdraw from and transfer out of their own accounts; anyone else's answers 403.
- One JSON format for every error, with a status for each case: invalid input or insufficient funds (400), wrong login (401), someone else's account (403), not found (404), a username or email already taken (409).
- The database schema in Flyway migrations, and a `compose.yaml` that starts PostgreSQL for local runs.
- Unit tests of the service layer with JUnit 5 and Mockito, and integration tests that start their own embedded PostgreSQL, so no database is needed to run them.

## Result

The whole API runs with `docker compose up -d` and `./mvnw spring-boot:run`, and `./mvnw verify` checks it without anything installed but a JDK.
