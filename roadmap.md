# Repository import

# Game loading and performance

- [x] Identify forced reloads, missing SDK chunk host routing, uncached bundles, and absent worker request hooks.
- [x] Improve public asset reuse, module/worker routing, and concurrent DNS checks without bypassing upstream restrictions.
- [x] Run focused regression tests and verify controlled worker asset readback/navigation on desktop and mobile.
- [ ] Verify updated real CrazyGames gameplay after publishing — preview DNS services are unreachable; current published Bid Boss loads, but Google ad SDK rejects the proxy origin.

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
