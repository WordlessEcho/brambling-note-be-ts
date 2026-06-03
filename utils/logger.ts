const info = (...params: unknown[]) => {
  if (process.env.NODE_ENV !== 'test' && process.env.NODE_ENV !== 'production') {
    console.log(...params)
  }
}

const error = (...params: unknown[]) => {
  console.error(...params)
}

export default {
  info, error
}
