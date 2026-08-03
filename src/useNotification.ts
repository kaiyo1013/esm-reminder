import { useContext, useEffect, useState } from "react";
import { usecaseContext } from "./UsecaseProvider";

export default function useNotification() {
  const [notifyMin, setNotifyMin] = useState<number>(5);
  const [fetchScheduleTime, setFetchScheduleTime] = useState<string>("09:00");
  const [userId, setUserId] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isDisabledButton, setIsDisabledButton] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [visibleSuccess, setVisibleSuccess] = useState<boolean>(false);
  const [visibleError, setVisibleError] = useState<boolean>(false);

  const context = useContext(usecaseContext);
  if (!context) {
    throw new Error("useNotification must be used within UsecaseProvider");
  }

  const { storeDataUsecase, notificationUsecase } = context;

  const handleChangeRadio = (event: React.ChangeEvent<HTMLInputElement>) => {
    setNotifyMin(Number(event.target.value));
  };

  // 設定情報を登録し、その情報をもとに当日のスケジュールを取得し、通知を作成する
  const saveSettingData = async () => {
    try {
      setIsLoading(true);
      await storeDataUsecase.saveSettingData(
        notifyMin,
        userId,
        password,
        fetchScheduleTime,
      );
      await notificationUsecase.setupNotification();
      setVisibleSuccess(true);
    } catch (error) {
      setVisibleError(true);
    } finally {
      setIsLoading(false);
    }
  };

  // 即時に当日のスケジュールを取得し、通知を作成する
  const onPressFetchScheduleButton = async () => {
    try {
      setIsLoading(true);
      await notificationUsecase.createDailyNotificationAlarm();
      setVisibleSuccess(true);
    } catch (error) {
      setVisibleError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsDisabledButton(!userId || !password);
  }, [userId, password]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisibleSuccess(false);
      setVisibleError(false);
    }, 10000);
    return () => {
      clearTimeout(timer);
    };
  }, [visibleSuccess]);

  useEffect(() => {
    (async () => {
      try {
        const settingData = await storeDataUsecase.fetchSettingData();
        if (settingData.notifyMin) {
          setNotifyMin(settingData.notifyMin);
        }
        if (settingData.userId) {
          setUserId(settingData.userId);
        }
        if (settingData.password) {
          setPassword(settingData.password);
        }
        if (settingData.fetchScheduleTime) {
          setFetchScheduleTime(settingData.fetchScheduleTime);
        }
      } catch (error) {
        throw error;
      }
    })();
  }, []);

  return {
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
  };
}
