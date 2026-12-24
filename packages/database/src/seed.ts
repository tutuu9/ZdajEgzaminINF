import { db } from './index.js';
import { seedContent } from './seed-content.js';

seedContent().finally(() => db.$disconnect());
