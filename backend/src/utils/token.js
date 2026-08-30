import crypto from "crypto";
export const publicToken = () => crypto.randomBytes(24).toString("hex");
