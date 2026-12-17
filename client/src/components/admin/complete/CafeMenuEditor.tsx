import type { CafeMenuItemDraft } from '@/types/cafe';
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CafeMenuEditorProps {
    menuItems: CafeMenuItemDraft[];
    onChange: (items: CafeMenuItemDraft[]) => void;
}

const CafeMenuEditor = ({
    menuItems,
    onChange,
}: CafeMenuEditorProps) => {
    // Thêm món mới
    const handleAddItem = () => {
        const newItem: CafeMenuItemDraft = {
            category: "",
            item_name: "",
            price: 0,
            is_available: true,
        };

        onChange([...menuItems, newItem]);
    };
    // Cập nhật thông tin một món
    const handleUpdateItem = <K extends keyof CafeMenuItemDraft>(
        index: number,
        field: K,
        value: CafeMenuItemDraft[K]
    ) => {
        const updatedItems = menuItems.map((item, i) =>
            i === index
                ? { ...item, [field]: value }
                : item
        );

        onChange(updatedItems);
    };
    const handleRemoveItem = (index: number) => {
        onChange(menuItems.filter((_, i) => i !== index));
    };
    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-muted-foreground">
                        Thêm các món có trong menu của quán.
                    </p>
                    <p className="mt-1 text-sm font-medium">
                        Tổng số món: {menuItems.length}
                    </p>
                </div>

                <Button
                    type="button"
                    onClick={handleAddItem}
                    size="sm"
                >
                    <Plus className="mr-2 size-4" />
                    Thêm món
                </Button>
            </div>

            {/* Danh sách món */}
            {menuItems.length === 0 ? (
                <div className="rounded-lg border border-dashed p-8 text-center">
                    <p className="text-sm text-muted-foreground">
                        Chưa có món nào trong menu.
                    </p>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-3"
                        onClick={handleAddItem}
                    >
                        <Plus className="mr-2 size-4" />
                        Thêm món đầu tiên
                    </Button>
                </div>
            ) : (
                <div className="space-y-4">
                    {menuItems.map((item, index) => (
                        <div
                            key={index}
                            className="rounded-lg border p-4 space-y-4"
                        >
                            {/* Tiêu đề món */}
                            <div className="flex items-center justify-between">
                                <p className="font-medium">
                                    Món #{index + 1}
                                </p>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive"
                                    onClick={() => handleRemoveItem(index)}
                                    aria-label={`Xóa món ${index + 1}`}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>

                            {/* Thông tin món */}
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        Tên món
                                    </label>

                                    <Input
                                        value={item.item_name}
                                        placeholder="Ví dụ: Bạc xỉu"
                                        onChange={(e) =>
                                            handleUpdateItem(
                                                index,
                                                "item_name",
                                                e.target.value
                                            )
                                        }
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        Danh mục
                                    </label>

                                    <Input
                                        value={item.category}
                                        placeholder="Ví dụ: Cà phê"
                                        onChange={(e) =>
                                            handleUpdateItem(
                                                index,
                                                "category",
                                                e.target.value
                                            )
                                        }
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">
                                        Giá bán (VNĐ)
                                    </label>

                                    <Input
                                        type="number"
                                        min={0}
                                        value={item.price}
                                        onChange={(e) =>
                                            handleUpdateItem(
                                                index,
                                                "price",
                                                e.target.value === ""
                                                    ? 0
                                                    : Number(e.target.value)
                                            )
                                        }
                                    />
                                </div>

                                <div className="flex items-center gap-2 sm:pt-7">
                                    <input
                                        id={`available-${index}`}
                                        type="checkbox"
                                        checked={item.is_available}
                                        onChange={(e) =>
                                            handleUpdateItem(
                                                index,
                                                "is_available",
                                                e.target.checked
                                            )
                                        }
                                        className="size-4 accent-primary"
                                    />

                                    <label
                                        htmlFor={`available-${index}`}
                                        className="text-sm"
                                    >
                                        Đang phục vụ
                                    </label>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CafeMenuEditor;
