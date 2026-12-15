import { Request, Response } from 'express';
import InventoryService from "./inventory.service";
import AuthenticationDecorator from "../../common/authenticationDecorator";
import {PermissionsList} from "../../types/permissions/permissionsList";

export default class InventoryController {
    private service: InventoryService;

    constructor() {
        this.service = new InventoryService();
    }

    @AuthenticationDecorator(PermissionsList.listInventory)
    async list(_req: Request, res: Response) {
        res.json(await this.service.list());
    }

    @AuthenticationDecorator(PermissionsList.listInventory)
    async listCategories(_req: Request, res: Response) {
        res.json(await this.service.listCategories());
    }

    @AuthenticationDecorator(PermissionsList.createInventory)
    async createCategory(req: Request, res: Response) {
        await this.service.createCategory(req.body?.category);
        res.sendStatus(200);
    }

    @AuthenticationDecorator(PermissionsList.createInventory)
    async create(req: Request, res: Response) {
        await this.service.create(req.body?.inventory);
        res.sendStatus(200);
    }

    @AuthenticationDecorator(PermissionsList.updateInventory)
    async update(req: Request, res: Response) {
        await this.service.update(req.body?.where, ...(req.body?.values ?? []));
        res.sendStatus(200);
    }

    @AuthenticationDecorator(PermissionsList.deleteInventory)
    async delete(req: Request, res: Response) {
        await this.service.delete(req.body?.id);
        res.sendStatus(200);
    }
}