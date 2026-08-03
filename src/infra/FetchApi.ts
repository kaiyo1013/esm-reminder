import { IScheduleRepository } from "../usecase/IScheduleRepository";
import { getEmployeeIdFromToken } from "../usecase/utils";

const PATH = "/schedules/schedule/find/test";

export class FetchApi implements IScheduleRepository {
  public async fetchSchedules(token: string, domain: string) {
    try {
      const employeeId = getEmployeeIdFromToken(token);
      const today = this.getTodayDateString();
      const url = `${this.getBaseUrl(domain)}${PATH}`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          targets: [{ type: "employee", id: employeeId }],
          startDate: today,
          finishDate: today,
        }),
      });

      if (!res.ok) {
        throw new Error(`FetchSchedule API Error: ${res.status}`);
      }

      const data = await res.json();
      return data;
    } catch {
      throw new Error("FetchSchedule API Error");
    }
  }

  public async fetchToken(
    userId: string,
    password: string,
    tenantId: string,
    domain: string,
  ) {
    try {
      const url = `https://example-${domain}/auth/token`;
      const params = {
        grantType: "password",
        password,
        tenantId,
        userId,
      };
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(params),
      });
      // @ts-ignore
      const data = await res.json();
      return data.accessToken;
    } catch {
      throw new Error("fetchToken API Error");
    }
  }

  private getBaseUrl(domain: string): string {
    return `https://example-${domain}/calendar-fs/v1`;
  }

  private getTodayDateString(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}/${month}/${day}`;
  }
}
