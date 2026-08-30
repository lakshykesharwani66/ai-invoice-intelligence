import Notification from "../models/Notification.js";
export async function notify(companyId, title, message, options={}) {
  return Notification.create({companyId,title,message,...options});
}
