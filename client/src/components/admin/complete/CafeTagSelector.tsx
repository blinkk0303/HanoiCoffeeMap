import { useMemo,useState } from "react";
import type { CafeTag } from "@/types/cafe";


interface CafeTagSelectorProps {
    tags: CafeTag[];
    selectedTagIds: string[];
    onChange: (tagIds: string[]) => void;
}

const CafeTagSelector = ({
    tags,
    selectedTagIds,
    onChange,
}: CafeTagSelectorProps) => {
    const [keyword, setKeyword]= useState("");
    
    //lọc tên tag theo tên- cần check lại
    const filteredTags = useMemo(() => {
        const normalizedKeyword = keyword.trim().toLowerCase();

        if (!normalizedKeyword) return tags;

        return tags.filter((tag) =>
            tag.name.toLowerCase().includes(normalizedKeyword)
        );
    }, [tags, keyword]);

     // Chọn hoặc bỏ chọn tag
    const handleToggleTag = (tagId: string) => {
        const isSelected = selectedTagIds.includes(tagId);

        if (isSelected) {
            onChange(selectedTagIds.filter((id) => id !== tagId));
        } else {
            onChange([...selectedTagIds, tagId]);
        }
    };

    return (
        <div className="space-y-4">
            {/* Tìm kiếm */}
            <div>
                <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Tìm kiếm danh mục..."
                    className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
            </div>

            {/* Thông tin lựa chọn */}
            <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                    Chọn các tag phù hợp với quán cafe
                </span>

                <span className="font-medium">
                    Đã chọn: {selectedTagIds.length}
                </span>
            </div>

            {/* Danh sách tag */}
            {tags.length === 0 ? (
                <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                    Chưa có tag nào trong hệ thống.
                </div>
            ) : filteredTags.length === 0 ? (
                <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                    Không tìm thấy tag phù hợp.
                </div>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {filteredTags.map((tag) => {
                        const isSelected = selectedTagIds.includes(tag.id);

                        return (
                            <label
                                key={tag.id}
                                className={`inline-flex w-fit cursor-pointer select-none items-center gap-1.5 rounded-2xl border p-3.5 py-1.55 text-sm font-medium transition-all ${
                                    isSelected
                                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                                        : "border-border bg-background text-foreground hover:bg-muted"
                                } focus-within:ring-2 focus-within:ring-primary/30`}
                            >
                                <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => handleToggleTag(tag.id)}
                                    className="sr-only"
                                />

                                {tag.icon && (
                                    <span className="text-base leading-none">
                                        {tag.icon}
                                    </span>
                                )}
                                <span>{tag.name}</span>
                            </label>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default CafeTagSelector;
