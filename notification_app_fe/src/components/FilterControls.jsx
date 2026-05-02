import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import {
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';

const typeOptions = ['', 'Placement', 'Event', 'Result'];
const limitOptions = [10, 15, 20];

export default function FilterControls({
  notificationType,
  limit,
  page,
  totalPages,
  onTypeChange,
  onLimitChange,
  onPageChange
}) {
  return (
    <Paper elevation={0} className="filter-bar">
      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
        <FormControl size="small" className="filter-control">
          <InputLabel id="notification-type-label">Type</InputLabel>
          <Select
            labelId="notification-type-label"
            value={notificationType}
            label="Type"
            onChange={(event) => onTypeChange(event.target.value)}
          >
            {typeOptions.map((type) => (
              <MenuItem key={type || 'all'} value={type}>
                {type || 'All'}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" className="limit-control">
          <InputLabel id="limit-label">Limit</InputLabel>
          <Select
            labelId="limit-label"
            value={limit}
            label="Limit"
            onChange={(event) => onLimitChange(Number(event.target.value))}
          >
            {limitOptions.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Stack direction="row" spacing={0.75} alignItems="center" className="pagination-group">
          <Tooltip title="Previous page">
            <span>
              <IconButton
                aria-label="Previous page"
                size="small"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
              >
                <NavigateBeforeIcon />
              </IconButton>
            </span>
          </Tooltip>
          <Typography variant="body2">
            Page {page} of {totalPages}
          </Typography>
          <Tooltip title="Next page">
            <span>
              <IconButton
                aria-label="Next page"
                size="small"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
              >
                <NavigateNextIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Stack>
    </Paper>
  );
}

