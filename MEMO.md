# Technical Decision Memo

## Key Technical Decisions

**TanStack Query for Server State Management**: I chose TanStack Query (formerly React Query) for managing server state. This decision provides several key benefits: automatic caching with intelligent background updates, built-in optimistic updates with automatic rollback on errors, and significantly reduced boilerplate code. The optimistic update pattern is handled by TanStack Query's mutation system - when a user marks a shipment as delivered, the UI updates instantly, and if the server call fails, it automatically reverts to the previous state. This approach eliminates perceived latency while providing robust error handling, automatic retries, and better performance through intelligent caching strategies.

**Computed Status Logic in Backend**: Instead of storing status in the database, I calculate it on-the-fly in the `calculateShipmentStatus` method. This way statuses are always accurate without needing background jobs or scheduled updates. A shipment automatically becomes "Delayed" when it passes its estimated delivery date, and "On Time" when it's due today or tomorrow. It just works without any extra complexity.

## Scaling to 1 Million Shipments

If this feature needed to handle 1 million shipments, the first two things I would change would be:

**Add Pagination and Better Indexing**: Right now it loads all shipments at once, which would crash with 1M records. I'd add pagination (maybe 50-100 records per page) and create proper database indexes on `user_id`, `estimated_delivery`, and `created_at`. The current approach just won't scale.

**Leverage TanStack Query's Caching**: The current TanStack Query setup already provides intelligent caching, but for 1M shipments I'd extend this with server-side caching. Since I'm calculating status on every request, I'd cache the computed results in Redis for 5-10 minutes to avoid hitting the database so hard. TanStack Query's background refetching would work perfectly with this - it would serve stale cached data instantly while fresh data loads in the background.

## Next Feature to Build

If I had more time, I'd probably add **real-time updates** next. Right now the app polls every 30 seconds which feels clunky - I'd want to push updates instantly when someone marks a shipment delivered or when statuses change at midnight. WebSockets would be ideal here, and it'd let me add browser notifications for delayed shipments too.

## What I Had to Cut for Time

Honestly, there's a lot of stuff I had to skip to get this working in 2 hours. The biggest shortcuts:

**Hardcoded everything**: I'm using fake JWT tokens and hardcoded user mappings instead of real auth. The user switcher is just a frontend trick - there's no actual login flow. I also hardcoded the database connection details in the env examples. The TanStack Query setup is production-ready, but the authentication layer is still mocked.

**Security is pretty basic**: I didn't add input validation, rate limiting, or proper JWT verification. The CORS is wide open for development. While I did set up RLS at the database level with proper policies for user isolation, the token validation is pretty naive - it's just checking against a hardcoded map rather than actually verifying JWT signatures or expiration. The RLS policies are correctly implemented but the JWT validation is mocked for development speed.
