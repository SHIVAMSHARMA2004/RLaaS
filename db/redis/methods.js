import client from "../redis/index.js";

const DEFAULT_TOTAL = 5;
const DEFAULT_TTL_SECONDS = 60;

const makeKey = (user, resource) => `${user}:${resource}`;

export const get_quota = async (user, resource) => {
  const key = makeKey(user, resource);

  try {
    const data = await client.hGetAll(key);

    if (Object.keys(data).length === 0)
      return {
        total_allowed: DEFAULT_TOTAL,
        remaining: DEFAULT_TOTAL,
        reset_time: null,
      };

    return {
      total_allowed: data.total_allowed
        ? parseInt(data.total_allowed, 10)
        : null,
      remaining: data.remaining ? parseInt(data.remaining, 10) : null,
      reset_time: data.reset_time || null,
    };
  } catch (err) {
    console.error("Error fetching quota from Redis:", err);
    throw err;
  }
};

export const check_and_consume_quota = async (user, resource) => {
  const key = makeKey(user, resource);

  const lua = `
    -- Check if key exists
    local exists = redis.call('EXISTS', KEYS[1])

    -- If key doesn't exist, create it
    if exists == 0 then
      redis.call('HSET', KEYS[1], 'total_allowed', ARGV[1], 'remaining', ARGV[1])
      redis.call('HSET', KEYS[1], 'reset_time', ARGV[2])
      -- Set TTL of 60 seconds
      redis.call('EXPIRE', KEYS[1], 60)
      return {tostring(ARGV[1] - 1), ARGV[2], '1'} -- 1 means newly created
    end

    -- Key exists, check quota
    local rem = tonumber(redis.call('HGET', KEYS[1], 'remaining'))
    local reset_time = redis.call('HGET', KEYS[1], 'reset_time')

    -- If no remaining quota
    if rem <= 0 then
      return {'-1', reset_time, '0'}
    end

    -- Decrement and return new value
    local new = redis.call('HINCRBY', KEYS[1], 'remaining', -1)
    return {tostring(new), reset_time, '0'}
  `;

  const reset_time = new Date(
    Date.now() + DEFAULT_TTL_SECONDS * 1000
  ).toISOString();
  const result = await client.eval(lua, {
    keys: [key],
    arguments: [DEFAULT_TOTAL.toString(), reset_time],
  });

  const [remaining, reset] = result;
  const remainingCount = parseInt(remaining, 10);

  if (remainingCount <= 0) {
    return {
      allowed: false,
      remaining: 0,
      reset_time: reset,
    };
  }

  return {
    allowed: true,
    remaining: remainingCount,
    reset_time: reset,
  };
};
