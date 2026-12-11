# 🏎️ ProjectCAR

**Autóépítési projektek egyetlen felületen.**

![.NET](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet)
![React](https://img.shields.io/badge/React-TypeScript-61DAFB?logo=react)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![REST API](https://img.shields.io/badge/API-REST-FF1493)

## A projektről

A ProjectCAR egy autóépítési projektek kezelésére szolgáló full-stack webalkalmazás. Célja, hogy az autóépítéshez kapcsolódó feladatok, alkatrészek, kiadások és munkafolyamatok egyetlen felületen legyenek nyomon követhetők.

Az alkalmazás a **Szolgáltatásorientált programozás** egyetemi tantárgy beadandójaként készült.

## Funkciók

- **Felhasználókezelés:** regisztráció, bejelentkezés, JWT-alapú hitelesítés.
- **Garázsom:** több autóprojekt létrehozása, szerkesztése és törlése.
- **Áttekintés:** projektstatisztikák, előrehaladás, költségkeret és diagramok.
- **Feladatkezelés:** drag-and-drop Kanban-tábla, prioritások, kategóriák, határidők, kedvencek és részfeladatok.
- **Alkatrészkezelés:** beszerzési és beépítési állapotok, árak, beszállítók és terméklinkek.
- **Pénzügyek:** kiadások rögzítése, több pénznem támogatása, automatikus árfolyamlekérés és költségdiagram.
- **Építési napló:** időrendi bejegyzések, keresés és opcionális képek URL alapján.

## Felhasznált technológiák

| Terület | Technológia |
| --- | --- |
| Backend | C#, ASP.NET Core 10 Web API |
| Adatkezelés | Entity Framework Core, Npgsql |
| Adatbázis | PostgreSQL 17 |
| Frontend | React, TypeScript, Vite |
| Megjelenés | Tailwind CSS, Lucide React |
| HTTP-kommunikáció | Axios, HttpClient |
| Útvonalkezelés | React Router |
| Diagramok | Recharts |
| Drag-and-drop | dnd-kit |
| Hitelesítés | ASP.NET Core Identity, JWT |
| API-dokumentáció | Swagger / OpenAPI |
| Konténerizáció | Docker Compose (adatbázis) |
| Külső szolgáltatás | Frankfurter API |

## Rendszerarchitektúra

A frontend és a backend egymástól elkülönülten működik, REST API-n keresztül, JSON-formátumú üzenetekkel kommunikálva. A backend rétegezett felépítésű, az üzleti logika interfészeken keresztül elérhető szolgáltatásokban található.

```mermaid
flowchart TD
    A[React / TypeScript] <-->|HTTPS / JSON| B[ASP.NET Core Controllers]
    B --> C[Service Interfaces]
    C --> D[Service Implementations]
    D --> E[Entity Framework Core]
    E --> F[(PostgreSQL)]
    D -->|HttpClient| G[Frankfurter API]
```

A függőségek kezelése Dependency Injection segítségével történik. Az adatbázis-műveletek és HTTP-kérések aszinkron módon, `async/await` használatával futnak. A frontend több, egymástól független lekérést `Promise.all` segítségével párhuzamosan is végrehajt.

## Külső API-integráció

A pénzügyi modul a [Frankfurter API](https://frankfurter.dev/) segítségével kéri le a devizák legfrissebb elérhető referenciaárfolyamát.

1. A felhasználó kiválasztja a kiadás pénznemét.
2. A frontend meghívja a saját backend árfolyam-végpontját.
3. A backend `HttpClient` segítségével aszinkron kérést küld a Frankfurter szolgáltatásnak.
4. A frontend megjeleníti az árfolyamot és kiszámítja a forintértéket.
5. A kiadással együtt az alkalmazott árfolyam is eltárolásra kerül.

Az árfolyam kézzel módosítható. A korábban rögzített kiadások forintértéke nem változik automatikusan az árfolyam későbbi változásakor.

## REST API

| Végpont | Funkció |
| --- | --- |
| `/api/auth/register` | Regisztráció |
| `/api/auth/login` | Bejelentkezés |
| `/api/auth/me` | Aktuális felhasználó |
| `/api/projects` | Autóprojektek kezelése |
| `/api/projects/{id}/dashboard` | Projektstatisztikák |
| `/api/projects/{id}/categories` | Feladatkategóriák |
| `/api/projects/{id}/tasks` | Feladatkezelés |
| `/api/projects/{id}/tasks/{taskId}/subtasks` | Részfeladatok |
| `/api/projects/{id}/parts` | Alkatrészkezelés |
| `/api/projects/{id}/expenses` | Kiadáskezelés |
| `/api/projects/{id}/build-logs` | Építési napló |
| `/api/exchange-rates/{currency}` | Árfolyamlekérés |

A teljes API-dokumentáció a backend fejlesztői környezetében a `/swagger` útvonalon érhető el.

## Telepítés és futtatás

### Előfeltételek

- .NET 10 SDK
- Node.js (a telepített Vite verzióval kompatibilis kiadás)
- npm
- Docker és Docker Compose
- Git

### 1. Adatbázis indítása

A `docker-compose.yml` fájlt tartalmazó mappában egy `.env` fájl létrehozása szükséges:

```env
POSTGRES_PASSWORD=your_local_password
```

```bash
docker compose up -d
```

### 2. Backend konfigurálása

A fejlesztői titkok beállítása a `ProjectCAR.API` projektmappában történik:

```bash
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=projectcar;Username=projectcar;Password=your_local_password"
dotnet user-secrets set "Jwt:Key" "YOUR_BASE64_ENCODED_RANDOM_KEY"
dotnet user-secrets set "Jwt:Issuer" "ProjectCAR.API"
dotnet user-secrets set "Jwt:Audience" "ProjectCAR.Client"
dotnet user-secrets set "Jwt:ExpirationInMinutes" "60"
```

A JWT-kulcshoz egyedi, kriptográfiailag biztonságos, 64 véletlenszerű bájtból előállított Base64 érték használata szükséges. PowerShellben például:

```powershell
[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(64))
```

Az adatbázis jelszava egyezzen a Docker konfigurációban megadott értékkel.

```bash
dotnet restore
```

Ha nincs helyi EF CLI eszköz konfigurálva, a .NET 10-zel kompatibilis `dotnet-ef` 10.x verzió telepítése szükséges, vagy alternatívaként a Visual Studio Package Manager Console `Update-Database` parancsa használható.

```bash
dotnet ef database update
dotnet dev-certs https --trust
dotnet run --launch-profile https
```

A backend pontos HTTPS-portja a `Properties/launchSettings.json` fájlban, illetve az indítási konzolon található.

### 3. Frontend indítása

A függőségek telepítése a `ProjectCAR.Client` mappában történik:

```bash
npm install
```

A frontend projektmappájában egy `.env` fájl létrehozása szükséges:

```env
VITE_API_URL=https://localhost:7000/api
```

A `7000` példaport, amelyet a backend tényleges HTTPS-portjára kell cserélni.

```bash
npm run dev
```

A frontend címe: **http://localhost:5173**.

## Biztonság

- JWT-alapú hitelesítés és védett API-végpontok.
- ASP.NET Core Identity alapú jelszóhashelés.
- Felhasználónként elkülönített projektek és tulajdonosi jogosultságellenőrzés.
- Szerveroldali adatvalidáció.
- Fejlesztői titkok tárolása User Secrets és környezeti változók segítségével.

## Ellenőrzés

Backend:

```bash
dotnet build
```

Frontend:

```bash
npm run build
npm run lint
```

A funkcionális ellenőrzés kiterjed a regisztrációra, bejelentkezésre, projektkezelésre, Kanban-táblára, alkatrészekre, kiadásokra, árfolyamlekérésre és építési naplóra.

## Készítő

**Dudás Dominik** – Programtervező informatikus

Szolgáltatásorientált programozás – egyetemi beadandó, 2026.
