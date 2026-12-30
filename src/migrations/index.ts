import * as migration_20261215_195015 from './20261215_195015';
import * as migration_20261222_161222 from './20261222_161222';
import * as migration_20261226_194054 from './20261226_194054';
import * as migration_20261229_201029 from './20261229_201029';
import * as migration_20261230_191018 from './20261230_191018';

export const migrations = [
  {
    up: migration_20261215_195015.up,
    down: migration_20261215_195015.down,
    name: '20261215_195015',
  },
  {
    up: migration_20261222_161222.up,
    down: migration_20261222_161222.down,
    name: '20261222_161222',
  },
  {
    up: migration_20261226_194054.up,
    down: migration_20261226_194054.down,
    name: '20261226_194054',
  },
  {
    up: migration_20261229_201029.up,
    down: migration_20261229_201029.down,
    name: '20261229_201029',
  },
  {
    up: migration_20261230_191018.up,
    down: migration_20261230_191018.down,
    name: '20261230_191018'
  },
];
