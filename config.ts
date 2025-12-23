/**
 * Hardcoded InfluxDB connection config based on docker-compose.yml defaults.
 * Bucket "mac" must be created manually in InfluxDB UI before running the collector.
 */
export const config = {
  influx: {
    url: "http://localhost:8086",
    org: "hopp",
    token: "hopp-admin-token-change-me",
    bucket: "hopp",
  },
  macmon: {
    /** Update interval in milliseconds */
    intervalMs: 1000,
  },
};
