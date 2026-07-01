import { io } from "socket.io-client";
import { API_BASE } from "../config";

export const createNotificationSocket = (token) =>
  io(API_BASE, {
    auth: { token },
    withCredentials: true,
    transports: ["websocket", "polling"],
  });
