import PopUp from "../../../common/components/PopUp.tsx";
import Input from "../../../common/components/Input.tsx";
import {InventoryService} from "../inventory.service.ts";
import {useState} from "react";
import Button from "../../../common/components/Button.tsx";
import type ICategoryColumn from "../../../types/Inventory/ICategoryColumn.ts";
import type {CategoryColumnType} from "../../../types/Inventory/ICategoryColumn.ts";

interface IInventoryCategoryPopupProps {
    onClose: () => void;
    onCreated?: () => Promise<void> | void;
}

const columnTypeOptions: {value: CategoryColumnType; label: string}[] = [
    {value: "string", label: "Tekst"},
    {value: "number", label: "Getal"},
    {value: "boolean", label: "Ja/Nee"},
];

export default function InventoryCategoryPopup({onClose, onCreated}: IInventoryCategoryPopupProps) {
    const [error, setError] = useState<string[]>([]);
    const [categoryName, setCategoryName] = useState<string>("");
    const [categoryDescription, setCategoryDescription] = useState<string>("");
    const [columns, setColumns] = useState<ICategoryColumn[]>([]);
    const [columnName, setColumnName] = useState<string>("");
    const [columnType, setColumnType] = useState<CategoryColumnType>("string");

    const inventoryService = new InventoryService();

    const addColumn = () => {
        const name = columnName.trim();
        if (name.length === 0) {
            setError(["Kolom naam is verplicht"]);
            return;
        }
        if (columns.some(column => column.name.toLowerCase() === name.toLowerCase())) {
            setError([`Kolom "${name}" bestaat al`]);
            return;
        }
        setError([]);
        setColumns([...columns, {name, type: columnType}]);
        setColumnName("");
    };

    const removeColumn = (name: string) => setColumns(columns.filter(column => column.name !== name));

    const onSubmit = async () => {
        const errors = await inventoryService.createCategory(categoryName, categoryDescription, columns);
        if (errors) {
            setError(errors);
            return;
        }

        await onCreated?.();
        onClose();
    };

    return (
        <PopUp
            onClose={onClose}
            title="Categorie toevoegen"
            errors={error}
            button={
                <div className="w-full flex justify-end">
                    <Button onClick={onSubmit}>Voeg categorie toe</Button>
                </div>
            }
            children={[
                <div className="flex w-full max-w-md mx-auto items-center">
                    <div
                        className="w-full min-h-[160px] px-6 py-6 flex items-center justify-center text-sm font-medium
                            text-(--color-darkblue) bg-(--color-white) rounded-2xl">
                        <div className="w-full flex flex-col gap-y-4">
                            <Input
                                type="text"
                                id="category"
                                label="Categorie naam"
                                required
                                onChange={setCategoryName}
                            />
                            <Input
                                type="textarea"
                                id="categoryDescription"
                                label="Omschrijving"
                                rows={3}
                                onChange={setCategoryDescription}
                            />
                            <div className="flex flex-col gap-y-2">
                                <label className="ml-1.5 font-semibold text-(--color-darkblue)">Kolommen</label>
                                {columns.map(column => (
                                    <div
                                        key={column.name}
                                        className="px-[15px] py-2 flex flex-row items-center justify-between rounded-xl
                                            bg-(--color-offwhite)
                                            shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-black)_5%,transparent)]">
                                        <span>
                                            {column.name} (
                                            {columnTypeOptions.find(option => option.value === column.type)?.label})
                                        </span>
                                        <button
                                            type="button"
                                            className="cursor-pointer font-semibold text-(--color-red)"
                                            onClick={() => removeColumn(column.name)}>
                                            ×
                                        </button>
                                    </div>
                                ))}
                                <div className="flex flex-col gap-y-6">
                                    <div className="flex flex-row gap-x-4">
                                        <Input
                                            key={`columnName-${columns.length}`}
                                            type="text"
                                            id="columnName"
                                            label="Kolom naam"
                                            value={columnName}
                                            onChange={setColumnName}
                                        />
                                        <Input
                                            type="select"
                                            id="columnType"
                                            label="Type"
                                            options={columnTypeOptions}
                                            value={columnType}
                                            className="w-56"
                                            onChange={value => setColumnType(value as CategoryColumnType)}
                                        />
                                    </div>
                                    <Button onClick={addColumn}>Voeg kolom toe</Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>,
            ]}
        />
    );
}
