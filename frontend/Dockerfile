# Stage 1: Build the application
FROM node:18-alpine AS builder

WORKDIR /app

# Salin file package dan instal dependensi
COPY package.json package-lock.json* ./
RUN npm install

# Salin sisa kode aplikasi
COPY . .

# Build aplikasi
RUN npm run build

# Stage 2: Production image
FROM node:18-alpine AS runner

WORKDIR /app

# Salin file build dari stage builder
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/public ./public

# Ekspos port yang digunakan oleh Next.js
EXPOSE 3000

# Jalankan aplikasi
CMD ["npm", "start"]
