import { IStorage } from "../usecase/IStorage";

export class ChromeStorage implements IStorage {
  public async getItem<T>(...keys: string[]): Promise<T> {
    return (await chrome.storage.local.get<{ [key: string]: any }>(keys)) as T;
  }

  public async setItem(item: Record<string, unknown>) {
    await chrome.storage.local.set(item);
  }

  public async removeItem(key: string) {
    chrome.storage.local.remove([key]);
  }
}
