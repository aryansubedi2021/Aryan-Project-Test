const { execSync } = require("child_process");

const port = process.argv[2] || "3000";

try {
  const output = execSync(`netstat -ano | findstr :${port} | findstr LISTENING`, {
    encoding: "utf8",
  });

  const pids = new Set();
  for (const line of output.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const pid = trimmed.split(/\s+/).pop();
    if (pid && /^\d+$/.test(pid)) pids.add(pid);
  }

  for (const pid of pids) {
    try {
      execSync(`taskkill /F /PID ${pid}`, { stdio: "ignore" });
      console.log(`Stopped process ${pid} on port ${port}`);
    } catch {
      // already gone
    }
  }

  if (pids.size === 0) {
    console.log(`No process found on port ${port}`);
  }
} catch {
  console.log(`Port ${port} is free`);
}
