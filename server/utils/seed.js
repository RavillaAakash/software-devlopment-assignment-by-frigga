import env from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import Task from '../models/Task.js';

const dayFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const sampleTasks = [
  {
    title: 'Fix login redirect loop on expired session',
    description:
      'Users with expired session cookies hit an infinite redirect between /dashboard and /login. Clear stale state and redirect once with a helpful message.',
    status: 'In Progress',
    priority: 'High',
    dueDate: dayFromNow(2),
  },
  {
    title: 'Add pagination support to GET /api/tasks',
    description:
      'Support page and limit query parameters with total count metadata so large task backlogs load quickly.',
    status: 'To Do',
    priority: 'Medium',
    dueDate: dayFromNow(7),
  },
  {
    title: 'Create MongoDB compound index for task filters',
    description:
      'Benchmark filtering by status + priority and add supporting indexes in the Mongoose Task schema.',
    status: 'Completed',
    priority: 'High',
    dueDate: dayFromNow(-3),
  },
  {
    title: 'Improve mobile sidebar drawer keyboard focus trap',
    description:
      'Ensure pressing Escape closes the mobile navigation drawer and returns focus cleanly to the hamburger button.',
    status: 'To Do',
    priority: 'Medium',
    dueDate: dayFromNow(5),
  },
  {
    title: 'Fix date picker timezone offset bug',
    description:
      'Due dates entered as YYYY-MM-DD shift by one day in negative UTC timezones. Normalize formatting using UTC date parts.',
    status: 'In Progress',
    priority: 'High',
    dueDate: dayFromNow(1),
  },
  {
    title: 'Update README API documentation examples',
    description:
      'Include real curl examples and JSON response samples for every REST endpoint and error case.',
    status: 'Completed',
    priority: 'Low',
    dueDate: dayFromNow(-1),
  },
  {
    title: 'Add debounced search input to Tasks page',
    description:
      'Wait 300ms after typing before querying GET /api/tasks?search= to reduce unnecessary API requests.',
    status: 'Completed',
    priority: 'Medium',
    dueDate: dayFromNow(-2),
  },
  {
    title: 'Investigate intermittent CORS preflight error',
    description:
      'Verify allowed origins and headers when running the Vite dev server on 127.0.0.1 vs localhost.',
    status: 'To Do',
    priority: 'Low',
    dueDate: dayFromNow(10),
  },
];

const seedDatabase = async () => {
  try {
    await connectDB(env.mongoUri);
    const existingCount = await Task.countDocuments();

    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} task(s). Skipping seed to avoid duplicates.`);
      return;
    }

    await Task.insertMany(sampleTasks);
    console.log(`Seeded ${sampleTasks.length} sample tasks into DevTrack.`);
  } catch (err) {
    console.error('Failed to seed database:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
};

seedDatabase();
