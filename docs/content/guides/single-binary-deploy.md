`bun run build` puts everything your app needs in `dist`. Copy that folder to any computer that has Bun, and start it. There is nothing to install there.

```bash
bun run build
cd dist
PORT=8080 bun server.mjs
```

It listens on port 8080 unless you set `PORT`, and accepts connections from other computers.

## With Docker

Save this as `Dockerfile`. The first half builds your app. The second half keeps only the result, so the image stays small.

```dockerfile Dockerfile
FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM oven/bun:1-slim
WORKDIR /app
COPY --from=build /app/dist .
ENV PORT=8080
EXPOSE 8080
CMD ["bun", "server.mjs"]
```

```text .dockerignore
node_modules
dist
.git
.env*
```

```bash
docker build -t my-app .
docker run -p 8080:8080 --env-file .env.production my-app
```

`.dockerignore` matters. It keeps your keys out of the image, and `--env-file` gives them to the app when it starts.

## On a Linux server

systemd starts your app when the computer starts, and again if it stops.

1. Copy the build to the server.

   ```bash
   rsync -a --delete dist/ server:/opt/my-app/
   ```

2. On the server, save this as `/etc/systemd/system/my-app.service`.

   ```ini /etc/systemd/system/my-app.service
   [Unit]
   Description=My app
   After=network.target

   [Service]
   User=app
   WorkingDirectory=/opt/my-app
   ExecStart=/usr/local/bin/bun server.mjs
   Environment=PORT=8080
   EnvironmentFile=/etc/my-app.env
   Restart=on-failure

   [Install]
   WantedBy=multi-user.target
   ```

3. Start it.

   ```bash
   sudo systemctl enable --now my-app
   ```

4. Read its log if something is wrong.

   ```bash
   journalctl -u my-app -f
   ```

After each new build, copy it again and run `sudo systemctl restart my-app`.

## Add HTTPS

Your app speaks plain HTTP. Put a web server in front of it to handle certificates. With [Caddy](https://caddyserver.com), this is the whole file:

```text /etc/caddy/Caddyfile
tidebooks.com {
  encode gzip zstd
  reverse_proxy localhost:8080
}
```

Caddy gets a certificate for you, and renews it.

## Before you announce it

- Open the site on your phone, using its real address.
- Restart the server, and check that the app comes back.
- Make a backup of your database, and try restoring it once.
