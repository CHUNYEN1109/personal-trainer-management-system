Personal Trainer Management System

A web-based Personal Trainer Management System developed as a Final Year Project (FYP).

The application is designed to support personal trainers and clients by providing user authentication, training session booking, package management, progress tracking, and other personal training management features.

The system uses a full-stack architecture with a Next.js frontend, Java Spring Boot backend, and MySQL database.

The application is deployed using GitHub Pages and Amazon Web Services (AWS EC2), with custom domains and HTTPS enabled.

⸻

Live Demo

Trainer Account

* Email: trainer@example.com
* Password: password123

Client Account

* Email: client@example.com
* Password: password123

The application is publicly accessible through the following URLs.

Frontend (GitHub Pages)

https://www.mytrainerhubapp.com

Backend API (AWS EC2)

https://api.mytrainerhubapp.com
⸻

Features

The Personal Trainer Management System provides the following functionality:

User Authentication

* User registration
* User login and logout
* JWT-based authentication
* Role-based access for trainers and clients

Trainer Management

* Trainer dashboard
* Client management
* Training session management
* Booking confirmation and rejection
* Session completion tracking

Client Management

* Client dashboard
* Trainer booking
* Training package management
* Training progress tracking
* Achievement and trophy tracking

Booking Management

* Training slot availability
* Session booking
* Booking status management
* Trainer booking management

⸻

Technology Stack

Frontend

* Next.js
* React
* TypeScript
* GitHub Pages

Backend

* Java 21
* Spring Boot
* REST API
* Spring Security
* JWT Authentication

Database

* MySQL 8.0
* Spring Data JPA

Cloud Infrastructure and Deployment

* AWS EC2
* Ubuntu Linux
* Nginx Reverse Proxy
* HTTPS / SSL/TLS
* Certbot
* Cloudflare DNS
* GitHub Pages
* GitHub Actions
* systemd

Development Tools

* Visual Studio Code
* Git
* GitHub
* MySQL Workbench
* Maven
* Postman / API Testing Tools

⸻
Architecture Overview

Frontend

The frontend is developed using Next.js, React, and TypeScript.

It is deployed as a static website using GitHub Pages and is accessible through a custom domain.

Backend

The backend is developed using Java 21 and Spring Boot.

It runs on an AWS EC2 instance using Ubuntu Linux and provides REST APIs for authentication and personal training management.

Database

MySQL is installed on the AWS EC2 instance and stores application data.

The backend connects to the database through a local database connection.

Reverse Proxy

Nginx receives incoming HTTPS requests and forwards them to the Spring Boot application running on port 8080.

Domain and DNS

Cloudflare manages the application’s domain and DNS records.

HTTPS

HTTPS is enabled for both the frontend and backend to secure communication between users and the application.
