const durationPattern = /^(\d+)\s*(s|m|h|d)$/i;

const units = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

function parseDuration(input) {
  const match = durationPattern.exec(input.trim());

  if (!match) {
    return null;
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const milliseconds = amount * units[unit];

  if (!Number.isSafeInteger(milliseconds) || milliseconds <= 0) {
    return null;
  }

  return milliseconds;
}

function formatDiscordTimestamp(timestamp) {
  return `<t:${Math.floor(timestamp / 1000)}:R>`;
}

module.exports = {
  parseDuration,
  formatDiscordTimestamp,
};

