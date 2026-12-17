# ProjectFlow — waterfall application walkthrough

Route: `/scenarios/projectflow-application`.

A complete team-workspace journey through 10 service nodes and 17 narrated steps:
React web app, Nginx gateway, NestJS identity service, NestJS workspace API,
PostgreSQL, Redis, RabbitMQ, background worker, Elasticsearch and a Node.js realtime service.
It covers sign-in, sessions, authorized project reads, dashboard caching, task creation,
transactional outbox delivery, background indexing, team notifications and scoped search.

This scenario declares `flowStyle: "waterfall"`. Its edges render a broad translucent
stream with moving bands and highlights instead of packet circles. Band offsets come from
scenario time, so pause, scrubbing, reverse flow and playback speed remain synchronized.
Ordered hops use event offsets; only currently flowing connections show the waterfall.
Existing scenarios retain the default packet presentation. No additional dependency is required.

The scenario appears first in the library and supports copying its architecture to Sandbox.
The built-in timeline stays with the original scenario, as with the other templates.

Per user instruction, no tests, build, lint, browser automation, or screenshots were run
for this increment. Existing automated checks have not been updated or executed.
