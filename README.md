# Marketplace (MVP)

Marketplace cu mai mulți vânzători — fiecare utilizator se poate înregistra, lista produse fizice și vinde, iar cumpărătorii plătesc securizat. Plățile între cumpărător și vânzător sunt gestionate prin **Stripe Connect** (platforma reține un comision din fiecare vânzare).

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **PostgreSQL** + **Prisma** (ORM)
- **Auth.js (NextAuth v5)** — autentificare cu email/parolă
- **Stripe Connect** (Express) — onboarding vânzători, checkout, comisioane, webhook-uri
- **Tailwind CSS** — UI

## Funcționalități incluse

- Înregistrare / autentificare (cumpărător sau vânzător)
- Onboarding Stripe Connect pentru vânzători (ca să primească bani)
- Listare produse din dashboard
- Pagină marketplace + pagină produs
- Checkout Stripe cu **destination charge**: platforma încasează, reține comisionul și transferă restul vânzătorului
- Webhook care confirmă plata, creează/actualizează comanda și scade stocul

## Cerințe

- Node.js 18+
- O bază de date PostgreSQL (local cu Docker, sau Supabase/Neon)
- Un cont Stripe (mod test) + Stripe CLI pentru webhook-uri locale

## Setup pas cu pas

### 1. Instalează dependențele

```bash
npm install
```

### 2. Configurează variabilele de mediu

```bash
cp .env.example .env
```

Completează în `.env`:

- `DATABASE_URL` — string-ul de conexiune PostgreSQL
- `AUTH_SECRET` — generează cu `openssl rand -base64 32`
- `STRIPE_SECRET_KEY` și `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — din dashboard-ul Stripe (test)
- `STRIPE_WEBHOOK_SECRET` — vezi pasul 5

### 3. Pornește PostgreSQL (opțional, cu Docker)

```bash
docker run --name marketplace-db -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=marketplace -p 5432:5432 -d postgres:16
```

### 4. Creează schema și datele demo

```bash
npm run db:push     # creează tabelele
npm run db:seed     # adaugă conturi și produse demo
```

Conturi demo (parolă `password123`):
- Vânzător: `vanzator@demo.ro`
- Cumpărător: `cumparator@demo.ro`

### 5. Pornește webhook-ul Stripe (terminal separat)

```bash
stripe login
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copiază `whsec_...` afișat în `STRIPE_WEBHOOK_SECRET` din `.env`.

> **Activează Connect**: în dashboard-ul Stripe → Connect → activează platforma (mod test). E gratuit pentru testare.

### 6. Pornește aplicația

```bash
npm run dev
```

Deschide http://localhost:3000

## Fluxul de testare

1. Loghează-te ca vânzător (`vanzator@demo.ro`).
2. În Dashboard apasă **Conectează Stripe** și completează onboarding-ul (în test poți folosi datele de test Stripe).
3. După ce `account.updated` ajunge prin webhook, vânzătorul devine activ.
4. Loghează-te ca alt utilizator (cumpărător), deschide un produs, apasă **Cumpără acum**.
5. Plătește cu cardul de test `4242 4242 4242 4242` (orice dată viitoare, orice CVC).
6. La revenire vezi pagina de succes; webhook-ul marchează comanda **PAID** și scade stocul.

## Structura proiectului

```
prisma/schema.prisma     # modelele bazei de date
src/auth.ts              # configurare Auth.js
src/lib/                 # prisma, stripe, helpers
src/app/                 # pagini (App Router) + rute API
  api/checkout           # creează sesiunea Stripe Checkout
  api/connect            # onboarding Stripe Connect
  api/webhooks/stripe    # confirmă plăți, actualizează comenzi
  dashboard/             # zona vânzătorului
  products/[id]          # pagina de produs
```

## Cum funcționează comisionul

În `.env`, `PLATFORM_FEE_PERCENT=10` înseamnă 10% reținut de platformă din fiecare vânzare. La checkout se folosește `application_fee_amount` + `transfer_data.destination`, deci Stripe împarte automat banii: vânzătorul primește 90%, platforma 10%.

## Pași următori sugerați

- Coș de cumpărături cu mai multe produse (acum checkout-ul e per-produs)
- Upload de imagini (S3 / Cloudflare R2 / Supabase Storage) în loc de URL
- Pagini de comenzi pentru cumpărător și vânzător
- Căutare și filtrare (PostgreSQL full-text sau Meilisearch)
- Email-uri tranzacționale (Resend)
- Recenzii și rating-uri pentru vânzători

## Deployment

- **Frontend/app**: Vercel (conectează repo-ul; setează variabilele de mediu)
- **Bază de date**: Supabase sau Neon (PostgreSQL gestionat)
- În producție, configurează webhook-ul Stripe către `https://domeniul-tau/api/webhooks/stripe` din dashboard-ul Stripe și pune noul `whsec_...` în variabilele de mediu.
