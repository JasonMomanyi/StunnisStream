FROM node:20-slim

# Install Chromium for Playwright (stream extraction)
RUN apt-get update && apt-get install -y \
    libnss3 \
    libnspr4 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libpango-1.0-0 \
    libcairo2 \
    libxshmfence1 \
    xvfb \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./

RUN npm ci --omit=dev

# Install Playwright browsers (Specifically Chromium)
RUN npx playwright install-deps chromium \
    && npx playwright install chromium

COPY . .

EXPOSE 5000
CMD ["node", "server/server.js"]
