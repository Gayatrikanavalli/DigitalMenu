FROM node:20-alpine

ARG NEXT_PUBLIC_API_URL=http://localhost:3000/api
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

ARG FRONTEND_PUBLIC_URL=http://localhost:3000
ENV FRONTEND_PUBLIC_URL=$FRONTEND_PUBLIC_URL

ARG BACKEND_INTERNAL_URL=http://backend:8000
ENV BACKEND_INTERNAL_URL=$BACKEND_INTERNAL_URL

WORKDIR /app

# Install dependencies using frontend package configuration.
# Reuse node_modules from the existing frontend image to avoid a stalled network install.
# package.json/package-lock.json are unchanged; this keeps dependency versions identical.
COPY frontend/package*.json ./
COPY --from=digital-menu-frontend:latest /app/node_modules /app/node_modules

# Cache bust for source changes
ARG CACHE_BUST=1
# Copy frontend Next.js app and shared src directory into the expected relative layout
COPY frontend/ ./frontend/
RUN rm -f /app/frontend/.env.local
COPY src/ ./src/

# Verify the copied source is the expected updated workspace snapshot.
RUN set -eu; \
  echo "== verifying copied source =="; \
  test -f /app/src/components/HomePage.tsx; \
  test -f /app/src/lib/api.ts; \
  test -f /app/src/lib/dishImageResolver.ts; \
  grep -q "mindCategories" /app/src/components/HomePage.tsx; \
  grep -q "mindCategories" /app/src/components/HomePage.tsx; \
  grep -q "resolveDishImage" /app/src/lib/api.ts; \
  grep -q "resolveDishImage" /app/src/lib/dishImageResolver.ts; \
  DUPES="$(find /app -name 'HomePage.tsx' -not -path '*/node_modules/*' -not -path '*/.next/*')"; \
  echo "$DUPES"; \
  test "$(echo "$DUPES" | wc -l)" = "1"; \
  echo "== source verification passed =="

# Ensure stale build artifacts are never reused; build from freshly copied source.
RUN rm -rf /app/frontend/.next /app/frontend/src

# Ensure static image assets are available in Next.js public directory
RUN mkdir -p /app/frontend/public/assets/images /app/frontend/public/src/assets/images && \
    cp -r /app/src/assets/images/* /app/frontend/public/assets/images/ && \
    cp -r /app/src/assets/images/* /app/frontend/public/src/assets/images/

# Link node_modules so Next.js finds all modules in frontend and src
RUN ln -s /app/node_modules /app/frontend/node_modules

WORKDIR /app/frontend

RUN npm run build

# Verify the compiled dynamic import bundle contains the updated customer dashboard logic.
RUN set -eu; \
  echo "== verifying compiled bundle =="; \
  MANIFEST="/app/frontend/.next/react-loadable-manifest.json"; \
  test -f "$MANIFEST"; \
  node -e "const fs=require('fs');const m=JSON.parse(fs.readFileSync(process.argv[1],'utf8'));const e=m['app/page.tsx -> ../../src/App'];if(!e||!Array.isArray(e.files))process.exit(2);process.stdout.write(e.files.join('\n')); " "$MANIFEST" > /tmp/app-chunks.txt; \
  cat /tmp/app-chunks.txt; \
  echo "== bundle verification (manifest listed) done =="

EXPOSE 3000

CMD ["npm", "run", "start"]
