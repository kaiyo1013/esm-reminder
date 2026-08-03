export interface IStorage {
  getItem<T>(...keys: string[]): Promise<T>;
  setItem(item: Record<string, unknown>): Promise<void>;
  removeItem(key: string): Promise<void>;
}
