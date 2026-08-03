import { INotification } from "../usecase/INotification";

export class ChromeNotification implements INotification {
  public async createAlarm(
    alarmName: string,
    delayInMinutes: number,
    periodInMinutes?: number,
  ) {
    await chrome.alarms.create(alarmName, {
      delayInMinutes: delayInMinutes,
      periodInMinutes: periodInMinutes,
    });
  }

  public createNotification(title: string, message: string) {
    const option: chrome.notifications.NotificationOptions = {
      type: "basic",
      title,
      message,
      iconUrl: "esm.png",
    };
    // @ts-ignore
    chrome.notifications.create("notification", option);
  }
}
