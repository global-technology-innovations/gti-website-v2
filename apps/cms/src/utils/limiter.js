'use strict';

/** Лічильник у пам'яті: CMS працює в одному екземплярі. */
const createLimiter = ({ max, windowMs, now = Date.now }) => {
  const hits = new Map();

  return (key) => {
    const time = now();

    if (hits.size > 10000) {
      for (const [other, times] of hits) {
        if (times.at(-1) <= time - windowMs) hits.delete(other);
      }
    }

    const recent = (hits.get(key) ?? []).filter((hit) => hit > time - windowMs);
    const allowed = recent.length < max;
    if (allowed) recent.push(time);
    hits.set(key, recent);
    return allowed;
  };
};

module.exports = { createLimiter };
