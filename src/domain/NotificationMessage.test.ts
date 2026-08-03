import { describe, it, expect } from "bun:test";
import { NotificationMessage } from "./NotificationMessage";
import { notificationData } from "./type";

const baseData: notificationData = {
  scheduleName: "定例MTG",
  startDate: "2026-07-08 14:30",
  notifyMin: 10,
};

describe("title", () => {
  it('固定文言 "esm通知" を返す', () => {
    const sut = new NotificationMessage(baseData);
    expect(sut.title).toBe("esm通知");
  });

  it("入力データに依存せず常に同じ値を返す", () => {
    const sut = new NotificationMessage({
      scheduleName: "別の予定",
      startDate: "2026-12-31 23:59",
      notifyMin: 5,
    });
    expect(sut.title).toBe("esm通知");
  });
});

describe("body", () => {
  it("スケジュール名・開始日時・通知分前を改行区切りで整形する", () => {
    const sut = new NotificationMessage(baseData);
    expect(sut.body).toBe("定例MTG\n2026-07-08 14:30\n10分前です");
  });

  // 仕様: 5/10/15分前の通知設定が本文に正しく反映される
  it.each([5, 10, 15])("notifyMin=%i分前が本文に反映される", (notifyMin) => {
    const sut = new NotificationMessage({ ...baseData, notifyMin });
    expect(sut.body).toBe(`定例MTG\n2026-07-08 14:30\n${notifyMin}分前です`);
  });
});
