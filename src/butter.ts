import {
  createServer,
  type IncomingMessage,
  type Server,
  type ServerResponse,
} from "node:http";
import { open } from "node:fs/promises";

export type ButterRequest = IncomingMessage & {
  body?: unknown;
  userId?: number;
};

export type ButterResponse = ServerResponse & {
  sendFile: (path: string, mime: string) => Promise<void>;
  status: (code: number) => ButterResponse;
  json: (data: unknown) => void;
};

type NextFunction = () => void;

type Middleware = (
  req: ButterRequest,
  res: ButterResponse,
  next: NextFunction,
) => void;

type RouteHandler = (req: ButterRequest, res: ButterResponse) => void;

class Butter {
  server: Server;
  routes: Record<string, RouteHandler>;
  middleware: Middleware[];

  constructor() {
    this.server = createServer();
    this.routes = {};
    this.middleware = [];

    this.server.on("request", (incomingReq, outgoingRes) => {
      const req = incomingReq as ButterRequest;
      const res = outgoingRes as ButterResponse;

      res.sendFile = async (path, mime) => {
        const fileHandle = await open(path, "r");
        const fileStream = fileHandle.createReadStream();

        res.setHeader("Content-Type", mime);

        fileStream.pipe(res);
      };

      res.status = (code) => {
        res.statusCode = code;
        return res;
      };

      res.json = (data) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(data));
      };

      const runMiddleware = (middleware: Middleware[], index: number): void => {
        if (index === middleware.length) {
          const method = req.method ?? "";
          const url = req.url ?? "";
          const route = this.routes[method.toLocaleLowerCase() + url];

          if (!route) {
            return res.status(404).json({ error: `Cannot ${method} ${url}` });
          }

          route(req, res);
        } else {
          middleware[index](req, res, () => {
            runMiddleware(middleware, index + 1);
          });
        }
      };

      runMiddleware(this.middleware, 0);
    });
  }

  route(method: string, path: string, cb: RouteHandler): void {
    this.routes[method + path] = cb;
  }

  beforeEach(cb: Middleware): void {
    this.middleware.push(cb);
  }

  listen(port: number, cb: () => void): void {
    this.server.listen(port, cb);
  }
}

export default Butter;
