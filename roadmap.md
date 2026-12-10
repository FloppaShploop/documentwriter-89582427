# Repository import

- [x] Download and safely inspect source through GitHub API.
- [x] Import calculator, proxy, favicon, and existing tests without source credentials.
- [x] Verify calculator, four-zero navigation, health endpoint, and 29 existing tests.
- [ ] Verify live upstream website loading — blocked by sandbox DNS resolution.
- [ ] Publish and check deployment — requires user publishing action.

# Website blocking

- [x] Reproduce the local address-check failure; sign in to the example once.
- [x] Add official backup DNS checks and safe handling for upstream denials without bypassing website checks.
- [x] Run 29 focused tests and verify the viewer no longer mislabels resolver failures as bans.
- [ ] Compare live game loading — example account reports a ban; both official DNS resolvers are unreachable from this sandbox.

# Launch proxy error

- [x] Move the viewer launch from the API-only path to an app page route.
- [x] Open the canonical CrazyGames address directly and run one focused verification.

# Smoother experience

- [x] Add a gentle four-zero launch transition and more tactile calculator controls.
- [x] Proxy dynamically inserted styles, CSS rules, and common lazy-loaded image attributes.
- [x] Run focused tests and verify the calculator transition; live CrazyGames remains blocked by sandbox DNS.

# History bypass protection

- [x] Replace calculator passcodes with invisible keyboard typing of lock; keep the in-page viewer unchanged.

- [x] Stamp a session-only browser pass after the 1, 2, Clear ×4 launch sequence.
- [x] Return direct viewer visits without that pass to the calculator and use neutral history titles.
- [x] Verify the pass, redirect, title rewriting, and launch sequence with focused tests.
- [x] Make every calculator launch use a unique one-time address; used history entries return to the calculator.
- [x] Verify different launch addresses keep the same saved browser progress and upstream site identity.
- [x] Clean the one-time token from the browser address before loading CrazyGames so it cannot leak into game requests.
- [x] Open the viewer inside the calculator page so the address never changes; the viewer never opens as its own page.
- [x] Finish one focused verification: seven tests pass; two real passcode launches keep the main address, browser storage persists, and direct viewer visits return to the calculator with no page errors.
- [ ] Load live CrazyGames content in this preview — all official DNS-over-HTTPS checks remain unreachable from the sandbox.
