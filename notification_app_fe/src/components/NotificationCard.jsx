import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CircleIcon from '@mui/icons-material/Circle';
import { Box, Chip, Paper, Stack, Typography } from '@mui/material';

function formatDate(value) {
  if (!value) {
    return 'Date unavailable';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date);
}

export default function NotificationCard({ notification }) {
  const isUnread = notification.read === false;

  return (
    <Paper
      elevation={0}
      className={`notification-card ${isUnread ? 'notification-card-unread' : ''}`}
    >
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1} alignItems="center" minWidth={0}>
            {isUnread ? <CircleIcon className="unread-dot" aria-hidden="true" /> : null}
            <Typography variant="h3" className="notification-title" noWrap>
              {notification.title}
            </Typography>
          </Stack>
          <Chip label={notification.type} size="small" className={`type-chip type-${notification.type}`} />
        </Stack>

        <Typography variant="body2" className="notification-message">
          {notification.message || 'No additional details were provided.'}
        </Typography>

        <Box className="notification-meta">
          <AccessTimeIcon aria-hidden="true" />
          <Typography variant="caption">{formatDate(notification.timestamp)}</Typography>
          <Chip
            label={isUnread ? 'Unread' : 'Read'}
            size="small"
            variant={isUnread ? 'filled' : 'outlined'}
            className={isUnread ? 'status-unread' : 'status-read'}
          />
        </Box>
      </Stack>
    </Paper>
  );
}

