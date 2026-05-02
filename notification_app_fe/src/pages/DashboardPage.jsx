import { useEffect, useMemo, useState } from 'react';
import { Container, Stack, Typography } from '@mui/material';
import FilterControls from '../components/FilterControls.jsx';
import NotificationList from '../components/NotificationList.jsx';
import PriorityNotificationList from '../components/PriorityNotificationList.jsx';
import StatsCards from '../components/StatsCards.jsx';
import { fetchNotifications, fetchPriorityNotifications } from '../api/notificationsApi.js';
import { logFrontend } from '../utils/logger.js';

const validTypes = new Set(['Placement', 'Event', 'Result']);
const validLimits = new Set([10, 15, 20]);

function readInitialQuery() {
  const params = new URLSearchParams(window.location.search);
  const limit = Number(params.get('limit') || 20);
  const page = Number(params.get('page') || 1);
  const notificationType = params.get('notification_type') || '';

  return {
    limit: validLimits.has(limit) ? limit : 20,
    page: Number.isInteger(page) && page > 0 ? page : 1,
    notificationType: validTypes.has(notificationType) ? notificationType : ''
  };
}

function readStoredIds() {
  try {
    return new Set(JSON.parse(window.localStorage.getItem('READ_NOTIFICATION_IDS') || '[]'));
  } catch {
    return new Set();
  }
}

export default function DashboardPage() {
  const initialQuery = useMemo(readInitialQuery, []);
  const [notifications, setNotifications] = useState([]);
  const [priorityNotifications, setPriorityNotifications] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(initialQuery.limit);
  const [page, setPage] = useState(initialQuery.page);
  const [notificationType, setNotificationType] = useState(initialQuery.notificationType);
  const [readIds, setReadIds] = useState(readStoredIds);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadNotifications() {
      await logFrontend('info', 'page', 'Dashboard page loaded.');

      try {
        setLoading(true);
        setError('');
        const [response, priorityResponse] = await Promise.all([
          fetchNotifications({
            page,
            limit,
            notification_type: notificationType
          }),
          fetchPriorityNotifications(limit)
        ]);

        if (!active) {
          return;
        }

        setNotifications(response.data || []);
        setPriorityNotifications(priorityResponse.data || []);
        setTotalCount(response.meta?.total || response.data?.length || 0);
        setTotalPages(response.meta?.totalPages || 1);
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'Unable to load notifications.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadNotifications();

    return () => {
      active = false;
    };
  }, [limit, notificationType, page]);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set('limit', String(limit));
    params.set('page', String(page));

    if (notificationType) {
      params.set('notification_type', notificationType);
    }

    window.history.replaceState(null, '', `?${params.toString()}`);
  }, [limit, notificationType, page]);

  const applyReadState = (notification) => ({
    ...notification,
    read: readIds.has(String(notification.id)) ? true : notification.read
  });

  const sortedNotifications = useMemo(
    () =>
      [...notifications].map(applyReadState).sort((left, right) => {
        const leftTime = new Date(left.timestamp || 0).getTime();
        const rightTime = new Date(right.timestamp || 0).getTime();
        return rightTime - leftTime;
      }),
    [notifications, readIds]
  );

  const priorityWithReadState = useMemo(
    () => priorityNotifications.map(applyReadState),
    [priorityNotifications, readIds]
  );

  async function handleTypeChange(nextType) {
    setNotificationType(nextType);
    setPage(1);
    await logFrontend('info', 'state', `Notification type filter changed to ${nextType || 'All'}.`);
  }

  async function handleLimitChange(nextLimit) {
    setLimit(nextLimit);
    setPage(1);
    await logFrontend('info', 'state', `Notification limit changed to ${nextLimit}.`);
  }

  async function handlePageChange(nextPage) {
    setPage(nextPage);
    await logFrontend('info', 'state', `Notification page changed to ${nextPage}.`);
  }

  async function handleMarkRead(notificationId) {
    const nextReadIds = new Set(readIds);
    nextReadIds.add(String(notificationId));
    setReadIds(nextReadIds);
    window.localStorage.setItem('READ_NOTIFICATION_IDS', JSON.stringify([...nextReadIds]));
    await logFrontend('info', 'state', 'Notification marked as read locally.');
  }

  return (
    <main className="app-shell dashboard-surface">
      <Container maxWidth="xl" className="dashboard-container">
        <Stack spacing={3}>
          <header className="dashboard-header">
            <Typography variant="overline">Campus Desk</Typography>
            <Typography variant="h1">Notification Dashboard</Typography>
            <Typography variant="body1">
              Track placement, event, and result updates from one focused inbox.
            </Typography>
          </header>

          <StatsCards notifications={notifications} totalCount={totalCount} />

          <FilterControls
            notificationType={notificationType}
            limit={limit}
            page={page}
            totalPages={totalPages}
            onTypeChange={handleTypeChange}
            onLimitChange={handleLimitChange}
            onPageChange={handlePageChange}
          />

          <section className="dashboard-grid">
            <NotificationList
              title="All Notifications"
              notifications={sortedNotifications}
              loading={loading}
              error={error}
              onMarkRead={handleMarkRead}
            />
            <PriorityNotificationList
              notifications={priorityWithReadState}
              loading={loading}
              error={error}
              onMarkRead={handleMarkRead}
            />
          </section>
        </Stack>
      </Container>
    </main>
  );
}
