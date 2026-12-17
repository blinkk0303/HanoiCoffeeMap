import { useEffect, useState,type ChangeEvent } from "react";
import { ImagePlus, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CafeImageUploaderProps {
    images: File[];
    primaryIndex: number;
    onImagesChange: (images: File[]) => void;
    onPrimaryChange: (index: number) => void;
}
const MAX_IMAGES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
];

interface ImagePreview {
    file: File;
    url: string;
}

//component sẽ quản lý danh sách đối tượng File và trả về component cha.
//Mỗi ảnh được chọn sẽ được giữ dưới dạng File, còn ảnh xem trước sẽ sử dụng URL.createObjectURL().
const CafeImageUploader = ({
    images,
    primaryIndex,
    onImagesChange,
    onPrimaryChange,
}: CafeImageUploaderProps) => {
    const [previews,setPreviews] = useState<ImagePreview[]>([]);
    const [errors,setErrors] = useState<string[]>([]);

    // Tạo URL xem trước và giải phóng URL khi danh sách ảnh thay đổi
    useEffect(() => {
        const newPreviews = images.map((file) => ({
            file,
            url: URL.createObjectURL(file),
        }));

        setPreviews(newPreviews);

        return () => {
            newPreviews.forEach((preview) => {
                URL.revokeObjectURL(preview.url);
            });
        };
    }, [images]);

    //chọn ảnh
    const handleSelectImages = (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const selectedFiles = Array.from(event.target.files ?? []);
        const newErrors: string[] = [];
        const validFiles: File[] = [];

        let remainingSlots = MAX_IMAGES - images.length;

        selectedFiles.forEach((file) => {
            if (!ALLOWED_TYPES.includes(file.type)) {
                newErrors.push(
                    `${file.name}: Định dạng ảnh không được hỗ trợ.`
                );
                return;
            }

            if (file.size > MAX_FILE_SIZE) {
                newErrors.push(
                    `${file.name}: Ảnh vượt quá dung lượng 5 MB.`
                );
                return;
            }

            if (remainingSlots <= 0) {
                newErrors.push(
                    `Chỉ được phép tải lên tối đa ${MAX_IMAGES} ảnh.`
                );
                return;
            }

            validFiles.push(file);
            remainingSlots--;
        });

        if (validFiles.length > 0) {
            onImagesChange([...images, ...validFiles]);

            // Nếu chưa có ảnh đại diện, chọn ảnh đầu tiên
            if (primaryIndex < 0 && images.length + validFiles.length > 0) {
                onPrimaryChange(0);
            }
        }
        setErrors(newErrors);
        // Cho phép chọn lại cùng một file
        event.target.value = "";
    };

    // Xóa ảnh
    const handleRemoveImage = (index: number) => {
        const updatedImages = images.filter(
            (_, imageIndex) => imageIndex !== index
        );

        onImagesChange(updatedImages);

        if (updatedImages.length === 0) {
            onPrimaryChange(-1);
            return;
        }

        if (index === primaryIndex) {
            // Nếu xóa ảnh đại diện, chọn ảnh đầu tiên còn lại
            onPrimaryChange(0);
        } else if (index < primaryIndex) {
            // Điều chỉnh index vì danh sách đã bị dịch chuyển
            onPrimaryChange(primaryIndex - 1);
        }
    };
    return (
        <div className="space-y-5">

            {/* Header */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm text-muted-foreground">
                        Tải lên hình ảnh không gian, đồ uống và món ăn của quán.
                    </p>

                    <p className="mt-1 text-sm font-medium">
                        Đã chọn: {images.length}/{MAX_IMAGES} ảnh
                    </p>
                </div>

                <label>
                    <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        multiple
                        disabled={images.length >= MAX_IMAGES}
                        onChange={handleSelectImages}
                        className="hidden"
                    />

                    <span
                        className={`inline-flex h-9 cursor-pointer items-center justify-center rounded-md border px-3 text-sm font-medium transition-colors ${
                            images.length >= MAX_IMAGES
                                ? "cursor-not-allowed opacity-50"
                                : "hover:bg-muted"
                        }`}
                    >
                        <ImagePlus className="mr-2 size-4" />
                        Chọn hình ảnh
                    </span>
                </label>
            </div>

            {/* Hướng dẫn */}
            <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
                Hỗ trợ JPG, PNG, WEBP. Dung lượng tối đa 5 MB mỗi ảnh,
                tối đa 10 ảnh.
            </div>

            {/* Lỗi */}
            {errors.length > 0 && (
                <div className="space-y-1 rounded-md border border-destructive/30 bg-destructive/5 p-3">
                    {errors.map((error, index) => (
                        <p
                            key={index}
                            className="text-sm text-destructive"
                        >
                            {error}
                        </p>
                    ))}
                </div>
            )}

            {/* Danh sách ảnh */}
            {images.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-10 text-center">
                    <ImagePlus className="mb-3 size-10 text-muted-foreground" />

                    <p className="text-sm font-medium">
                        Chưa có hình ảnh nào
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                        Hãy chọn hình ảnh để thêm vào quán cafe.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {previews.map((preview, index) => {
                        const isPrimary = primaryIndex === index;

                        return (
                            <div
                                key={`${preview.file.name}-${preview.file.lastModified}-${index}`}
                                className={`overflow-hidden rounded-lg border ${
                                    isPrimary
                                        ? "border-primary ring-1 ring-primary"
                                        : ""
                                }`}
                            >
                                {/* Ảnh xem trước */}
                                <div className="relative aspect-square bg-muted">
                                    <img
                                        src={preview.url}
                                        alt={preview.file.name}
                                        className="size-full object-cover"
                                    />

                                    {isPrimary && (
                                        <span className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">
                                            <Star className="size-3 fill-current" />
                                            Ảnh đại diện
                                        </span>
                                    )}
                                </div>

                                {/* Thông tin và thao tác */}
                                <div className="space-y-2 p-2">
                                    <p
                                        className="truncate text-xs"
                                        title={preview.file.name}
                                    >
                                        {preview.file.name}
                                    </p>

                                    <p className="text-xs text-muted-foreground">
                                        {(preview.file.size / (1024 * 1024)).toFixed(2)} MB
                                    </p>

                                    <div className="flex items-center justify-between gap-1">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant={isPrimary ? "default" : "outline"}
                                            className="h-8 flex-1 text-xs"
                                            onClick={() => onPrimaryChange(index)}
                                        >
                                            <Star className="mr-1 size-3" />
                                            {isPrimary ? "Ảnh chính" : "Chọn làm chính"}
                                        </Button>

                                        <Button
                                            type="button"
                                            size="icon"
                                            variant="ghost"
                                            className="size-8 text-destructive hover:text-destructive"
                                            onClick={() => handleRemoveImage(index)}
                                            aria-label={`Xóa ${preview.file.name}`}
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default CafeImageUploader;
