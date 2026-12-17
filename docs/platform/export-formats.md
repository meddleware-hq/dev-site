---
title: Portable exports
description: "The documented formats a person can take out of Meddleware's tools: what each file holds, its published JSON Schema, and the rules every format follows."
---

# Portable exports

What you made or configured with a Meddleware tool should be yours to take away and read with other software. Each tool that holds something worth keeping writes it in a
documented, versioned format, with a published [JSON Schema](https://json-schema.org/draft/2020-12/release-notes) so any program can check a file. Every format is public chain
state or a pointer to it: **none holds a key, a password or a plaintext**, and the code that writes each one writes only the fields listed here, so nothing else can ride along.

| Format | What it holds | Written and read by | Schema |
| --- | --- | --- | --- |
| Walrus blob list | the blobs an address owns: object id, blob id, size, start and end epoch, certified, deletable | `@meddleware/walrus-storage-client`: `blobListToJson`, `blobListToCsv`, `parseBlobListJson`, `parseBlobListCsv` | [walrus-blob-list-1](/schemas/walrus-blob-list-1.schema.json) (the CSV has the same columns) |
| Token deployment result | what a Token Issuance publish created: package, coin type, capabilities, publish transaction, fee | `@meddleware/token-issuance-client`: `deploymentToJson`, `parseDeploymentJson` | [token-deployment-1](/schemas/token-deployment-1.schema.json) |
| Sealed manifest | a pointer to one sealed blob: policy type, Seal identity, blob id, network, public policy parameters | `@meddleware/sealed-storage-client`: `sealedManifestToJson`, `parseSealedManifest` | [sealed-manifest-1](/schemas/sealed-manifest-1.schema.json) |
| Access gate settings | one gate's on-chain configuration: price, recipient, uses, soulbound, pause and freeze state, the pass's default look, policy, locked commission | `@meddleware/access-gate-client`: `gateSettingsToJson`, `parseGateSettingsJson` | [access-gate-settings-1](/schemas/access-gate-settings-1.schema.json) |

The coin's **source package** (the Move code Token Issuance generated for you) is a separate download from the Token Issuance app.

## The rules every format follows

- **A `schema` member names the version** (`meddleware.walrus-blob-list/1`, and so on). A file that names another version is refused, never half read; the number changes only with a breaking change.
- **Times are RFC 3339 in UTC** (`2026-12-17T10:00:00.000Z`); **`u64` values are decimal strings**, because a JSON number loses exactness above 2^53.
- **Readers refuse what they cannot check.** A bad field, an unknown version or an oversized file throws an error that names the rule it broke and never repeats the file's content; a half-read list is never shown as complete.
- **CSV follows [RFC 4180](https://www.rfc-editor.org/rfc/rfc4180)**: a header row, CRLF line ends, UTF-8 with no byte order mark. A cell that starts with `=`, `+`, `-`, `@` or a tab gets a leading apostrophe on export (a blob id can start with `-`, which a spreadsheet would run as a formula), and the reader takes it off again.
- **Round trip:** each reader reads what its writer wrote; the libraries' tests prove it, and that the schema names exactly the members the code writes.
- **Byte-stable:** members come in a fixed order, so two exports of the same data are identical.

## Using a schema

```ts
import { parseBlobListJson } from '@meddleware/walrus-storage-client'

// `text` is the contents of a blob-list file the person chose (a file input's `file.text()`).
function read(text: string) {
  const { blobs, network, exportedAt } = parseBlobListJson(text)
  return { count: blobs.length, network, exportedAt }
}
```

The same files are served here, for any validator that takes a schema URL. The `$id` of each is its address on this site.
