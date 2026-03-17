import * as departments from "./departments";
import * as workItems from "./workItems";
import * as users from "./users";
import * as notifications from "./notifications";
import * as settings from "./settings";

export const api = {
  departments,
  workItems,
  users,
  notifications,
  settings,
};

export type { ApiResult, ApiError, PaginatedResult } from "./types";
export { apiConfig } from "./config";
