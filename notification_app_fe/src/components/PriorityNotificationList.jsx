import StarsIcon from '@mui/icons-material/Stars';
import { Alert, CircularProgress, Stack, Typography } from '@mui/material';
import NotificationCard from './NotificationCard.jsx';

export default function PriorityNotificationList({ notifications, loading, error, onMarkRead }) {
  return (
    <aside className="priority-panel" aria-label="Priority notifications">
      <Stack direction="row" spacing={1} alignItems="center" className="priority-heading">
        <StarsIcon aria-hidden="true" />
        <Typography variant="h2">Priority Inbox</Typography>
      </Stack>

      {loading ? (
        <div className="center-state priority-state">
          <CircularProgress size={26} />
        </div>
      ) : null}

      {!loading && error ? <Alert severity="error">{error}</Alert> : null}

      {!loading && !error && notifications.length === 0 ? (
        <Alert severity="info">No unread or important priority notifications.</Alert>
      ) : null}

      {!loading && !error && notifications.length > 0 ? (
        <Stack spacing={1.25}>
          {notifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onMarkRead={onMarkRead}
            />
          ))}
        </Stack>
      ) : null}
    </aside>
  );
}
