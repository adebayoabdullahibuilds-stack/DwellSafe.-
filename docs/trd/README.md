# Technical Requirements

## Architecture

DwellSafe follows a separated frontend/backend architecture with a clear API boundary and a persistent relational data layer.

## Stack choices

- Frontend: React + TypeScript + Vite
- Backend: Node.js + NestJS + TypeScript (Express adapter)
- Data layer: PostgreSQL + Prisma

## Architecture extensions

- [Shortlets technical architecture](./shortlets-technical-architecture.md) — proposed shared property and experience-specific offer model, routes, authorization, migration, PWA, and security considerations.

## Functional domains

- identity and user accounts
- property records and canonical ownership
- agents and authorization relationships
- listings and lifecycles
- verification records and state transitions
- notifications and marketplace activity

## Security

All user-facing APIs should validate input and enforce authorization rules before mutating marketplace state.
