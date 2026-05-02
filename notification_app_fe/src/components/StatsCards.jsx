import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import GroupsIcon from '@mui/icons-material/Groups';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import { Paper, Stack, Typography } from '@mui/material';

const statConfig = [
  {
    key: 'total',
    label: 'Total',
    icon: NotificationsActiveIcon
  },
  {
    key: 'Placement',
    label: 'Placement',
    icon: GroupsIcon
  },
  {
    key: 'Event',
    label: 'Event',
    icon: EventAvailableIcon
  },
  {
    key: 'Result',
    label: 'Result',
    icon: AssignmentTurnedInIcon
  }
];

export default function StatsCards({ notifications, totalCount }) {
  const counts = notifications.reduce(
    (accumulator, notification) => ({
      ...accumulator,
      [notification.type]: (accumulator[notification.type] || 0) + 1
    }),
    {}
  );

  return (
    <section className="stats-grid" aria-label="Notification statistics">
      {statConfig.map(({ key, label, icon: Icon }) => (
        <Paper elevation={0} className="stat-card" key={key}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <span className="stat-icon">
              <Icon aria-hidden="true" />
            </span>
            <span>
              <Typography variant="caption">{label}</Typography>
              <Typography variant="h2">
                {key === 'total' ? totalCount : counts[key] || 0}
              </Typography>
            </span>
          </Stack>
        </Paper>
      ))}
    </section>
  );
}

