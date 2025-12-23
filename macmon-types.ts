/**
 * TypeScript types for the macmon `pipe` JSON output.
 * See https://github.com/vladkens/macmon for full output spec.
 */

export interface MacmonTemp {
  cpu_temp_avg: number; // Celsius
  gpu_temp_avg: number; // Celsius
}

export interface MacmonMemory {
  ram_total: number; // Bytes
  ram_usage: number; // Bytes
  swap_total: number; // Bytes
  swap_usage: number; // Bytes
}

/**
 * Usage tuple: [frequency_mhz, usage_percent]
 */
export type UsageTuple = [number, number];

export interface MacmonSample {
  timestamp: string; // ISO 8601
  temp: MacmonTemp;
  memory: MacmonMemory;
  ecpu_usage: UsageTuple; // Efficiency cores
  pcpu_usage: UsageTuple; // Performance cores
  gpu_usage: UsageTuple;
  cpu_power: number; // Watts
  gpu_power: number; // Watts
  ane_power: number; // Watts (Apple Neural Engine)
  all_power: number; // Watts (CPU + GPU + ANE)
  sys_power: number; // Watts (whole system estimate)
  ram_power: number; // Watts
  gpu_ram_power: number; // Watts
}
