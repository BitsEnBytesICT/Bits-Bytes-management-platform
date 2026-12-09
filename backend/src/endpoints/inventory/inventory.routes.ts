import { Router } from "express";
import InventoryController from "./inventory.controller";

class InventoryRouter {
    private router: Router;
    private controller: InventoryController = new InventoryController();

    constructor() {
        this.router = Router();
        this.initializeRoutes();
    }

    initializeRoutes(): void {
       this.router.post("/api/inventory/create", this.controller.create.bind(this.controller));
       this.router.get("/api/inventory/list", this.controller.list.bind(this.controller));
       this.router.get("/api/inventory/category/list", this.controller.listCategories.bind(this.controller));
       this.router.post("/api/inventory/category/create", this.controller.createCategory.bind(this.controller));
       this.router.patch("/api/inventory/update", this.controller.update.bind(this.controller));
       this.router.delete("/api/inventory/delete", this.controller.delete.bind(this.controller));
    }

    getRouter() {
        return this.router;
    }
}

export default new InventoryRouter().getRouter();