# AI Email Reply Assistant (Full-Stack + Chrome Extension)

An AI-powered email assistant that generates context-aware, tone-customized email replies directly inside Gmail via a Manifest V3 Chrome Extension and through a standalone React web interface, powered by a Java Spring Boot backend and the Gemini API.

## Tech Stack
- **Backend (email-writer-sb):** Java 25, Spring Boot, Spring WebFlux (WebClient), Gemini API
- **Frontend (email-writer-react):** React, Vite, Material UI (MUI), Axios
- **Chrome Extension (email-writer-ext):** JavaScript (ES6+), Chrome Extensions Manifest V3, MutationObserver API

## Setup & Usage
1. **Backend:** Set GEMINI_URL and GEMINI_KEY environment variables and run the Spring Boot app on http://localhost:8080.
2. **Frontend:** Run 
pm install && npm run dev inside email-writer-react.
3. **Extension:** Open chrome://extensions/, enable **Developer mode**, click **Load unpacked**, and select email-writer-ext.
