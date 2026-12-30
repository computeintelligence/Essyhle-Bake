import { createStart } from "@tanstack/react-start";
import { errorCaptureFunctionMiddleware, errorCaptureRequestMiddleware } from "@/lib/error-capture";

// Error capture goes first, so it sees what the handlers throw. Data access is
// done by the server functions themselves (src/lib/db.server.js on D1), so no
// platform client middleware is needed any more.
export const startInstance = createStart(() => ({
  requestMiddleware: [errorCaptureRequestMiddleware],
  functionMiddleware: [errorCaptureFunctionMiddleware],
}));
