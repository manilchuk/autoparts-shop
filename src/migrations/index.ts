import * as migration_20261215_195015 from './20261215_195015';
import * as migration_20261222_161222 from './20261222_161222';

export const migrations = [
  {
    up: migration_20261215_195015.up,
    down: migration_20261215_195015.down,
    name: '20261215_195015',
  },
  {
    up: migration_20261222_161222.up,
    down: migration_20261222_161222.down,
    name: '20261222_161222'
  },
];
