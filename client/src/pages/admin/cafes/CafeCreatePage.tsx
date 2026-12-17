import React from 'react'
import { useForm,Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState,useEffect } from 'react';
import { cafeService } from '@/service/cafeService';
import { userService } from '@/service/userService';
import type { OwnerOption } from '@/types/user';
import type {CreateCafePayload} from "@/types/cafe";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import axios from "axios";
import { cafeCreateSchema,type CafeCreateFormInput, type CafeCreateFormValues } from '@/schemas/cafeSchemas';
import {ArrowLeft,Coffee,MapPin,Clock,Wallet,Loader2} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from '@/components/ui/switch';
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from "@/components/ui/select";
import CafeLocationPicker from "@/components/map/CafeLocationPicker";
import type {Coordinates} from "@/components/map/CafeLocationPicker";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { formatCurrencyInput } from '@/utils/formatters';

const CafeCreatePage = () => {
    const navigate = useNavigate();
    const [owners,setOwners] = useState<OwnerOption[]>([]);
    const [loadingOwners,setLoadingOwners] = useState(false);
    const [submitting, setSubmitting] = useState(false);


    const {
        register,handleSubmit,control,watch,setValue,formState:{errors},
        } = useForm<
        CafeCreateFormInput,
        unknown,
        CafeCreateFormValues
    >({
        resolver: zodResolver(cafeCreateSchema),
        defaultValues: {
            owner_id: "",
            name: "",
            description: "",
            address: "",
            district: "",
            latitude: "",
            longitude: "",
            phone: "",
            website: "",
            open_time: "",
            close_time: "",
            price_min: "",
            price_max: "",
            wifi: "",
            has_parking: false,
        },
    });
    const latitude = watch("latitude");
    const longitude = watch("longitude");

    const selectedLocation: Coordinates | null = 
    latitude !== "" &&
    longitude !== "" &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude)) &&
    Number(latitude) >= -90 &&
    Number(latitude) <= 90 &&
    Number(longitude) >= -180 &&
    Number(longitude) <= 180
        ? {
            lat: Number(latitude),
            lng: Number(longitude),
        }
        : null;

    const handleLocationChange = ({ lat, lng }: Coordinates) => {
        setValue("latitude",lat.toFixed(7),{
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue("longitude",lng.toFixed(7),{
            shouldValidate: true,
            shouldDirty: true,
        });
    }

    useEffect(() => {
        const fetchOwners = async() => {
            try{
                setLoadingOwners(true);
                const data = await userService.getAllOwner();
                console.log("Danh sách chủ quán",data);
                setOwners(data);
            }catch(error){
                console.error("Lỗi khi lấy chủ quán",error);
                setOwners([]);
            }finally{
                setLoadingOwners(false);
            }
        }
        fetchOwners();
    },[])

    const onSubmit = async (values: CafeCreateFormValues) => {
        console.log(values);
        try{
            setSubmitting(true);
            // 1. Chuyển values thành CreateCafePayload
            const payload: CreateCafePayload = {
                owner_id: values.owner_id,
                name: values.name,
                description: values.description ?? null,
                address: values.address,
                district: values.district,
                latitude: values.latitude,
                longitude: values.longitude,
                phone: values.phone ?? null,
                website: values.website ?? null,
                open_time: values.open_time ?? null,
                close_time: values.close_time ?? null,
                price_min: values.price_min,
                price_max: values.price_max,
                wifi: values.wifi ?? null,
                has_parking: values.has_parking,
            }
            // 2. Gọi cafeService.createCafe(payload)
            const res = await cafeService.createCafe(payload);
            toast.success(res.message || "Tạo quán cafe thành công");
            navigate(`/cafes/${res.data.id}/complete`);
        }catch(err){
            console.log("Lôi khi tạo quán cafe",err);
            const message = axios.isAxiosError(err) ? err.response?.data?.message : err instanceof Error ? err.message : undefined;
            toast.error(message || "Lỗi khi tạo quán cafe");
        }finally{
            setSubmitting(false);
        };
        
        
        // Bước tiếp theo:
        // 3. Nhận cafe_id
        // 4. Điều hướng sang trang hoàn thiện thông tin
    };

  return (
        <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => navigate(-1)}
                        type="button"
                    >
                        <ArrowLeft className="size-4" />
                    </Button>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Tạo quán cafe mới
                        </h1>

                        <p className="text-sm text-muted-foreground mt-1">
                            Thêm thông tin quán cafe vào hệ thống quản lý.
                        </p>
                    </div>
                </div>
            </div>

            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-6"
            >
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Coffee className="size-5 text-primary" />

                            <CardTitle>
                                Thông tin cơ bản
                            </CardTitle>
                        </div>

                        <CardDescription>
                            Thông tin nhận diện và chủ sở hữu quán cafe.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-5">

                        {/* Tên quán */}
                        <div className="space-y-2">
                            <Label htmlFor="name">
                                Tên quán cafe <span className="text-destructive">*</span>
                            </Label>

                            <Input
                                id="name"
                                placeholder="Ví dụ: Mơ Coffee & Bakery"
                                {...register("name")}
                                aria-invalid={!!errors.name}
                            />

                            {errors.name && (
                                <p className="text-sm text-destructive">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        {/* Chủ sở hữu */}
                        <div className="space-y-2">
                            <Label>
                                Chủ sở hữu <span className="text-destructive">*</span>
                            </Label>

                            <Controller
                                name="owner_id"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        value={field.value || ""}
                                        onValueChange={field.onChange}
                                        disabled={loadingOwners || submitting}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue
                                                placeholder={
                                                    loadingOwners
                                                        ? "Đang tải danh sách chủ quán..."
                                                        : "Chọn chủ sở hữu"
                                                }
                                            />
                                        </SelectTrigger>

                                        <SelectContent>
                                            {Array.isArray(owners) && owners.length > 0 ? (
                                                owners.map((owner) => (
                                                <SelectItem key={owner.id} value={String(owner.id)}>
                                                    {owner.full_name} ({owner.email})
                                                </SelectItem>
                                                ))
                                            ) : (
                                                <div className="py-2 px-3 text-sm text-muted-foreground">
                                                {loadingOwners ? "Đang tải..." : "Không có chủ sở hữu nào"}
                                                </div>
                                            )}
                                        </SelectContent>
                                    </Select>
                                )}
                            />

                            {errors.owner_id && (
                                <p className="text-sm text-destructive">
                                    {errors.owner_id.message}
                                </p>
                            )}

                            {!loadingOwners && owners.length === 0 && (
                                <p className="text-sm text-muted-foreground">
                                    Hiện chưa có tài khoản chủ quán nào.
                                </p>
                            )}
                        </div>

                        {/* Mô tả */}
                        <div className="space-y-2">
                            <Label htmlFor="description">
                                Mô tả quán cafe
                            </Label>

                            <Textarea
                                id="description"
                                placeholder="Giới thiệu về không gian, phong cách và đặc điểm của quán..."
                                rows={4}
                                {...register("description")}
                            />

                            {errors.description && (
                                <p className="text-sm text-destructive">
                                    {errors.description.message}
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <MapPin className="size-5 text-primary" />

                            <CardTitle>
                                Địa chỉ và vị trí
                            </CardTitle>
                        </div>

                        <CardDescription>
                            Địa chỉ và tọa độ địa lý dùng để xác định vị trí quán trên bản đồ.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-5">

                        {/* Địa chỉ */}
                        <div className="space-y-2">
                            <Label htmlFor="address">
                                Địa chỉ <span className="text-destructive">*</span>
                            </Label>

                            <Input
                                id="address"
                                placeholder="Số nhà, tên đường..."
                                {...register("address")}
                                aria-invalid={!!errors.address}
                            />

                            {errors.address && (
                                <p className="text-sm text-destructive">
                                    {errors.address.message}
                                </p>
                            )}
                        </div>

                        {/* Quận huyện */}
                        <div className="space-y-2">
                            <Label htmlFor="district">
                                Quận / Huyện <span className="text-destructive">*</span>
                            </Label>

                            <Input
                                id="district"
                                placeholder="Ví dụ: Cầu Giấy"
                                {...register("district")}
                                aria-invalid={!!errors.district}
                            />

                            {errors.district && (
                                <p className="text-sm text-destructive">
                                    {errors.district.message}
                                </p>
                            )}
                        </div>

                        {/* Tọa độ */}
                        {/* <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            <div className="space-y-2">
                                <Label htmlFor="latitude">
                                    Latitude (Vĩ độ) <span className="text-destructive">*</span>
                                </Label>

                                <Input
                                    id="latitude"
                                    placeholder="Ví dụ: 21.028511"
                                    {...register("latitude")}
                                    aria-invalid={!!errors.latitude}
                                />

                                {errors.latitude && (
                                    <p className="text-sm text-destructive">
                                        {errors.latitude.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="longitude">
                                    Longitude (Kinh độ) <span className="text-destructive">*</span>
                                </Label>

                                <Input
                                    id="longitude"
                                    placeholder="Ví dụ: 105.804817"
                                    {...register("longitude")}
                                    aria-invalid={!!errors.longitude}
                                />

                                {errors.longitude && (
                                    <p className="text-sm text-destructive">
                                        {errors.longitude.message}
                                    </p>
                                )}
                            </div>
                        </div> */}
                        {/* Chọn vị trí trên bản đồ */}
                        <div className="space-y-3">
                            <div>
                                <Label>
                                    Vị trí quán cafe{" "}
                                    <span className="text-destructive">*</span>
                                </Label>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Nhấn vào bản đồ để chọn vị trí hoặc kéo Marker
                                    để điều chỉnh vị trí chính xác.
                                </p>
                            </div>

                            <CafeLocationPicker
                                value={selectedLocation}
                                onChange={handleLocationChange}
                            />

                            {/* Hiển thị lỗi tọa độ */}
                            {(errors.latitude || errors.longitude) && (
                                <div className="space-y-1">
                                    {errors.latitude && (
                                        <p className="text-sm text-destructive">
                                            {errors.latitude.message}
                                        </p>
                                    )}

                                    {errors.longitude && (
                                        <p className="text-sm text-destructive">
                                            {errors.longitude.message}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Clock className="size-5 text-primary" />

                            <CardTitle>
                                Liên hệ và thời gian hoạt động
                            </CardTitle>
                        </div>

                        <CardDescription>
                            Thông tin liên hệ và thời gian phục vụ của quán.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            {/* Phone */}
                            <div className="space-y-2">
                                <Label htmlFor="phone">
                                    Số điện thoại
                                </Label>

                                <Input
                                    id="phone"
                                    placeholder="0123456789"
                                    {...register("phone")}
                                    aria-invalid={!!errors.phone}
                                />

                                {errors.phone && (
                                    <p className="text-sm text-destructive">
                                        {errors.phone.message}
                                    </p>
                                )}
                            </div>

                            {/* Website */}
                            <div className="space-y-2">
                                <Label htmlFor="website">
                                    Website
                                </Label>

                                <Input
                                    id="website"
                                    placeholder="https://example.com"
                                    {...register("website")}
                                    aria-invalid={!!errors.website}
                                />

                                {errors.website && (
                                    <p className="text-sm text-destructive">
                                        {errors.website.message}
                                    </p>
                                )}
                            </div>

                            {/* Open time */}
                            <div className="space-y-2">
                                <Label htmlFor="open_time">
                                    Giờ mở cửa
                                </Label>

                                <Input
                                    id="open_time"
                                    type="time"
                                    {...register("open_time")}
                                    aria-invalid={!!errors.open_time}
                                />

                                {errors.open_time && (
                                    <p className="text-sm text-destructive">
                                        {errors.open_time.message}
                                    </p>
                                )}
                            </div>

                            {/* Close time */}
                            <div className="space-y-2">
                                <Label htmlFor="close_time">
                                    Giờ đóng cửa
                                </Label>

                                <Input
                                    id="close_time"
                                    type="time"
                                    {...register("close_time")}
                                    aria-invalid={!!errors.close_time}
                                />

                                {errors.close_time && (
                                    <p className="text-sm text-destructive">
                                        {errors.close_time.message}
                                    </p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* ================================== */}
                {/* 04. TIỆN ÍCH VÀ GIÁ */}
                {/* ================================== */}

                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Wallet className="size-5 text-primary" />

                            <CardTitle>
                                Tiện ích và giá
                            </CardTitle>
                        </div>

                        <CardDescription>
                            Khoảng giá và các tiện ích hiện có tại quán.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-5">

                        {/* Price */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            <div className="space-y-2">
                                <Label htmlFor="price_min">
                                    Giá thấp nhất (VNĐ) <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="price_min"
                                    type="number"
                                    min="0"
                                    placeholder="25000"
                                    {...register("price_min")}
                                    aria-invalid={!!errors.price_min}
                                />

                                {errors.price_min && (
                                    <p className="text-sm text-destructive">
                                        {errors.price_min.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="price_max">
                                    Giá cao nhất (VNĐ) <span className="text-destructive">*</span>
                                </Label>

                                <Input
                                    id="price_max"
                                    type="number"
                                    min="0"
                                    placeholder="79000"
                                    {...register("price_max")}
                                    aria-invalid={!!errors.price_max}
                                />

                                {errors.price_max && (
                                    <p className="text-sm text-destructive">
                                        {errors.price_max.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Wifi */}
                        <div className="space-y-2">
                            <Label htmlFor="wifi">
                                Thông tin Wifi
                            </Label>

                            <Input
                                id="wifi"
                                placeholder="Ví dụ: Có Wifi miễn phí"
                                {...register("wifi")}
                                aria-invalid={!!errors.wifi}
                            />

                            {errors.wifi && (
                                <p className="text-sm text-destructive">
                                    {errors.wifi.message}
                                </p>
                            )}
                        </div>

                        {/* Parking */}
                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div className="space-y-1">
                                <Label htmlFor="has_parking">
                                    Có bãi đỗ xe
                                </Label>

                                <p className="text-sm text-muted-foreground">
                                    Quán có khu vực đỗ xe dành cho khách hàng.
                                </p>
                            </div>

                            <Controller
                                name="has_parking"
                                control={control}
                                render={({ field }) => (
                                    <Switch
                                        id="has_parking"
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                        disabled={submitting}
                                    />
                                )}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* ================================== */}
                {/* FORM ACTIONS */}
                {/* ================================== */}

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={submitting}
                        onClick={() => navigate("/cafes")}
                    >
                        Hủy
                    </Button>

                    <Button
                        type="submit"
                        disabled={submitting || loadingOwners || owners.length === 0}
                    >
                        {submitting && (
                            <Loader2 className="mr-2 size-4 animate-spin" />
                        )}

                        {submitting ? "Đang tạo..." : "Tạo quán cafe"}
                    </Button>
                </div>
            </form>
        </div>
    );
};


export default CafeCreatePage