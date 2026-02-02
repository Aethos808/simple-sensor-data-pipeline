import { transformLidarData } from './transform';

const sampleRawData = [
  {
    timestamp: '2024-01-15T14:32:01.123Z',
    latitude: '42.3601',
    longitude: '-71.0589',
    elevation: '15.7',
    range: '12.45',
    intensity: '0.87',
    class: 'vegetation',
    r: '245',
    g: '201',
    b: '178',
    scanAngle: '15.3',
    returnNumber: '1',
    gpsQuality: '4',
  },
  {
    timestamp: '1705329121123',
    latitude: '-33.8688',
    longitude: '151.2093',
    elevation: '52.1',
    range: '8.32',
    intensity: '0.45',
    class: '1',
    scanAngle: '',
    returnNumber: '',
    gpsQuality: '',
  },
  {
    timestamp: 'not-a-date',
    latitude: '999',
    longitude: '-71.0589',
    elevation: '15.7',
    range: '-5',
    intensity: '1.5',
  },
];

const result = transformLidarData({ rawData: sampleRawData });

console.log('=== Raw Input ===');
console.log(JSON.stringify(sampleRawData, null, 2));

console.log('\n=== Clean Points ===');
console.log(JSON.stringify(result.points, null, 2));

console.log('\n=== Errors ===');
console.log(JSON.stringify(result.errors, null, 2));

console.log('\n=== Stats ===');
console.log(result.stats);
