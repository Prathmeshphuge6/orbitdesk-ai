import { MockService } from "./mock";
import { APIService } from "./api";

const useMock = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export const Service = useMock ? MockService : APIService;
