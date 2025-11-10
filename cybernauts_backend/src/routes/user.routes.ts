import { Router } from "express";
import * as C from "../controllers/user.controller";
const r = Router();

r.get("/users", C.getUsers);
r.post("/users", C.createUser);
r.put("/users/:id", C.updateUser);
r.delete("/users/:id", C.deleteUser);
r.post("/users/:id/link", C.linkUser);
r.delete("/users/:id/unlink", C.unlinkUser);
r.get("/graph", C.getGraph);

export default r;
