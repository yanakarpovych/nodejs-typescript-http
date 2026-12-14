import Butter from "./butter.js";

const server = new Butter();

server.route("get", "/", (_req, res) => {
  res.status(200).json({ message: "Butter is working" });
});

server.listen(8000, () => {
  console.log("Server is listening on port 8000");
});
