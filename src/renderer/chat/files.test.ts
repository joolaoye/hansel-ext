import { expect, test } from 'vitest'
import { describeFile, extension, fileSize } from './files'

test('sizes read like Finder', () => {
  expect([0, 1, 999, 1000, 1499, 999_499, 999_500, 19_100_000, 999_950_000, 2_500_000_000].map(fileSize)).toEqual(
    ['0 bytes', '1 byte', '999 bytes', '1 KB', '1 KB', '999 KB', '1.0 MB', '19.1 MB', '1.0 GB', '2.5 GB'])
})

test('a type is shown only when the name has a short one', () => {
  expect(describeFile({ name: 'notes.v2.Pdf', size: 1200 })).toBe('PDF · 1 KB')
  expect(describeFile({ name: 'Makefile', size: 1200 })).toBe('1 KB')
  expect(describeFile({ name: 'a.backup-of-notes', size: 1200 })).toBe('1 KB')
  expect(extension('.env')).toBe('')
})
