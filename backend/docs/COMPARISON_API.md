# Version comparison API

Compare two saved TXT versions of a file.

```http
GET /api/v1/files/{fileId}/compare?from={versionId}&to={versionId}
```

Send the `docstack_session` cookie. The requester must be a member of the
workspace containing the file and both versions. All workspace roles may
compare versions. This endpoint only reads data, so it does not require an
`Origin` header.

`fileId` identifies the file being compared. `from` and `to` are source and
target version IDs belonging to that file. Both versions must have the
`text/plain` MIME type. Lines are compared exactly after splitting on LF or
CRLF, with whitespace retained.

## Successful response

`200 OK`

```json
{
  "ok": true,
  "result": {
    "unchanged": ["title", "footer"],
    "removed": ["old line"],
    "added": ["new line"],
    "changes": [
      { "type": "unchanged", "line": "title", "fromLine": 1, "toLine": 1 },
      { "type": "removed", "line": "old line", "fromLine": 2 },
      { "type": "added", "line": "new line", "toLine": 2 },
      { "type": "unchanged", "line": "footer", "fromLine": 3, "toLine": 3 }
    ],
    "minimal": true
  }
}
```

The three summary arrays retain line occurrences and their relative order.
`changes` is the ordered edit sequence. Line numbers start at 1. Unchanged
entries include both `fromLine` and `toLine`, removed entries include
`fromLine`, and added entries include `toLine`. Reordered lines appear as a
removal and an addition at their respective positions.

`minimal` is normally `true`, indicating the shortest line-edit sequence was
calculated. For an unusually large diff that exceeds the bounded search budget,
the endpoint returns a valid coarse edit sequence based on the common prefix
and suffix and sets `minimal` to `false`.

## Errors

| Status | Meaning |
| --- | --- |
| `400` | Missing `from` or `to`, or one of the versions does not belong to `fileId` |
| `401` | No valid session |
| `403` | The user is not a member of the file's workspace |
| `404` | The requested file or either version is unavailable |
| `415` | At least one version is not TXT |

Cross-file and unsupported-format errors use this response shape:

```json
{
  "ok": false,
  "error": {
    "code": "UNSUPPORTED_FORMAT",
    "message": "Only TXT comparison is supported"
  }
}
```

Version access errors use the existing version API error shape, for example
`{"error":{"code":"NOT_FOUND","message":"File or version not found"}}`.
Missing query values return `400` with an `error` object containing the
`INVALID_INPUT` code and a message.

## Checks

The service-level tests run with:

```sh
npm exec -- tsx --test tests/comparison.test.ts
```

The HTTP integration test is `tests/comparison.integration.test.ts`. Like the
version integration tests, it requires `DATABASE_URL` to point to the isolated
`docstack_test` database.
