import {
  fetchNotifications,
  fetchPriorityNotifications
} from '../services/notificationService.js';
import { normalizePriorityLimit } from '../domain/priorityInbox.js';
import { logBackend } from '../utils/logger.js';

const allowedTypes = new Set(['Placement', 'Event', 'Result']);

function normalizeTypeFilter(value) {
  if (!value) {
    return '';
  }

  const normalized = String(value).trim().toLowerCase();
  const matched = [...allowedTypes].find((type) => type.toLowerCase() === normalized);
  return matched || '';
}

function normalizePositiveNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function paginateNotifications(notifications, query) {
  const page = normalizePositiveNumber(query.page, 1);
  const limit = normalizePositiveNumber(query.limit, 20);
  const type = normalizeTypeFilter(query.notification_type);
  const filtered = type
    ? notifications.filter((notification) => notification.type === type)
    : notifications;
  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit);

  return {
    data,
    meta: {
      page,
      limit,
      notification_type: type || null,
      total: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / limit))
    }
  };
}

export async function getNotifications(request, response, next) {
  try {
    await logBackend('info', 'controller', 'Handling all notifications request.');
    const notifications = await fetchNotifications();
    const result = paginateNotifications(notifications, request.query);

    await logBackend(
      'info',
      'controller',
      `Returning ${result.data.length} notifications for current query.`
    );

    response.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getPriorityNotifications(request, response, next) {
  try {
    await logBackend('info', 'controller', 'Handling priority notifications request.');
    const limit = normalizePriorityLimit(request.query.limit);
    const priorityNotifications = await fetchPriorityNotifications(limit);

    response.status(200).json({
      data: priorityNotifications,
      meta: {
        limit,
        total: priorityNotifications.length
      }
    });
  } catch (error) {
    next(error);
  }
}
