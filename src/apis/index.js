const axios = require("axios");
const fs = require("fs");
const dotenv = require("dotenv");

dotenv.config({ path: process.cwd() + "/.env" });

const TOKEN_URL = process.env.TOKEN_URL;
const CLIENT_ID = process.env.CLIENT_ID;

let tokens = {};

if (fs.existsSync("tokens.json")) {
    tokens = JSON.parse(fs.readFileSync("tokens.json", "utf8"));
}

async function refreshToken() {
    const res = await axios.post(
        TOKEN_URL,
        new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: tokens.refresh_token || process.env.REFRESH_TOKEN,
            client_id: CLIENT_ID,
            scope: "openid offline_access kekahr.api hiro.api"
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    tokens = {
        ...res.data,
        expires_at: Date.now() + res.data.expires_in * 1000,
    };
    fs.writeFileSync("tokens.json", JSON.stringify(tokens, null, 2));
    return tokens.access_token;
}

async function getToken() {
    if (tokens.access_token && Date.now() < tokens.expires_at) {
        return tokens.access_token;
    }
    return await refreshToken();
}

async function markAttendance(requestType) {
    try{
        const token = await getToken();
        timestamp = new Date().toISOString();
        const res = await axios.post("https://idsil.keka.com/k/attendance/api/mytime/attendance/webclockin",
            {
                timestamp: timestamp,
                attendanceLogSource: 1,
                locationAddress: null,
                manualClockinType: 1,
                note: "",
                originalPunchStatus: 0
            }
            , {
                headers: { Authorization: `Bearer ${token}` },
            });
            console.log(requestType+" :", new Date().toLocaleString(), res.data);
        }catch(err){
            console.log(`Failed to do ${requestType} due to ${err.message}`)
        }
}


module.exports = { markAttendance };
