import { NotificationDelay } from "../domain/NotificationDelay";
import { NotificationMessage } from "../domain/NotificationMessage";
import { notificationData } from "../domain/type";
import { INotification } from "./INotification";
import { IScheduleRepository } from "./IScheduleRepository";
import { StoreDataUsecase } from "./StoreDataUsecase";

export const ALARM_NAMES = {
  FETCH_SCHEDULE: "fetchSchedule",
  SHOW_NOTIFICATION: "showNotification",
};

export class NotificationUsecase {
  private scheduleRepository: IScheduleRepository;
  private notification: INotification;
  private storeDataUsecase: StoreDataUsecase;
  private notificationDelay: NotificationDelay;

  constructor(
    scheduleRepository: IScheduleRepository,
    notification: INotification,
    storeDataUsecase: StoreDataUsecase,
  ) {
    this.scheduleRepository = scheduleRepository;
    this.notification = notification;
    this.storeDataUsecase = storeDataUsecase;
    this.notificationDelay = new NotificationDelay();
  }

  /** 毎日指定した時刻に当日のスケジュールを取得し、その日の通知を作成する */
  public async setupNotification(): Promise<void> {
    const now = new Date();
    const { fetchScheduleTime } =
      await this.storeDataUsecase.fetchSettingData();
    const scheduledTime = this.notificationDelay.getScheduledTime(
      fetchScheduleTime,
      now,
    );

    const delayTimeInMinute =
      this.notificationDelay.calculateFetchScheduleDelayMin(scheduledTime, now);

    const oneDayInMinutes = 24 * 60;

    // 初回自動実行処理が走った後は、24時間おきに自動実行される
    this.notification.createAlarm(
      ALARM_NAMES.FETCH_SCHEDULE,
      delayTimeInMinute,
      oneDayInMinutes,
    );
  }

  /** 当日のスケジュールの通知を表示するアラームを作成する */
  public async createDailyNotificationAlarm(): Promise<void> {
    const scheduleData = await this.fetchSchedules();
    if (!scheduleData.length) return;

    const now = new Date();

    // スケジュールを取得した時刻と、各スケジュールを通知する時刻の間の、それぞれの差分の分数を取得
    const showNotificationData = scheduleData
      .map((e) => {
        const scheduledTime = this.notificationDelay.getScheduledTime(
          e.startDate,
          now,
        );
        const delayTimeMin = this.notificationDelay.calculateAlarmDelayMin(
          scheduledTime,
          now,
          e.notifyMin,
        );
        return {
          scheduledTime,
          delayTime: delayTimeMin,
          scheduleName: e.scheduleName,
          startDate: e.startDate,
          notifyMin: e.notifyMin,
        };
      })
      .filter((e) =>
        //スケジュールを取得した時刻より通知する時刻の方が早かったら除外する
        this.notificationDelay.isLaterScheduledTimeThanNow(
          e.scheduledTime,
          now,
        ),
      );

    for (const [i, e] of showNotificationData.entries()) {
      const alarmName = `${ALARM_NAMES.SHOW_NOTIFICATION}-${i}`;
      await this.storeDataUsecase.saveNotificationData(alarmName, e);
      await this.notification.createAlarm(alarmName, e.delayTime);
    }
  }

  public async showNotification(alarmName: string) {
    const notificationContent =
      await this.storeDataUsecase.fetchNotificationData(alarmName);
    const notificationMessage = new NotificationMessage(notificationContent);
    this.notification.createNotification(
      notificationMessage.title,
      notificationMessage.body,
    );
    this.storeDataUsecase.removeNotificationData(alarmName);
  }

  private async fetchSchedules(): Promise<notificationData[]> {
    const { userId, password, tenantId, domain, notifyMin } =
      await this.storeDataUsecase.fetchSettingData();

    // トークンを取得
    const token = await this.scheduleRepository.fetchToken(
      userId,
      password,
      tenantId,
      domain,
    );

    // スケジュールを取得
    const data = await this.scheduleRepository.fetchSchedules(token, domain);
    const schedules: Record<string, any>[] = (data as any).result[0].schedules;
    const formattedSchedules = schedules.map((e) => {
      return {
        scheduleName: e["schedule.subject"],
        startDate: e["schedule.startDate"],
        notifyMin: notifyMin,
      };
    });
    return formattedSchedules;
  }
}
