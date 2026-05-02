import { buildPriorityInbox, normalizePriorityLimit } from '../src/domain/priorityInbox.js';

const sampleNotifications = [
  {
    id: 1,
    type: 'Result',
    timestamp: '2026-04-25T10:00:00.000Z',
    read: false,
    important: false
  },
  {
    id: 2,
    type: 'Placement',
    timestamp: '2026-04-24T10:00:00.000Z',
    read: false,
    important: false
  },
  {
    id: 3,
    type: 'Event',
    timestamp: '2026-04-26T10:00:00.000Z',
    read: true,
    important: true
  },
  {
    id: 4,
    type: 'Placement',
    timestamp: '2026-04-27T10:00:00.000Z',
    read: false,
    important: false
  },
  {
    id: 5,
    type: 'Event',
    timestamp: '2026-04-23T10:00:00.000Z',
    read: true,
    important: false
  }
];

const orderedIds = buildPriorityInbox(sampleNotifications, 10).map((item) => item.id).join(',');

if (orderedIds !== '4,2,3,1') {
  process.stderr.write(`Priority order check failed. Received ${orderedIds}.\n`);
  process.exit(1);
}

if (normalizePriorityLimit(12) !== 10 || normalizePriorityLimit(15) !== 15) {
  process.stderr.write('Priority limit normalization check failed.\n');
  process.exit(1);
}

process.stdout.write('Priority algorithm check passed.\n');

