import AccessTimeIcon from '@mui/icons-material/AccessTime';
import DoneIcon from '@mui/icons-material/Done';
import CircleIcon from '@mui/icons-material/Circle';
import { Box, Chip, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';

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

export default function NotificationCard({ notification, onMarkRead }) {
  const isUnread = notification.read === false;

  return (
    <Paper
      elevation={0}
      className={`notification-card ${isUnread ? 'notification-card-unread' : ''}`}
    >
      <Stack spacing={1.5}>
        <Stack
          direction="row"
          spacing={1}
          alignItems="flex-start"
          justifyContent="space-between"
          className="notification-card-heading"
        >
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            minWidth={0}
            className="notification-card-title-row"
          >
            {isUnread ? <CircleIcon className="unread-dot" aria-hidden="true" /> : null}
            <Typography variant="h3" className="notification-title" noWrap>
              {notification.title}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={0.75} alignItems="center" className="notification-actions">
            <Chip
              label={notification.type}
              size="small"
              className={`type-chip type-${notification.type}`}
            />
            {isUnread && onMarkRead ? (
              <Tooltip title="Mark as read">
                <IconButton
                  aria-label="Mark notification as read"
                  size="small"
                  className="mark-read-button"
                  onClick={() => onMarkRead(notification.id)}
                >
                  <DoneIcon />
                </IconButton>
              </Tooltip>
            ) : null}
          </Stack>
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
