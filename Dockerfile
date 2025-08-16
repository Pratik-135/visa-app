###################
# BUILD FOR LOCAL DEVELOPMENT
###################
FROM node:20.18.3-alpine As development

WORKDIR /usr/src/app

# Install pnpm globally
RUN npm install -g pnpm@8.15.1

# Copy application dependency manifests to the container image
COPY package.json pnpm-lock.yaml* ./

RUN pnpm install

# Bundle app source
COPY . .

###################
# BUILD FOR PRODUCTION
###################
FROM node:20.18.3-alpine As build
WORKDIR /usr/src/app
RUN npm install -g pnpm@8.15.1


COPY --from=development /usr/src/app/node_modules ./node_modules
COPY . .

RUN pnpm run build

###################
# PRODUCTION
###################
FROM node:20.18.3-alpine As production

WORKDIR /usr/src/app

# Copy built files and dependencies
COPY --from=build /usr/src/app/dist ./dist
COPY --from=build /usr/src/app/node_modules ./node_modules

# Start the server using the production build
CMD ["node", "dist/src/main.js"]

EXPOSE 5071
