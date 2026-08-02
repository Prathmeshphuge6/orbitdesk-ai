import { APIChatService } from "./chat";
import { APIHealthService } from "./health";
import { APIEvaluationService } from "./evaluation";

export const APIService = {
  ...APIChatService,
  ...APIHealthService,
  ...APIEvaluationService,
};
