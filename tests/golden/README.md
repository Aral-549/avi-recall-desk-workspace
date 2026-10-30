# Golden readability regressions

Run the local preview first, then:

```sh
node --test tests/golden/daily-workspace-readability.test.mjs
```

Set `AVI_TEST_URL` to inspect another local port. Set `CHROMIUM_EXECUTABLE_PATH` only when using an existing Chromium installation instead of Playwright's browser.

The tests open isolated browser contexts and read the actual archive. They do not submit saves, confirm suggestions, delete records, or create rooms. The long-content test changes the rendered DOM only and is explicitly synthetic stress; it is not the real-input integration case.

READ-07 checks real archive loading and reload consistency. Capture/review mutation and persistence integration still requires a disposable copy of the real archive; this read-only suite does not claim to verify those operations. The 720px case checks the responsive reflow equivalent of a 1440px browser at 200%, not physical browser zoom. Contrast on textured backgrounds requires separate rendered inspection.

Do not edit existing expected behavior to make a failing implementation pass without explicit human approval. Add new regression cases for newly discovered bugs.
