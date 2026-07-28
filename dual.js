/**
* Let's you easily log to multiple loggers at the same time. 
*/
export class DualLogger {
  constructor(loggers) {
    this.loggers = loggers
  }

  log(...params) {
    for (let l of this.loggers) {
      if (typeof l.log === 'function') {
        l.log(...params)
      }
    }
  }

  warn(...params) {
    for (let l of this.loggers) {
      if (typeof l.warn === 'function') {
        l.warn(...params)
      } else if (typeof l.log === 'function') {
        l.log(...params)
      }
    }
  }

  error(...params) {
    for (let l of this.loggers) {
      if (typeof l.error === 'function') {
        l.error(...params)
      } else if (typeof l.log === 'function') {
        l.log(...params)
      }
    }
  }

  info(...params) {
    for (let l of this.loggers) {
      if (typeof l.info === 'function') {
        l.info(...params)
      } else if (typeof l.log === 'function') {
        l.log(...params)
      }
    }
  }

  async flush() {
    for (let l of this.loggers) {
      if (typeof l.flush === 'function') {
        await l.flush()
      }
    }
  }

}
