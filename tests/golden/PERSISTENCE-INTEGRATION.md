# Disposable-archive integration

READ-09 is intentionally skipped unless both `AVI_ALLOW_TEST_WRITES=1` and `AVI_TEST_URL` are provided. Its URL guard accepts only a loopback preview at port 3001. Start that preview from a disposable copy of the real archive, never the user's source database.

```sh
AVI_ALLOW_TEST_WRITES=1 AVI_TEST_URL=http://127.0.0.1:3001 node --test tests/golden/daily-workspace-persistence.test.mjs
```

Run separately from the read-only browser suite. It captures the actual `DAILY-USE-PLAN.md`, searches and reloads that note, confirms an existing sample suggestion and undoes it, then downloads and checks the JSON export. It does not mock requests or classification. A categoriser outage must not prevent note persistence, but this test does not claim that a remote AI service is configured or working.

The captured note remains in the disposable archive for inspection. Discard that copy after testing. The reviewed sample's original fields are restored through the UI's Undo action.
