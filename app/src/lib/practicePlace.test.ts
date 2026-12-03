import { describe, expect, it } from 'vitest'
import { resumeIndex } from './practicePlace'

describe('resumeIndex', () => {
  const ids = ['a', 'b', 'c', 'd']
  it('starts at the beginning with nothing saved', () => expect(resumeIndex(null, ids)).toBe(0))
  it('finds the saved question', () => expect(resumeIndex({ id: 'c', index: 0, right: 1, done: 2 }, ids)).toBe(2))
  it('falls back to the saved position if the question is gone', () => expect(resumeIndex({ id: 'x', index: 3, right: 0, done: 3 }, ids)).toBe(3))
  it('starts again if the position is past the end', () => expect(resumeIndex({ id: 'x', index: 9, right: 0, done: 9 }, ids)).toBe(0))
})
