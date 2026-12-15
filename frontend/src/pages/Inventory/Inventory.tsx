import {useEffect, useMemo, useState} from "react";
import {ALL_CATEGORIES} from "./components/CategorySelect.tsx";
import {InventoryService} from "./inventory.service.ts";
import {IconFilter, PlusIcon} from "../../assets";

import SmallButton from "../../common/components/SmallButton.tsx";
import InventoryTable from "./components/InventoryTable.tsx";
import InventoryFilter from "./components/InventoryFilter.tsx";
import InventoryCategoryPopup from "./components/InventoryCategoryPopup.tsx";
import InventoryItemPopup from "./components/InventoryItemPopup.tsx";
import SmallPopUp from "../../common/components/SmallPopUp.tsx";

import type IInventory from "../../types/Inventory/IInventory.ts";
import type ICategory from "../../types/Inventory/ICategory.ts";

export default function Inventory() {
    const [inventoryItems, setInventoryItems] = useState<IInventory[]>([]);
    const [filteredInventoryItems, setFilteredInventoryItems] = useState<IInventory[]>([]);
    const [inventoryCategories, setInventoryCategories] = useState<ICategory[]>([]);
    const [isFilterShown, setIsFilterShown] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORIES);

    const [isCategorySelected] = useState<boolean>(true);
    const [isInventoryCategoryPopupOpen, setIsInventoryCategoryPopupOpen] = useState(false);
    const [isInventoryItemPopupOpen, setIsInventoryItemPopupOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<IInventory | undefined>();
    const [deletingItem, setDeletingItem] = useState<IInventory | undefined>();

    const service = new InventoryService();

    const fetchInventoryItems = async (): Promise<void> => {
        const items = await service.getInventoryItems();
        setInventoryItems(items);
    };

    const deleteItem = async (): Promise<void> => {
        if (!deletingItem?.id) return;
        await service.deleteItem(deletingItem.id);
        await fetchInventoryItems();
    };

    const fetchInventoryCategories = async (): Promise<void> => {
        const fetchedCategories = await service.getCategories();
        setInventoryCategories(fetchedCategories);
    };

    useEffect(() => {
        const fetchData = async (): Promise<void> => {
            const items = await service.getInventoryItems();
            setInventoryItems(items);
            const fetchedCategories = await service.getCategories();
            setInventoryCategories(fetchedCategories);
        };
        fetchData().catch(console.error);
    }, []);

    const categories = useMemo(
        () => inventoryCategories.map(category => category.name).sort((a, b) => a.localeCompare(b)),
        [inventoryCategories],
    );

    const selectedCategoryObject = useMemo(
        () =>
            selectedCategory === ALL_CATEGORIES
                ? undefined
                : inventoryCategories.find(category => category.name === selectedCategory),
        [inventoryCategories, selectedCategory],
    );

    const visibleInventoryItems = useMemo(
        () =>
            selectedCategory === ALL_CATEGORIES
                ? filteredInventoryItems
                : filteredInventoryItems.filter(item => item.category === selectedCategory),
        [filteredInventoryItems, selectedCategory],
    );

    return (
        <div className="flex flex-col h-[calc(100vh-10rem)]">
            <div className={"mb-4 flex flex-row justify-between items-center"}>
                <div className="flex flex-row items-center gap-2">
                    <SmallButton
                        label={"Filter"}
                        active={isFilterShown}
                        icon={<img src={IconFilter} className="select-none [-webkit-user-drag:none]" />}
                        onClick={() => setIsFilterShown(!isFilterShown)}
                    />
                </div>

                <div>
                    {isCategorySelected && (
                        <div className={"flex flex-row justify-end gap-2"}>
                            <SmallButton
                                label={"Voeg item toe"}
                                icon={<img src={PlusIcon} className="select-none [-webkit-user-drag:none]" />}
                                onClick={() => setIsInventoryItemPopupOpen(true)}
                            />
                            <SmallButton
                                label={"Voeg categorie toe"}
                                icon={<img src={PlusIcon} className="select-none [-webkit-user-drag:none]" />}
                                onClick={() => setIsInventoryCategoryPopupOpen(true)}
                            />
                        </div>
                    )}
                    <div>
                        {isInventoryCategoryPopupOpen && (
                            <InventoryCategoryPopup
                                onClose={() => setIsInventoryCategoryPopupOpen(false)}
                                onCreated={fetchInventoryCategories}
                            />
                        )}
                        {isInventoryItemPopupOpen && (
                            <InventoryItemPopup
                                categories={inventoryCategories}
                                onClose={() => setIsInventoryItemPopupOpen(false)}
                                onCreated={fetchInventoryItems}
                            />
                        )}
                    </div>
                </div>
            </div>

            <InventoryFilter
                inventory={inventoryItems}
                categories={categories}
                isShown={isFilterShown}
                setFilteredInventory={setFilteredInventoryItems}
            />
            <InventoryTable
                inventory={visibleInventoryItems}
                setInventory={setFilteredInventoryItems}
                selectedCategory={selectedCategoryObject}
                onEdit={setEditingItem}
                onDelete={setDeletingItem}
            />

            {editingItem && (
                <InventoryItemPopup
                    item={editingItem}
                    categories={inventoryCategories}
                    onClose={() => setEditingItem(undefined)}
                    onCreated={fetchInventoryItems}
                />
            )}
            {deletingItem && (
                <SmallPopUp
                    title="Verwijderen"
                    message={`Weet je zeker dat je ${deletingItem.description} wil verwijderen?`}
                    onCancel={() => setDeletingItem(undefined)}
                    onConfirm={async () => {
                        await deleteItem();
                        setDeletingItem(undefined);
                    }}
                />
            )}
        </div>
    );
}
