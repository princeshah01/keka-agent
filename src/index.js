const cron = require("node-cron");
const { markAttendance } = require("./apis");

let skipToday = false;

cron.schedule("20 9 * * 1-5", async () => {
  await markAttendance("Clock In");
});

cron.schedule("30 19 * * 1-5", async () => {
  await markAttendance("Clock Out");
  
});

console.log("attendance agent started");
