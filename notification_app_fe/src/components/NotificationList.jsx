import { Alert, CircularProgress, Stack, Typography } from '@mui/material';
import NotificationCard from './NotificationCard.jsx';

export default function NotificationList({ title, notifications, loading, error, onMarkRead }) {
  if (loading) {
    return (
      <section className="panel-section">
        <Typography variant="h2">{title}</Typography>
        <div className="center-state">
          <CircularProgress size={28} />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel-section">
        <Typography variant="h2">{title}</Typography>
        <Alert severity="error">{error}</Alert>
      </section>
    );
  }

  return (
    <section className="panel-section">
      <Typography variant="h2">{title}</Typography>
      {notifications.length === 0 ? (
        <Alert severity="info">No notifications matched the current view.</Alert>
      ) : (
        <Stack spacing={1.5}>
          {notifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onMarkRead={onMarkRead}
            />
          ))}
        </Stack>
      )}
    </section>
  );
}
