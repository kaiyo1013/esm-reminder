export class NotificationDelay {
  /**
   * 現在時刻から指定したスケジュール取得時刻まで何分空いているかを計算する
   */
  public calculateFetchScheduleDelayMin(scheduledTime: Date, now: Date) {
    const scheduledTimeCopy = new Date(scheduledTime);
    // もし指定した時刻が現在時刻を過ぎていたら明日取得するようにする
    if (scheduledTimeCopy <= now) {
      scheduledTimeCopy.setDate(scheduledTimeCopy.getDate() + 1);
    }

    const delayTimeInMinute =
      (scheduledTimeCopy.getTime() - now.getTime()) / (1000 * 60);

    return delayTimeInMinute;
  }

  /**
   * 現在時刻から何分後に通知を発火させるかを計算する
   */
  public calculateAlarmDelayMin(
    scheduledTime: Date,
    now: Date,
    notifyMin: number,
  ) {
    return (scheduledTime.getTime() - now.getTime()) / (1000 * 60) - notifyMin;
  }

  /**
   * 現在時刻よりスケジュール開始時刻の方が遅ければtrueを返す
   */
  public isLaterScheduledTimeThanNow(scheduledTime: Date, now: Date) {
    return scheduledTime > now;
  }

  public getScheduledTime(dateStr: string, now: Date): Date {
    // 引数に対して直接変更を加えないようにするためにコピー
    const scheduledTime = new Date(now);
    // YYYY-MM-DD HH:MMならHH:MMのみ、もともとHH:MMならそのまま
    const timePart = dateStr.includes(" ") ? dateStr.split(" ")[1] : dateStr;
    const [hour, minute] = timePart.split(":").map(Number);
    scheduledTime.setHours(hour, minute, 0, 0);
    return scheduledTime;
  }
}
