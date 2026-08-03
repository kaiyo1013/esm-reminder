import { notificationData, StorageData } from "../domain/type";
import { IBrowserInfo } from "./IBrowserInfo";
import { IScheduleRepository } from "./IScheduleRepository";
import { IStorage } from "./IStorage";
import { getEmployeeIdFromToken } from "./utils";

export class StoreDataUsecase {
  private storage: IStorage;
  private scheduleRepository: IScheduleRepository;
  private browserInfo: IBrowserInfo;

  constructor(
    storage: IStorage,
    scheduleRepository: IScheduleRepository,
    browserInfo: IBrowserInfo,
  ) {
    this.storage = storage;
    this.scheduleRepository = scheduleRepository;
    this.browserInfo = browserInfo;
  }

  public async saveNotificationData(
    alarmName: string,
    notificationData: notificationData,
  ) {
    await this.storage.setItem({ [alarmName]: notificationData });
  }

  public async fetchNotificationData(alarmName: string) {
    // getItemはキーで包んだオブジェクト({ [alarmName]: value })を返すため、中身を取り出す
    const result = await this.storage.getItem<{
      [key: string]: notificationData;
    }>(alarmName);
    return result[alarmName];
  }

  /** chrome.storage.localにnotifyMin, userId, password, token, employeeId, fetchScheduleTimeを保存する */
  public async saveSettingData(
    notifyMin: number,
    userId: string,
    password: string,
    fetchScheduleTime: string,
  ) {
    // テナント名取得
    const url = await this.browserInfo.getCurrentUrl();
    const tenantId = url.split("/")[3]!;
    const domain = url.split("/")[2]!;

    // トークンを取得
    const token = await this.scheduleRepository.fetchToken(
      userId,
      password,
      tenantId,
      domain,
    );

    // 社員IDを取得
    const employeeId = getEmployeeIdFromToken(token);

    // notifyMin, userId, password, fetchScheduleTime, tenantId, domain, employeeIdをストレージに保存する
    await this.storage.setItem({
      notifyMin,
      userId,
      password,
      employeeId,
      fetchScheduleTime,
      tenantId,
      domain,
    });
  }

  /** chrome.storage.localから各設定情報を取り出す */
  public async fetchSettingData(): Promise<StorageData> {
    return await this.storage.getItem(
      "notifyMin",
      "userId",
      "password",
      "employeeId",
      "fetchScheduleTime",
      "tenantId",
      "domain",
    );
  }

  public async removeNotificationData(alarmName: string) {
    await this.storage.removeItem(alarmName);
  }
}
