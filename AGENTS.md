# Working on Loop Atlas

Loop Atlas helps a visitor find a specific animation, inspect its source, and use or save it in a few gestures. Start every feature by naming the visitor action it improves and an observable way to verify the outcome.

## The launch task

Build an independent GIF index where a visitor can search a phrase, preview real results, copy a usable media URL, download the supplied file, and return to a saved favorite. Use an editorial motion gallery for discovery and give search its own compact results view. Verify a reaction query, an archive query, an empty result, and a provider failure through the normal interface. A successful release serves from the owner’s GitHub Pages path and attributes every commit to that account.

## Where changes belong

- Keep provider-specific requests, pagination, validation and mapping in src/search. A provider returns normalized clip records and an opaque next cursor. UI components should never read a raw provider response.
- Keep persistence and media actions in src/library. Store only the metadata needed to reopen saved loops. Treat browser storage and third-party payloads as fallible.
- Keep routing and top-level composition in App. Put reusable controls and cohesive screens in src/components and visual tokens in src/styles. Split by responsibility whenever code has different reasons to change.
- Preserve provenance. Always carry the original media URL, source, format and available credit or license through search, saving and the detail view. Keep archive transformations documented alongside the media.

## How to work

1. Write a short task with the user outcome, affected boundary, failure paths and acceptance checks. Inspect existing components and contracts before adding a dependency or creating a new layer.
2. Start with the smallest end-to-end change. Use explicit TypeScript types at boundaries and validate untrusted input. Prefer straightforward functions and existing browser capabilities.
3. Preserve navigation history, keyboard access, focus return and reduced-motion behavior. Design mobile and desktop states for the same action. Only include interface copy that helps someone act or understand a result.
4. Keep concurrent searches isolated. Cancel superseded requests, deduplicate stable identities, and keep successful results when another source fails. Provide a retry path and preserve the current list while paging.
5. Exercise the regular user path and the relevant edge case. Add focused regression tests when behavior could silently break. Run npm test and npm run build before publishing. Inspect both viewport sizes when changing layout.
6. Review staged files for credentials, generated output, private account details and unexpected media. Commit under the repository owner's configured identity and keep commits focused.
