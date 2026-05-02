const typeRank = new Map([
  ['Placement', 0],
  ['Event', 1],
  ['Result', 2]
]);

const allowedLimits = new Set([10, 15, 20]);

function timestampValue(notification) {
  const date = new Date(notification.timestamp || notification.createdAt || notification.date || 0);
  const time = date.getTime();
  return Number.isNaN(time) ? 0 : time;
}

function priorityRank(notification) {
  return typeRank.get(notification.type) ?? Number.MAX_SAFE_INTEGER;
}

function isUnreadOrImportant(notification) {
  return notification.read === false || notification.important === true;
}

export function normalizePriorityLimit(value) {
  const limit = Number(value || 10);
  return allowedLimits.has(limit) ? limit : 10;
}

export function comparePriorityNotifications(left, right) {
  const rankDifference = priorityRank(left) - priorityRank(right);

  if (rankDifference !== 0) {
    return rankDifference;
  }

  return timestampValue(right) - timestampValue(left);
}

export function buildPriorityInbox(notifications, limitValue = 10) {
  const limit = normalizePriorityLimit(limitValue);

  return [...notifications]
    .filter(isUnreadOrImportant)
    .sort(comparePriorityNotifications)
    .slice(0, limit);
}

