
import { z } from "zod";

const optionalText = z.preprocess(
    (value) => {
        if (typeof value === "string" && value.trim() === "") {
            return undefined;
        }

        return value;
    },
    z.string().trim().optional()
);

const requiredNumber = z.preprocess(
    (value) =>
        value === "" || value === null || value === undefined
            ? Number.NaN
            : Number(value),
    z.number()
        .finite("Vui lòng nhập giá hợp lệ")
        .nonnegative("Giá không được âm")
);

export const cafeCreateSchema = z.object({
    owner_id: z.string().uuid("Vui lòng chọn chủ quán"),

    name: z.string()
        .trim()
        .min(2, "Tên quán phải có ít nhất 2 ký tự")
        .max(100, "Tên quán không được vượt quá 100 ký tự"),

    description: optionalText,

    address: z.string()
        .trim()
        .min(1, "Vui lòng nhập địa chỉ"),

    district: z.string()
        .trim()
        .min(1, "Vui lòng chọn quận/huyện"),

    latitude: z.string()
        .trim()
        .refine(
            (value) => value !== "" && Number.isFinite(Number(value))
                && Number(value) >= -90 && Number(value) <= 90,
            "Vĩ độ không hợp lệ"
        ),

    longitude: z.string()
        .trim()
        .refine(
            (value) => value !== "" && Number.isFinite(Number(value))
                && Number(value) >= -180 && Number(value) <= 180,
            "Kinh độ không hợp lệ"
        ),

    phone: optionalText.refine(
        (value) => !value || /^[0-9+()\-\s]{9,15}$/.test(value),
        "Số điện thoại không hợp lệ"
    ),

    website: optionalText.refine(
        (value) => {
            if (!value) return true;

            try {
                const url = new URL(value);
                return ["http:", "https:"].includes(url.protocol);
            } catch {
                return false;
            }
        },
        "Website không hợp lệ"
    ),

    open_time: optionalText.refine(
        (value) => !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value),
        "Giờ mở cửa không hợp lệ"
    ),

    close_time: optionalText.refine(
        (value) => !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value),
        "Giờ đóng cửa không hợp lệ"
    ),
    price_min: requiredNumber,
    price_max: requiredNumber,
    wifi: optionalText,
    has_parking: z.boolean(),
}).refine(
    (data) => data.price_max >= data.price_min,
    {
        message: "Giá tối đa phải lớn hơn hoặc bằng giá tối thiểu",
        path: ["price_max"],
    }
);

// Dữ liệu trước khi validate
export type CafeCreateFormInput = z.input<typeof cafeCreateSchema>;

// Dữ liệu sau khi validate
export type CafeCreateFormValues = z.output<typeof cafeCreateSchema>;
