import { IBrowserInfo } from "../usecase/IBrowserInfo";

export class ChromeBrowserInfo implements IBrowserInfo {
  public async getCurrentUrl() {
    const tabs = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (!tabs.length) {
      throw new Error("タブ情報の取得に失敗しました。");
    }

    const url = tabs[0].url;
    if (!url) {
      throw new Error("urlの取得に失敗しました。");
    }
    return url;
  }
}
