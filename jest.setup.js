jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
// Tests run against the bundled AFAD sample so they never hit the network.
process.env.EXPO_PUBLIC_DATA_SOURCE = 'sample';
