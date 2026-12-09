import {useMemo} from "react";
import Table from "../../../common/components/Table";

import type {ITableColumn} from "../../../types/compontents/ITable";
import type IInventory from "../../../types/Inventory/IInventory.ts";
import type ICategory from "../../../types/Inventory/ICategory.ts";
import {formatDate, fromDateString} from "../../../common/helperFunctions.ts";

interface IInventoryTable {
    inventory: IInventory[];
    setInventory: (value: IInventory[]) => void;
    selectedCategory?: ICategory;
}

const baseColumns: ITableColumn<IInventory>[] = [
    {key: "id", label: "ID"},
    {key: "category", label: "Categorie", sortable: true},
    {key: "description", label: "Omschrijving"},
    {key: "quantity", label: "Aantal", sortable: true},
    {key: "serialNumber", label: "Serienummer"},
    {
        key: "createdAt",
        label: "Aangemaakt",
        sortable: true,
        render: row => (row.createdAt ? formatDate(fromDateString(row.createdAt)) : "-"),
    },
];

function formatFieldValue(value: string | number | boolean | undefined): string {
    if (value === undefined) return "-";
    if (typeof value === "boolean") return value ? "Ja" : "Nee";
    return String(value);
}

export default function InventoryTable({inventory, setInventory, selectedCategory}: IInventoryTable) {
    const columns = useMemo<ITableColumn<IInventory>[]>(
        () => [
            ...baseColumns,
            ...(selectedCategory?.columns ?? []).map(column => ({
                key: `fields.${column.name}`,
                label: column.name,
                sortable: false,
                render: (row: IInventory) => formatFieldValue(row.fields?.[column.name]),
            })),
        ],
        [selectedCategory],
    );

    return (
        <div className="flex-1 min-h-0">
            <Table
                name="inventoryTable"
                columns={columns}
                rows={inventory}
                setRows={setInventory}
                rowKey="id"
                checkBox={false}
            />
        </div>
    );
}
