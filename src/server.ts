import Butter, { type ButterRequest, type ButterResponse } from "./butter.js";

interface User {
  id: number;
  name: string;
  username: string;
  password: string;
}

interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
  author?: string;
}

interface Session {
  userId: number;
  token: string;
}

interface LoginBody {
  username: string;
  password: string;
}

interface UpdateUserBody {
  username: string;
  name: string;
  password?: string;
}

interface CreatePostBody {
  title: string;
  body: string;
}

const SESSIONS: Session[] = [];

const USERS: User[] = [
  { id: 1, name: "Liam Brown", username: "liam23", password: "string" },
  { id: 2, name: "Meredith Green", username: "merit.sky", password: "string" },
  { id: 3, name: "Ben Adams", username: "ben.poet", password: "string" },
];

const POSTS: Post[] = [
  {
    id: 1,
    title: "This is a post title",
    body: "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged.",
    userId: 1,
  },
];

const PORT = 8000;

const server = new Butter();

server.beforeEach((req, res, next) => {
  const routesToAuthenticate = [
    "GET /api/user",
    "PUT /api/user",
    "POST /api/posts",
    "DELETE /api/logout",
  ];

  if (routesToAuthenticate.includes(`${req.method} ${req.url}`)) {
    const cookie = req.headers.cookie;

    if (typeof cookie === "string") {
      const token = cookie.split("=")[1];

      const session = SESSIONS.find((session) => session.token === token);

      if (session) {
        req.userId = session.userId;
        return next();
      }
    }

    return res.status(401).json({ error: "Unauthorized" });
  }

  next();
});

const parseJSON = (
  req: ButterRequest,
  res: ButterResponse,
  next: () => void,
): void => {
  if (req.headers["content-type"] === "application/json") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString("utf-8");
    });

    req.on("end", () => {
      req.body = JSON.parse(body);
      next();
    });
  } else {
    next();
  }
};

server.beforeEach(parseJSON);

server.beforeEach((req, res, next) => {
  const routes = ["/", "/login", "/profile", "/new-post"];

  if (req.url && routes.includes(req.url) && req.method === "GET") {
    return res.status(200).sendFile("./public/index.html", "text/html");
  }

  next();
});

server.route("get", "/styles.css", (req, res) =>
  res.sendFile("./public/styles.css", "text/css"),
);

server.route("get", "/scripts.js", (req, res) =>
  res.sendFile("./public/scripts.js", "text/javascript"),
);

// ------ JSON Routes ------ //

server.route("post", "/api/login", (req, res) => {
  const { username, password } = req.body as LoginBody;

  const user = USERS.find((user) => user.username === username);

  if (user && user.password === password) {
    const token = Math.floor(Math.random() * 10000000000).toString();

    SESSIONS.push({ userId: user.id, token });

    res.setHeader("Set-Cookie", `token=${token}; Path=/;`);
    res.status(200).json({ message: "Logged in successfully!" });
  } else {
    res.status(401).json({ error: "Invalid username or password." });
  }
});

server.route("delete", "/api/logout", (req, res) => {
  const sessionIndex = SESSIONS.findIndex(
    (session) => session.userId === req.userId,
  );

  if (sessionIndex > -1) {
    SESSIONS.splice(sessionIndex, 1);
  }

  res.setHeader(
    "Set-Cookie",
    "token=deleted; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT",
  );

  res.status(200).json({ message: "Logged out successfully!" });
});

server.route("get", "/api/user", (req, res) => {
  const user = USERS.find((user) => user.id === req.userId)!;

  res.json({ username: user.username, name: user.name });
});

server.route("put", "/api/user", (req, res) => {
  const { username, name, password } = req.body as UpdateUserBody;

  const user = USERS.find((user) => user.id === req.userId)!;

  user.username = username;
  user.name = name;

  if (password) {
    user.password = password;
  }

  res.status(200).json({
    username: user.username,
    name: user.name,
    password_status: password ? "updated" : "not updated",
  });
});

server.route("get", "/api/posts", (req, res) => {
  const posts = POSTS.map((post) => {
    const user = USERS.find((user) => user.id === post.userId)!;

    return {
      ...post,
      author: user.name,
    };
  });

  res.status(200).json(posts);
});

server.route("post", "/api/posts", (req, res) => {
  const { title, body } = req.body as CreatePostBody;

  const post: Post = {
    id: POSTS.length + 1,
    title,
    body,
    userId: req.userId!,
  };

  POSTS.unshift(post);

  res.status(201).json(post);
});

server.listen(PORT, () => {
  console.log(`Server has started on port ${PORT}`);
});
