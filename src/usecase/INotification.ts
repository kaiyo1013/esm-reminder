export interface INotification {
  createAlarm(
    alarmName: string,
    delayInMinutes: number,
    periodInMinutes?: number,
  ): Promise<void>;
  createNotification(title: string, message: string): void;
}
