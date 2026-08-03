import { ALARM_NAMES } from "../usecase/NotificationUsecase";
import { createUsecases } from "../createUsecases";

const urlPattern = "https://example.com.*";

const { notificationUsecase } = createUsecases();

chrome.alarms.onAlarm.addListener(async (alarm) => {
  // 毎日指定時刻にその日のスケジュールを取得するアラーム
  if (alarm.name === ALARM_NAMES.FETCH_SCHEDULE) {
    await notificationUsecase.createDailyNotificationAlarm();
  }

  if (alarm.name.startsWith(ALARM_NAMES.SHOW_NOTIFICATION)) {
    // 取得したスケジュールの通知を表示させるアラーム
    await notificationUsecase.showNotification(alarm.name);
  }
});

// ページリロード時、esmのリンクであるかどうかを判定し、合致していればアイコンを活性化する
chrome.tabs.onUpdated.addListener((tabId, _, tab) => {
  if (tab.url && tab.url.match(urlPattern)) {
    chrome.action.enable(tabId);
  } else {
    chrome.action.disable(tabId);
  }
});

// タブ切り替え時、esmのリンクであるかどうかを判定し、合致していればアイコンを活性化する
chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  chrome.tabs.get(tabId, (tab) => {
    if (tab.url && tab.url.match(urlPattern)) {
      chrome.action.enable(tabId);
    } else {
      chrome.action.disable(tabId);
    }
  });
});
