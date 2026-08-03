export const getEmployeeIdFromToken = (token: string) => {
  const payload = token.split(".")[1];
  const decoded = JSON.parse(
    atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
  );
  return JSON.parse(decoded.ext_info).employeeId;
};
