import test from 'node:test'
import assert from 'node:assert/strict'
import {
  exampleUrl,
  extractSnappfoodUrl,
  parseMacroNumber,
  scaleNumeric,
  validateProductUrl,
  withProductVariation,
} from '../lib/snappfood.ts'

test('validates the decoded product path, verticals, product-details party links, mobile host, and optional variation', () => {
  const cafeUrl = 'https://m.snappfood.ir/caffe/menu/کافه_لامیز-r-abc123/product/لاته-pp:987654/'
  const bakeryUrl = 'https://www.snappfood.ir/bakery/menu/نان_سحر-r-xyz9/product/کروسان-pp:112233/?product_id=4455'
  const partyDetailsUrl = 'https://snappfood.ir/product-details/party/34203243/?vendorId=293019&code=0jo4zr&superType=1'
  const ecoDetailsUrl = 'https://snappfood.ir/product-details/eco/34203243/?code=0jo4zr'
  const menuPartyUrl = 'https://snappfood.ir/restaurant/menu/تله_پیتزا-r-0jo4zr/product/پیتزا-pv:34203243/party'
  for (const url of [
    exampleUrl,
    new URL(exampleUrl).href,
    exampleUrl.split('?')[0],
    exampleUrl.replace('https://', 'http://www.'),
    cafeUrl,
    bakeryUrl,
    partyDetailsUrl,
    ecoDetailsUrl,
    menuPartyUrl,
  ]) {
    assert.equal(validateProductUrl(' ' + url + ' '), undefined, `Expected valid: ${url}`)
  }
  for (const url of [
    exampleUrl.replace('https:', 'ftp:'),
    exampleUrl.replace('.ir/', '.ir.example/'),
    exampleUrl.replace('snappfood.ir', 'user@snappfood.ir'),
    exampleUrl.replace('snappfood.ir', '@snappfood.ir'),
    exampleUrl.split('/product/')[0],
    exampleUrl.replace('pp:', 'pp-'),
    exampleUrl.replace('2557805', '%zz'),
    exampleUrl.replace('36999942', ''),
    exampleUrl.replace('36999942', '1.3'),
    exampleUrl + '&product_id=2',
    'https://snappfood.ir/product-details/party/34203243/?vendorId=293019',
  ]) {
    assert.ok(validateProductUrl(url), `Expected invalid: ${url}`)
  }
})

test('extracts Snappfood URLs from mobile share text and updates product variations', () => {
  const shareText = `این غذا رو تو اسنپ‌فود ببین: ${exampleUrl}، خیلی خوشمزه است`
  assert.equal(extractSnappfoodUrl(shareText), exampleUrl)
  const updated = withProductVariation(exampleUrl, '12345')
  assert.match(updated, /product_id=12345/)
  assert.equal(validateProductUrl(updated), undefined)
})

test('parses macro strings and scales portion values accurately', () => {
  assert.equal(parseMacroNumber('100/150'), 100)
  assert.equal(parseMacroNumber('0/150'), 0)
  assert.equal(parseMacroNumber(1200), 1200)
  assert.equal(parseMacroNumber('کم'), null)
  assert.equal(scaleNumeric(1200, 0.5), 600)
  assert.equal(scaleNumeric(20, 1.5), 30)
})
