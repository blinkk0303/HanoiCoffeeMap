import { useParams,useNavigate } from 'react-router';
import {toast} from "sonner";
import { useState,useEffect,useRef } from 'react';
import CafeImageUploader from "@/components/admin/complete/CafeImageUploader";
import CafeMenuEditor from "@/components/admin/complete/CafeMenuEditor";
import CafeTagSelector from "@/components/admin/complete/CafeTagSelector";

import {Card,CardContent,CardDescription,CardHeader,CardTitle} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tag, Coffee, Images, CheckCircle2,AlertCircle,Loader2 } from "lucide-react";
import type { CafeCompleteDraft,CafeTag,CafeCompleteSaveState } from '@/types/cafe';
import { tagService } from '@/service/tagService';
import {cafeService} from "@/service/cafeService"


export default function CafeCompleteCreatePage(){
    const navigate = useNavigate();
    const { id: cafeId } = useParams<{ id: string }>();
    const [availableTags, setAvailableTags] = useState<CafeTag[]>([]);
    const [loadingTags, setLoadingTags] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [draft, setDraft] = useState<CafeCompleteDraft>({
        tagIds: [],
        menuItems: [],
        images: [],
        primaryIndex: -1,
    });
    const [saveState,setSaveState] = useState<CafeCompleteSaveState>({
        tag: "pending",
        menuItems: "pending",
        images: "pending",
    })
    const saveStatusLabels: Record<
    keyof CafeCompleteSaveState,
    string
    > = {
        tag: "Danh sách tag",
        menuItems: "Menu",
        images: "Hình ảnh",
    };

    const statusLabels = {
        pending: "Chưa lưu",
        saving: "Đang lưu...",
        success: "Đã lưu",
        error: "Lưu thất bại",
        skipped: "Không có dữ liệu",
    };
    const [saveErrors, setSaveErrors] = useState<Partial<Record<keyof CafeCompleteSaveState, string>>>({});
    const updateDraft = <K extends keyof CafeCompleteDraft>(
        key: K,value:CafeCompleteDraft[K])=> {
            setDraft((prev) => ({
                ...prev,[key]: value,
            }));
    };
    // Chặn trường hợp người dùng nhấn nút liên tục trước khi React render lại
    const submittingRef = useRef(false);

    const validateDraft = (): boolean => {
    if (
        draft.menuItems.some(
            (item) =>
                !item.item_name.trim() ||
                !item.category.trim() ||
                !Number.isFinite(item.price) ||
                item.price < 0
        )
    ) {
        toast.error(
            "Vui lòng kiểm tra tên món, danh mục và giá bán."
        );
        return false;
    }

    if (
        draft.images.length > 0 &&
        (
            draft.primaryIndex < 0 ||
            draft.primaryIndex >= draft.images.length
        )
    ) {
        toast.error("Vui lòng chọn ảnh đại diện cho quán.");
        return false;
    }

    return true;
    };

    if (!cafeId) {
        return (
            <div className="p-6">
                <p className="text-destructive">
                    Không tìm thấy thông tin quán cafe.
                </p>
                <Button
                    variant="outline"
                    onClick={() => navigate("/cafes")}
                    className="mt-4"
                >
                    Quay lại danh sách
                </Button>
            </div>
        );
    }

    useEffect(() => {
        const fetchTags = async () => {
            try {
                setLoadingTags(true);
                const tags = await tagService.getAllTags();
                setAvailableTags(Array.isArray(tags) ? tags : []);
            } catch (error) {
                console.error("Lỗi khi tải danh sách tags:", error);
                toast.error("Không thể tải danh sách tags");
                setAvailableTags([]);
            } finally {
                setLoadingTags(false);
            }
        };
        fetchTags();
    },[])

    const handleComplete = async () => {
        if (submittingRef.current) return;

        if (!validateDraft()) return;

        submittingRef.current = true;
        setSubmitting(true);
        setSaveErrors({});

        // Giữ trạng thái mới nhất trong suốt quá trình lưu
        const currentState = { ...saveState };
        const currentErrors: Partial<
            Record<keyof CafeCompleteSaveState, string>
        > = {};

        const updateStatus = (
            key: keyof CafeCompleteSaveState,
            status: CafeCompleteSaveState[typeof key]
        ) => {
            currentState[key] = status;
            setSaveState({ ...currentState });
        };

        const saveSection = async (
            key: keyof CafeCompleteSaveState,
            hasData: boolean,
            action: () => Promise<unknown>
        ) => {
            // Không gửi lại nhóm đã lưu thành công
            if (currentState[key] === "success") return;

            // Không có dữ liệu thì bỏ qua
            if (!hasData) {
                updateStatus(key, "skipped");
                return;
            }

            updateStatus(key, "saving");

            try {
                await action();
                updateStatus(key, "success");
            } catch (error: unknown) {
                const message =
                    error instanceof Error
                        ? error.message
                        : "Đã xảy ra lỗi khi lưu dữ liệu.";

                updateStatus(key, "error");
                currentErrors[key] = message;
                setSaveErrors({ ...currentErrors });
            }
        };

        try {
            // 1. Lưu tags
            await saveSection(
                "tag",
                draft.tagIds.length > 0,
                () => tagService.assignTagsToCafe(cafeId, draft.tagIds)
            );

            // 2. Lưu menu
            await saveSection(
                "menuItems",
                draft.menuItems.length > 0,
                () =>
                    cafeService.createCafeMenuItems(cafeId, {
                        items: draft.menuItems,
                    })
            );

            // 3. Upload ảnh
            await saveSection(
                "images",
                draft.images.length > 0,
                () => {
                    const formData = new FormData();

                    draft.images.forEach((file) => {
                        formData.append("images", file);
                    });

                    formData.append(
                        "primaryIndex",
                        String(draft.primaryIndex)
                    );

                    return cafeService.uploadCafeImage(
                        cafeId,
                        draft.images,
                        draft.primaryIndex
                    );
                }
            );

            const hasError = Object.values(currentState).some(
                (status) => status === "error"
            );

            if (hasError) {
                toast.error(
                    "Một số dữ liệu chưa được lưu. Bạn có thể nhấn thử lại."
                );
            } else {
                toast.success("Hoàn tất thông tin quán cafe!");
            }
        } finally {
            submittingRef.current = false;
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold tracking-tight">
                        Hoàn thiện thông tin quán cafe
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Bổ sung tags, menu và hình ảnh cho quán cafe.
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Cafe ID: {cafeId}
                    </p>
                </div>

                <Button
                    variant="outline"
                    onClick={() => navigate("/cafes")}
                >
                    Quay lại
                </Button>
            </div>

            {/* Tags */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Tag className="size-5" />
                        <CardTitle>Tags quán cafe</CardTitle>
                    </div>
                    <CardDescription>
                        Chọn các đặc điểm phù hợp với quán cafe.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <CafeTagSelector
                        tags={availableTags}
                        selectedTagIds={draft.tagIds}
                        onChange={(value) =>
                            updateDraft("tagIds", value)
                        }
                    />
                </CardContent>
            </Card>

            {/* Menu */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Coffee className="size-5" />
                        <CardTitle>Menu quán cafe</CardTitle>
                    </div>
                    <CardDescription>
                        Quản lý danh sách đồ uống và giá bán.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <CafeMenuEditor
                        menuItems={draft.menuItems}
                        onChange={(value) =>
                            updateDraft("menuItems", value)
                        }
                    />
                </CardContent>
            </Card>

            {/* Images */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Images className="size-5" />
                        <CardTitle>Hình ảnh quán cafe</CardTitle>
                    </div>
                    <CardDescription>
                        Thêm hình ảnh và chọn ảnh đại diện cho quán.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <CafeImageUploader
                        images={draft.images}
                        primaryIndex={draft.primaryIndex}
                        onImagesChange={(value) =>updateDraft("images", value)}
                        onPrimaryChange={(index) =>updateDraft("primaryIndex", index)}
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Trạng thái hoàn tất</CardTitle>
                    <CardDescription>
                        Theo dõi tiến trình lưu thông tin quán cafe.
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                    {(Object.keys(saveStatusLabels) as Array<
                        keyof CafeCompleteSaveState
                    >).map((key) => (
                        <div
                            key={key}
                            className="flex items-center justify-between"
                        >
                            <span className="text-sm font-medium">
                                {saveStatusLabels[key]}
                            </span>

                            <div className="flex items-center gap-2">
                                {saveState[key] === "success" && (
                                    <CheckCircle2 className="size-4 Lưu thất bạitext-green-600" />
                                )}

                                {saveState[key] === "error" && (
                                    <AlertCircle className="size-4 text-destructive" />
                                )}

                                {saveState[key] === "saving" && (
                                    <Loader2 className="size-4 animate-spin" />
                                )}

                                <span className="text-sm text-muted-foreground">
                                    {statusLabels[saveState[key]]}
                                </span>
                            </div>

                            {saveErrors[key] && (
                                <p className="text-xs text-destructive">
                                    {saveErrors[key]}
                                </p>
                            )}
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Complete */}
            <div className="flex justify-end border-t pt-6">
                <Button
                    type="button"
                    onClick={handleComplete}
                    disabled={submitting}
                    className="w-full sm:w-auto"
                >
                    {submitting
                        ? "Đang lưu dữ liệu..."
                        : Object.values(saveState).some(
                            (status) => status === "error"
                        )
                            ? "Thử lưu lại"
                            : "Hoàn tất"}
                </Button>
            </div>
        </div>
    )
}