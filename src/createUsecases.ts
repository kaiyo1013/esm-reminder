import { ChromeBrowserInfo } from "./infra/ChromeBrowserInfo";
import { ChromeNotification } from "./infra/ChromeNotification";
import { ChromeStorage } from "./infra/ChromeStorage";
import { FetchApi } from "./infra/FetchApi";
import { NotificationUsecase } from "./usecase/NotificationUsecase";
import { StoreDataUsecase } from "./usecase/StoreDataUsecase";

export const createUsecases = () => {
  const storage = new ChromeStorage();
  const notification = new ChromeNotification();
  const scheduleRepository = new FetchApi();
  const browserInfo = new ChromeBrowserInfo();
  const storeDataUsecase = new StoreDataUsecase(
    storage,
    scheduleRepository,
    browserInfo,
  );
  const notificationUsecase = new NotificationUsecase(
    scheduleRepository,
    notification,
    storeDataUsecase,
  );

  return { storeDataUsecase, notificationUsecase };
};
