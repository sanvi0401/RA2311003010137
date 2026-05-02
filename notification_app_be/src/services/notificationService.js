import { env } from '../config/env.js';
import { fetchEvaluationJson } from './evaluationHttp.js';
import { logBackend } from '../utils/logger.js';
import { buildPriorityInbox, normalizePriorityLimit } from '../domain/priorityInbox.js';

const knownTypes = new Map([
  ['placement', 'Placement'],
  ['event', 'Event'],
  ['result', 'Result']
]);

function firstDefined(source, keys) {
  for (const key of keys) {
    if (source?.[key] !== undefined && source?.[key] !== null) {
      return source[key];
    }
  }

  return undefined;
}

function toBoolean(value, fallback = false) {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', 'yes', '1', 'read'].includes(normalized)) {
      return true;
    }

    if (['false', 'no', '0', 'unread'].includes(normalized)) {
      return false;
    }
  }

  if (typeof value === 'number') {
    return value === 1;
  }

  return fallback;
}

function normalizeType(value) {
  const normalized = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return knownTypes.get(normalized) || 'Event';
}

function normalizeTimestamp(value) {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function extractNotifications(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.notifications)) {
    return payload.notifications;
  }

  if (Array.isArray(payload?.data?.notifications)) {
    return payload.data.notifications;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  return [];
}

export function normalizeNotification(rawNotification, index) {
  const type = normalizeType(
    firstDefined(rawNotification, ['type', 'notification_type', 'notificationType', 'category'])
  );

  const timestamp = normalizeTimestamp(
    firstDefined(rawNotification, [
      'createdAt',
      'created_at',
      'timestamp',
      'date',
      'time',
      'updatedAt',
      'updated_at'
    ])
  );

  const readValue = firstDefined(rawNotification, ['read', 'isRead', 'seen', 'isSeen']);
  const importantValue = firstDefined(rawNotification, [
    'important',
    'isImportant',
    'priority',
    'isPriority'
  ]);

  return {
    ...rawNotification,
    id: firstDefined(rawNotification, ['id', '_id', 'notificationId', 'notification_id']) || index,
    type,
    notification_type: type,
    title: firstDefined(rawNotification, ['title', 'subject', 'heading']) || 'Notification',
    message: firstDefined(rawNotification, ['message', 'body', 'description', 'content']) || '',
    timestamp,
    read: toBoolean(readValue, false),
    important: toBoolean(importantValue, false)
  };
}

export async function fetchNotifications() {
  const url = new URL(`${env.evaluationBaseUrl}/notifications`);

  await logBackend('info', 'service', 'Fetching notifications from evaluation API.');

  const payload = await fetchEvaluationJson(url);
  const notifications = extractNotifications(payload).map(normalizeNotification);

  await logBackend(
    'info',
    'service',
    `Fetched and normalized ${notifications.length} notifications.`
  );

  return notifications;
}

export async function fetchPriorityNotifications(limitValue = 10) {
  const limit = normalizePriorityLimit(limitValue);
  await logBackend('info', 'domain', `Building priority inbox with limit ${limit}.`);

  const notifications = await fetchNotifications();
  const priorityNotifications = buildPriorityInbox(notifications, limit);

  await logBackend(
    'info',
    'domain',
    `Priority inbox sorted successfully with ${priorityNotifications.length} notifications.`
  );

  return priorityNotifications;
}

