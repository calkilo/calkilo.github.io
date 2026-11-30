import test from 'node:test'
import assert from 'node:assert/strict'
import { exampleUrl, validateProductUrl } from '../lib/snappfood.ts'

test('validates the decoded product path and optional variation', () => {
  for (const url of [exampleUrl, new URL(exampleUrl).href, exampleUrl.split('?')[0], exampleUrl.replace('https://','http://www.')]) {
    assert.equal(validateProductUrl(' ' + url + ' '), undefined)
  }
  for (const url of [exampleUrl.replace('https:', 'ftp:'),exampleUrl.replace('.ir/', '.ir.example/'),
    exampleUrl.replace('snappfood.ir','user@snappfood.ir'),exampleUrl.replace('snappfood.ir','@snappfood.ir'),
    exampleUrl.split('/product/')[0],exampleUrl.replace('pp:','pp-'),exampleUrl.replace('2557805','%zz'),
    exampleUrl.replace('36999942',''), exampleUrl.replace('36999942','1.3'),exampleUrl + '&product_id=2']) {
    assert.ok(validateProductUrl(url))
  }
})
