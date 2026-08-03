import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { UsecaseProvider } from "./UsecaseProvider";
import { createUsecases } from "./createUsecases";

const { storeDataUsecase, notificationUsecase } = createUsecases();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <UsecaseProvider
      storeDataUsecase={storeDataUsecase}
      notificationUsecase={notificationUsecase}
    >
      <App />
    </UsecaseProvider>
  </React.StrictMode>,
);
