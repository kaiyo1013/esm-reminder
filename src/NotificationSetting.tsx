import React from "react";
import "./style.css";
import useNotification from "./useNotification";

const NOTIFY_MIN_ARRAY = [5, 10, 15];

export default function NotificationSetting() {
  const {
    isDisabledButton,
    isLoading,
    visibleError,
    visibleSuccess,
    userId,
    password,
    notifyMin,
    fetchScheduleTime,
    setUserId,
    setPassword,
    setFetchScheduleTime,
    handleChangeRadio,
    saveSettingData,
    onPressFetchScheduleButton,
  } = useNotification();

  return (
    <>
      {isLoading && (
        <div className="loading-overlay">
          <div className="spinner" />
        </div>
      )}
      <div className={`alert success ${visibleSuccess ? "show" : "hide"}`}>
        正常に処理が実行されました。
      </div>
      <div className={`alert error ${visibleError ? "show" : "hide"}`}>
        処理に失敗しました。
      </div>
      <div className="container">
        <h2 className="title">esm Reminder</h2>
        <div className="input-box">
          <label id="userId">ユーザーID</label>
          <input
            type="text"
            name="userId"
            id="userId"
            value={userId}
            placeholder="UserID"
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
              setUserId(event.target.value);
            }}
          />
        </div>
        <div className="input-box">
          <label id="password">パスワード</label>
          <input
            type="password"
            name="password"
            id="password"
            value={password}
            placeholder="Password"
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
              setPassword(event.target.value);
            }}
          />
        </div>
        <div className="input-box">
          <label id="fetchTime">スケジュール取得時刻</label>
          <input
            type="time"
            name="fetchTime"
            id="fetchTime"
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
              setFetchScheduleTime(event.target.value);
            }}
            value={fetchScheduleTime}
          />
        </div>
        <div className="input-box">
          <label id="notificationTime">何分前に通知する？</label>
          <div className="radio-group">
            {NOTIFY_MIN_ARRAY.map((m, i) => (
              <React.Fragment key={`notify-min-radio-button-${i}`}>
                <input
                  type="radio"
                  name="notificationTime"
                  id="min5"
                  value={m}
                  checked={notifyMin === m}
                  onChange={handleChangeRadio}
                />
                <label htmlFor="min5">{`${m}分前`}</label>
              </React.Fragment>
            ))}
          </div>
        </div>
        <button
          className="setting-button"
          onClick={saveSettingData}
          disabled={isDisabledButton}
        >
          設定情報を保存し、通知を設定する
        </button>
        <button
          className="schedule-button"
          onClick={onPressFetchScheduleButton}
          disabled={isDisabledButton}
        >
          現在のスケジュールを取得し、通知を設定する
        </button>
      </div>
    </>
  );
}
