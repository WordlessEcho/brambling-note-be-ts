const { average, palindrome } = require('../utils/for_testing')

describe('test utility functions', () => {
  test('palindrome reverses a string', () => {
    expect(palindrome('brambling')).toBe('gnilbmarb')
  })

  test('average returns zero for an empty array', () => {
    expect(average([])).toBe(0)
  })

  test('average returns the arithmetic mean', () => {
    expect(average([2, 4, 6, 8])).toBe(5)
  })
})
