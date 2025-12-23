import { spawn } from "child_process";
import { MacMetricsWriter } from "./influx";
import { config } from "./config";
import type { MacmonSample } from "./macmon-types";

const writer = new MacMetricsWriter();
let sampleCount = 0;

/**
 * Parse newline-delimited JSON from macmon stdout.
 * Handles partial lines by buffering.
 */
function createNdjsonParser(onSample: (sample: MacmonSample) => void) {
  let buffer = "";

  return (chunk: Buffer) => {
    buffer += chunk.toString();
    const lines = buffer.split("\n");
    // Keep last (possibly incomplete) line in buffer
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const sample: MacmonSample = JSON.parse(trimmed);
        onSample(sample);
      } catch (err) {
        console.error("Failed to parse macmon JSON:", err);
      }
    }
  };
}

async function shutdown() {
  console.log("\n⏳ Flushing remaining points...");
  try {
    await writer.close();
    console.log(`✅ Collector stopped. Total samples written: ${sampleCount}`);
  } catch (err) {
    console.error("Error during shutdown:", err);
  }
  process.exit(0);
}

function main() {
  console.log("🚀 Starting MacMetrics collector");
  console.log(`   InfluxDB: ${config.influx.url}`);
  console.log(`   Bucket:   ${config.influx.bucket}`);
  console.log(`   Interval: ${config.macmon.intervalMs}ms\n`);

  const macmon = spawn("macmon", [
    "pipe",
    "-i",
    String(config.macmon.intervalMs),
  ]);

  macmon.on("error", (err) => {
    console.error("❌ Failed to start macmon:", err.message);
    console.error("   Make sure macmon is installed: brew install macmon");
    process.exit(1);
  });

  const parser = createNdjsonParser((sample) => {
    writer.writeSample(sample);
    sampleCount++;
    if (sampleCount % 10 === 0) {
      console.log(`📊 Samples written: ${sampleCount}`);
    }
  });

  macmon.stdout.on("data", parser);

  macmon.stderr.on("data", (data: Buffer) => {
    console.error("macmon stderr:", data.toString());
  });

  macmon.on("close", (code) => {
    console.log(`macmon exited with code ${code}`);
    shutdown();
  });

  // Graceful shutdown on SIGINT / SIGTERM
  process.on("SIGINT", () => {
    macmon.kill("SIGTERM");
  });
  process.on("SIGTERM", () => {
    macmon.kill("SIGTERM");
  });
}

main();
