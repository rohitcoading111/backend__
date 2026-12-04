import { EgressClient } from "livekit-server-sdk";
import config from "./config.js";

const liveKitHost = config.LIVEKIT_URL
  .replace(/^wss:/, "https:")
  .replace(/^ws:/, "http:");

const egressClient = new EgressClient(
  liveKitHost,
  config.LIVEKIT_API_KEY,
  config.LIVEKIT_API_SECRET
);

export default egressClient;