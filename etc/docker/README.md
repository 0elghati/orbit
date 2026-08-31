# Orbit local Docker stack

This directory is the single source of truth for running the local web stack:

- PostgreSQL
- `Orbit.DbMigrator` (runs to completion before the API starts)
- `Orbit.HttpApi.Host`
- React served by Nginx

From the repository root:

```powershell
.\etc\docker\run-docker.ps1
```

Subsequent startup without rebuilding images:

```powershell
.\etc\docker\run-docker.ps1 -NoBuild
```

Useful commands:

```powershell
.\etc\docker\logs-docker.ps1
.\etc\docker\stop-docker.ps1
```

URLs:

- React: `http://localhost:5173`
- API: `https://localhost:44329`
- Swagger: `https://localhost:44329/swagger`
- Mobile/LAN API: `http://<computer-ip>:44328`

Default development login: `admin` / `1q2w3E*`

The password and certificates in this stack are development-only. Replace them before deploying anywhere outside a developer machine.
