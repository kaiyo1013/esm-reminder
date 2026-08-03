export interface IScheduleRepository {
  fetchSchedules(token: string, domain: string): Promise<any>;
  fetchToken(
    userId: string,
    password: string,
    tenantId: string,
    domain: string,
  ): Promise<any>;
}
