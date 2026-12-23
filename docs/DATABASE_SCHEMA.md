# Sellink — Schéma de base de données
Source : `prisma/schema.prisma` (PostgreSQL/Supabase) + `supabase/rls.sql`.
Entités : User, Company (ICE/RC), SalesRep, Opportunity, Application,
Conversation, Message, SavedProfile/Opportunity, Notification, Review,
Sale (commission 10/7/3, anti-doublon, statuts paiement), Industry, Skill,
Language, Location, Experience, Invitation. Sans DATABASE_URL, stockage
JSON serveur éphémère — pas une base de production.
