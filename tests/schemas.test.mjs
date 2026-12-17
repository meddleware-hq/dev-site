// Tests of the published export schemas (FU-0186): each file is valid JSON, its `$id` is its address on this site, the `schema` member it requires is named after it, and (when the client
// repository is checked out beside this one) it is byte-identical to the copy the library ships, so the site never publishes a format the code no longer writes.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const dir = join(import.meta.dirname, '..', 'docs', 'public', 'schemas')
// Which library repository ships each schema, and under which name.
const source = {
  'walrus-blob-list-1.schema.json': '../walrus-storage-client/schemas/walrus-blob-list.schema.json',
  'token-deployment-1.schema.json': '../token-issuance-client/schemas/token-deployment.schema.json',
  'sealed-manifest-1.schema.json': '../sealed-storage-client/schemas/sealed-manifest.schema.json',
  'access-gate-settings-1.schema.json': '../access-gate-client/schemas/access-gate-settings.schema.json',
}
const files = readdirSync(dir).filter((f) => f.endsWith('.json'))

describe('the published export schemas', () => {
  it('are exactly the four formats the page documents', () => {
    expect(files.sort()).toEqual(Object.keys(source).sort())
  })

  it.each(files)('%s is JSON Schema 2020-12 with an $id on this site and a versioned schema member', (name) => {
    const s = JSON.parse(readFileSync(join(dir, name), 'utf8'))
    expect(s.$schema).toBe('https://json-schema.org/draft/2020-12/schema')
    expect(s.$id).toBe(`https://meddleware.dev/schemas/${name}`)
    // `meddleware.<format>/<version>` for the file `<format>-<version>.schema.json`.
    const [, format, version] = /^(.*)-(\d+)\.schema\.json$/.exec(name)
    expect(s.properties.schema.const).toBe(`meddleware.${format}/${version}`)
    // The sealed manifest is the one format that predates its `schema` member: older files lack it and are still read, so there it is optional (always written).
    if (name !== 'sealed-manifest-1.schema.json') expect(s.required).toContain('schema')
  })

  it.each(files)('%s equals the copy its library ships (when that repository is beside this one)', (name) => {
    const other = join(import.meta.dirname, '..', source[name])
    if (!existsSync(other)) return
    expect(readFileSync(join(dir, name), 'utf8')).toBe(readFileSync(other, 'utf8'))
  })

  it('the page links every schema it documents', () => {
    const page = readFileSync(join(import.meta.dirname, '..', 'docs', 'platform', 'export-formats.md'), 'utf8')
    for (const f of files) expect(page).toContain(`/schemas/${f}`)
  })
})
