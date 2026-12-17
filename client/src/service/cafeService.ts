import { PaginatedResponse } from '@/types/pagination';
import api from '../lib/axios';
import type { Cafe,CafeDetailResponse, CreateCafeMenuItemsPayload, CreateCafePayload, CreateCafeResponse,UploadCafeImagesResponse } from '../types/cafe';

const BASE = '/admin/cafes';
export const cafeService = {
    getAllCafes: async(params?: any): Promise<PaginatedResponse<Cafe>> => {
        const response = await api.get<PaginatedResponse<Cafe>>(BASE, { params });
        return response.data;
    },
    getCafeDetails: async (cafeId: string): Promise<CafeDetailResponse> => {
        const res = await api.get<CafeDetailResponse>(`${BASE}/${cafeId}`);
        return res.data;
    },
    createCafe: async(payload: CreateCafePayload) : Promise<CreateCafeResponse>=>{
        const res = await api.post<CreateCafeResponse>(`${BASE}/create`,payload);
        console.log("CREATE CAFE RESPONSE",res)
        return res.data;
    },
    createCafeMenuItems: async(cafeId: string,payload: CreateCafeMenuItemsPayload) => {
        const res = await api.post(`${BASE}/${cafeId}/menu-items`,payload);
        console.log("menu-items created", res);
        return res.data;
    },
    uploadCafeImage: async(cafeId: string,files:File[],primaryIndex:number= -1 ): Promise<UploadCafeImagesResponse> => {
        const formData = new FormData();
        files.forEach((file) => {
        formData.append("images", file)
        })

        formData.append("primaryIndex",String(primaryIndex));
        const res = await api.post<UploadCafeImagesResponse>(`${BASE}/${cafeId}/images`,formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            }
        );
        return res.data;
    }
}