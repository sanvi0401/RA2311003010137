import { useEffect, useMemo, useState } from 'react';
import { Container, Stack, Typography } from '@mui/material';
import NotificationList from '../components/NotificationList.jsx';
import PriorityNotificationList from '../components/PriorityNotificationList.jsx';
import StatsCards from '../components/StatsCards.jsx';
import { fetchNotifications, fetchPriorityNotifications } from '../api/notificationsApi.js';
import { logFrontend } from '../utils/logger.js';

export default function DashboardPage() {
  const [notifications, setNotifications] = useState([]);
  const [priorityNotifications, setPriorityNotifications] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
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
          fetchNotifications({ page: 1, limit: 20 }),
          fetchPriorityNotifications(10)
        ]);

        if (!active) {
          return;
        }

        setNotifications(response.data || []);
        setPriorityNotifications(priorityResponse.data || []);
        setTotalCount(response.meta?.total || response.data?.length || 0);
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
  }, []);

  const sortedNotifications = useMemo(
    () =>
      [...notifications].sort((left, right) => {
        const leftTime = new Date(left.timestamp || 0).getTime();
        const rightTime = new Date(right.timestamp || 0).getTime();
        return rightTime - leftTime;
      }),
    [notifications]
  );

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

          <section className="dashboard-grid">
            <NotificationList
              title="All Notifications"
              notifications={sortedNotifications}
              loading={loading}
              error={error}
            />
            <PriorityNotificationList
              notifications={priorityNotifications}
              loading={loading}
              error={error}
            />
          </section>
        </Stack>
      </Container>
    </main>
  );
}
