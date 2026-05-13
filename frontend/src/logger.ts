import pino from "pino";

const logger = pino({
  browser: { asObject: true },
  level: import.meta.env.DEV ? "debug" : "warn",
});

export default logger;
