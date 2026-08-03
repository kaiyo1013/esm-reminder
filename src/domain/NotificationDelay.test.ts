import { describe, it, expect } from "bun:test";
import { NotificationDelay } from "./NotificationDelay";

const sut = new NotificationDelay();

describe("calculateFetchScheduleDelayMin", () => {
  it("今日のこれからの時刻ならそのままの差分（分）を返す", () => {
    const now = new Date("2026-07-08T09:00:00");
    const scheduledTime = new Date("2026-07-08T10:00:00");
    expect(sut.calculateFetchScheduleDelayMin(scheduledTime, now)).toBe(60);
  });

  it("すでに過ぎた時刻なら翌日扱いで差分（分）を返す", () => {
    const now = new Date("2026-07-08T09:00:00");
    const scheduledTime = new Date("2026-07-08T08:00:00");
    // 翌日08:00までは23時間 = 1380分
    expect(sut.calculateFetchScheduleDelayMin(scheduledTime, now)).toBe(1380);
  });

  it("境界: nowと同時刻なら翌日扱い（<=）で1440分を返す", () => {
    const now = new Date("2026-07-08T09:00:00");
    const scheduledTime = new Date("2026-07-08T09:00:00");
    expect(sut.calculateFetchScheduleDelayMin(scheduledTime, now)).toBe(1440);
  });

  it("引数のscheduledTimeを破壊しない（副作用なし）", () => {
    const now = new Date("2026-07-08T09:00:00");
    const scheduledTime = new Date("2026-07-08T08:00:00");
    const before = scheduledTime.getTime();
    sut.calculateFetchScheduleDelayMin(scheduledTime, now);
    expect(scheduledTime.getTime()).toBe(before);
  });
});

describe("calculateAlarmDelayMin", () => {
  // 仕様: 5/10/15分前の通知設定を網羅する
  // now=09:00, scheduledTime=10:00（60分後）なので期待値は 60 - notifyMin
  it.each([
    [5, 55],
    [10, 50],
    [15, 45],
  ])("notifyMin=%i分前のとき delay=%i分を返す", (notifyMin, expected) => {
    const now = new Date("2026-07-08T09:00:00");
    const scheduledTime = new Date("2026-07-08T10:00:00");
    expect(sut.calculateAlarmDelayMin(scheduledTime, now, notifyMin)).toBe(
      expected,
    );
  });

  it("notifyMinが開始までの差分を上回る場合は負値を返す（クランプしない）", () => {
    const now = new Date("2026-07-08T09:00:00");
    const scheduledTime = new Date("2026-07-08T09:03:00");
    expect(sut.calculateAlarmDelayMin(scheduledTime, now, 5)).toBe(-2);
  });
});

describe("isLaterScheduledTimeThanNow", () => {
  it("scheduledTimeがnowより未来ならtrue", () => {
    const now = new Date("2026-07-08T09:00:00");
    const scheduledTime = new Date("2026-07-08T09:01:00");
    expect(sut.isLaterScheduledTimeThanNow(scheduledTime, now)).toBe(true);
  });

  it("scheduledTimeがnowより過去ならfalse", () => {
    const now = new Date("2026-07-08T09:00:00");
    const scheduledTime = new Date("2026-07-08T08:59:00");
    expect(sut.isLaterScheduledTimeThanNow(scheduledTime, now)).toBe(false);
  });

  it("境界: nowと同時刻ならfalse（>）", () => {
    const now = new Date("2026-07-08T09:00:00");
    const scheduledTime = new Date("2026-07-08T09:00:00");
    expect(sut.isLaterScheduledTimeThanNow(scheduledTime, now)).toBe(false);
  });
});

describe("getScheduledTime", () => {
  it('"HH:MM"形式ならnowの日付にその時刻を適用する', () => {
    const now = new Date("2026-07-08T09:00:00");
    const result = sut.getScheduledTime("14:30", now);
    expect(result).toEqual(new Date("2026-07-08T14:30:00"));
  });

  it('"YYYY-MM-DD HH:MM"形式なら時刻部分を抽出して適用する', () => {
    const now = new Date("2026-07-08T09:00:00");
    const result = sut.getScheduledTime("2026-07-08 14:30", now);
    expect(result).toEqual(new Date("2026-07-08T14:30:00"));
  });

  it("日付部分は無視され、nowの日付が使われる", () => {
    const now = new Date("2026-07-08T09:00:00");
    const result = sut.getScheduledTime("2020-01-01 14:30", now);
    // 文字列の2020-01-01ではなく、nowの2026-07-08になる
    expect(result).toEqual(new Date("2026-07-08T14:30:00"));
  });

  it("秒・ミリ秒は0に切り捨てられる", () => {
    const now = new Date("2026-07-08T09:00:45.500");
    const result = sut.getScheduledTime("14:30", now);
    expect(result.getSeconds()).toBe(0);
    expect(result.getMilliseconds()).toBe(0);
  });

  it("引数のnowを破壊しない（副作用なし）", () => {
    const now = new Date("2026-07-08T09:00:00");
    const before = now.getTime();
    sut.getScheduledTime("14:30", now);
    expect(now.getTime()).toBe(before);
  });

  it('境界: "00:00"（深夜）', () => {
    const now = new Date("2026-07-08T09:00:00");
    const result = sut.getScheduledTime("00:00", now);
    expect(result).toEqual(new Date("2026-07-08T00:00:00"));
  });

  it('境界: "23:59"', () => {
    const now = new Date("2026-07-08T09:00:00");
    const result = sut.getScheduledTime("23:59", now);
    expect(result).toEqual(new Date("2026-07-08T23:59:00"));
  });
});
