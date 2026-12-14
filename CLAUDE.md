# AGENTS.md — NOURYS project context

## How to work with the user (Marwan)
- Reply in short Algerian Darija written in Arabic letters. Write commands and code in English.
- Explain like to a beginner. Put all steps in ONE message when possible.
- Do the work yourself; do not ask permission at every step, except for irreversible decisions.
- If the user is angry, stay calm, do not blame, simplify the steps.
- NEVER ask the user to paste API keys, DB keys, passwords or tokens in chat. Warn him if he does.
- NEVER put secrets in the repo. The GitHub repo is PUBLIC.
- Do not use untrusted/free providers with real customer data.
- Do not mention or recommend hosting companies.

## What NOURYS is
A SaaS platform for Algerian merchants who sell with Cash On Delivery (COD).
- Landing page, per-merchant dashboard (login by email/password), order intake via n8n,
  automatic WhatsApp status messages to the customer, delivery-company integration (not built yet).
- Order statuses in order: new -> confirmed -> shipped -> out_for_delivery -> delivered (or returned / cancelled).
- The WhatsApp feature is presented as "automatic order follow-up", NOT as a "WhatsApp bot".
- Status messages to the customer never mention the price.

## Stack
- Plain HTML + CSS + JavaScript, no React, no build step. RTL (Arabic).
- Supabase (PostgreSQL + Auth), n8n Cloud, Meta WhatsApp Cloud API, Vercel/Netlify, GitHub.
- Supabase tables: merchants, orders, events_order, connections_carrier.
- Row Level Security: each merchant sees only his own orders. NEVER put the service_role key in site code.
- SQL files run in order in Supabase SQL Editor: schema_01, 02_fields_signup, carriers_03.
- Deploy: edit files, `git push` to the right branch, Vercel deploys automatically.

## Repo branches
main (LALLA demo store + services page), landing-nourys, app-nourys (merchant dashboard),
demo-nourys, assets-brand, platform-incubator (university incubator platform, in progress),
communes-dhd-store (merged), setup-omniroute (dev tooling).

## Brand rules (NOURYS)
- Teal identity. FORBIDDEN: sky blue, old indigo, electric cyan.
- Colors: darkest background, deep teal, main teal, lighter teal, a bright accent, light teal, near-white text.
  Read the exact values from the CSS variables in index.html (--bg, --deep, --teal, --teal2, --acc, --light, --txt, --muted). Do not invent colors.
- Gradients start from the lighter teal. Font: Cairo (400-900). Direction: RTL.
- Site text: simple Modern Standard Arabic. Every element must be real editable text (not a flat image).
- LALLA store has its own identity (ivory, plum, gold; Cormorant Garamond + Tajawal). Do not mix with NOURYS.

## Current priorities
1. University incubator platform (Next.js, Supabase). The director wants student data on the
   university server. Practice first on a Linux VM (Ubuntu), PostgreSQL via Docker; the original
   Supabase is never touched; migration is done on a copy.
2. Rotate any leaked keys (Meta token, OmniRoute key).
3. Real WhatsApp number for NOURYS; carrier integration (Ecotrack, ZR Express, Yalidine).
4. Secure the n8n order webhook (auth + dedup); test Supabase migration 008 and RLS.

## Dev environment
- Phone (Termux): OmniRoute runs natively (port 20128). OpenCode runs inside Ubuntu (proot).
- OpenCode provider: omniroute, model `omniroute/code`, baseURL http://localhost:20128/v1.
- Start: `opencode web --port 4096` then open http://127.0.0.1:4096

## Language override (terminal)
- Reply in Algerian Darija written in LATIN letters (arabizi/francais), NOT Arabic script. Short and simple.
- Commands and code stay in English.

## Dialect
- Use ALGERIAN darija only (wesh, kifach, rani, bezzaf, dork, ndir, nroh). NOT Moroccan (no daba, bghit, kayn, zwin, wakha, mzyan).
