# 1. Use Node.js LTS as base image
FROM node:20-slim

# 2. Set working directory
WORKDIR /app

# 3. Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# 4. Copy the rest of the application code
COPY . .

# 5. Build the application (if needed for the CLI tool)
# Since we use tsx to run index.ts, we don't strictly need a build step for the CLI,
# but we might need it for the landing page if served.
RUN npm run build

# 6. Environment variables (should be provided at runtime)
# ENV STITCH_API_KEY=your_key_here

# 7. Default command to run the A/B test script
# Usage: docker run -e STITCH_API_KEY=xxx my-ab-tester "My Prompt"
ENTRYPOINT ["npm", "run", "ab-test", "--"]
CMD ["A high-converting SaaS landing page"]

# --- Instructions ---
# Build the image:
# docker build -t ab-test-generator .
#
# Run the image:
# docker run -e STITCH_API_KEY=your_actual_key ab-test-generator "A modern dashboard"
