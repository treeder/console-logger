export class ConsoleLogger {
  constructor(options = {}) {
    this.data = options.data || {}
  }
  with(key, value) {
    this.data[key] = value
    return this
  }
  _log(level, ...msg) {
    let data = { ...this.data }
    for (let m of msg) {
      if (m instanceof Error) {
        data.stack = m.stack
      }
    }
    for (let key in data) {
      if (data[key] instanceof Error) {
        data[key] = {
          message: data[key].message,
          stack: data[key].stack,
          ...data[key]
        }
      }
    }
    console[level](...msg, data)
  }
  log(...msg) {
    this._log('log', ...msg)
  }
  warn(...msg) {
    this._log('warn', ...msg)
  }
  error(...msg) {
    this._log('error', ...msg)
  }
  info(...msg) {
    this._log('info', ...msg)
  }
  async flush() { }
}
