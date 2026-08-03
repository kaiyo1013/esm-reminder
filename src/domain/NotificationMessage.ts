import { notificationData } from "./type";

export class NotificationMessage {
  constructor(private notificationData: notificationData) {}

  get title() {
    return "esm通知";
  }

  get body() {
    return `${this.notificationData.scheduleName}\n${
      this.notificationData.startDate
    }\n${this.notificationData.notifyMin}分前です`;
  }
}
