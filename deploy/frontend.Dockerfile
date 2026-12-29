# Сайт уже собран на компьютере разработчика (tools/deploy.sh): на сервере с 1 ГБ памяти сборка не помещается
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3100 NEXT_TELEMETRY_DISABLED=1
COPY --chown=node:node . ./
USER node
CMD ["node", "--max-old-space-size=256", "server.js"]
