import { InfluxDB, Point } from "@influxdata/influxdb-client";
import { hostname } from "os";
import { config } from "./config";
import type { MacmonSample } from "./macmon-types";

export class MacMetricsWriter {
  private writeApi;
  private host: string;

  constructor() {
    const client = new InfluxDB({
      url: config.influx.url,
      token: config.influx.token,
    });
    this.writeApi = client.getWriteApi(
      config.influx.org,
      config.influx.bucket,
      "ns",
      { flushInterval: 1000 } // Flush every 1 second
    );
    this.writeApi.useDefaultTags({ source: "macmon" });
    this.host = hostname();
  }

  /**
   * Write a single macmon sample to InfluxDB.
   */
  writeSample(sample: MacmonSample): void {
    const ts = new Date(sample.timestamp);

    const point = new Point("macmon_metrics")
      .tag("host", this.host)
      // Temperatures
      .floatField("cpu_temp_avg_c", sample.temp.cpu_temp_avg)
      .floatField("gpu_temp_avg_c", sample.temp.gpu_temp_avg)
      // Memory
      .intField("ram_total_bytes", sample.memory.ram_total)
      .intField("ram_usage_bytes", sample.memory.ram_usage)
      .intField("swap_total_bytes", sample.memory.swap_total)
      .intField("swap_usage_bytes", sample.memory.swap_usage)
      // CPU usage (efficiency cores)
      .floatField("ecpu_freq_mhz", sample.ecpu_usage[0])
      .floatField("ecpu_usage_pct", sample.ecpu_usage[1] * 100)
      // CPU usage (performance cores)
      .floatField("pcpu_freq_mhz", sample.pcpu_usage[0])
      .floatField("pcpu_usage_pct", sample.pcpu_usage[1] * 100)
      // GPU usage
      .floatField("gpu_freq_mhz", sample.gpu_usage[0])
      .floatField("gpu_usage_pct", sample.gpu_usage[1] * 100)
      // Power
      .floatField("cpu_power_w", sample.cpu_power)
      .floatField("gpu_power_w", sample.gpu_power)
      .floatField("ane_power_w", sample.ane_power)
      .floatField("all_power_w", sample.all_power)
      .floatField("sys_power_w", sample.sys_power)
      .floatField("ram_power_w", sample.ram_power)
      .floatField("gpu_ram_power_w", sample.gpu_ram_power)
      .timestamp(ts);

    this.writeApi.writePoint(point);
  }

  async flush(): Promise<void> {
    await this.writeApi.flush();
  }

  async close(): Promise<void> {
    await this.writeApi.close();
  }
}
