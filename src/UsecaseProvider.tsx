import React, { createContext } from "react";
import { StoreDataUsecase } from "./usecase/StoreDataUsecase";
import { NotificationUsecase } from "./usecase/NotificationUsecase";

type UseCaseInstances = {
  storeDataUsecase: StoreDataUsecase;
  notificationUsecase: NotificationUsecase;
};

export const usecaseContext = createContext<UseCaseInstances | null>(null);

export function UsecaseProvider({
  storeDataUsecase,
  notificationUsecase,
  children,
}: UseCaseInstances & { children: React.ReactNode }) {
  return (
    <usecaseContext.Provider
      value={{
        storeDataUsecase,
        notificationUsecase,
      }}
    >
      {children}
    </usecaseContext.Provider>
  );
}
