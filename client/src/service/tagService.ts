import api from '../lib/axios';
import { PaginatedResponse } from '@/types/pagination';
import {CafeTag,CreateCafeTagPayload,UpdateCafeTagPayload,AssignCafeTagsPayload,GetCafeTagsResponse,CafeTagResponse, AssignCafeTagsResponse} from '../types/cafe'

const BASE_TAG = '/tags';
const BASE_TAG_ADMIN = '/admin/tags'

export const tagService = {
    getAllTags: async(): Promise<CafeTag[]> => {
        const {data} = await api.get<GetCafeTagsResponse>(`${BASE_TAG}`)
        console.log("abcac",data)
        return data.data;
    },

    createTag: async(payload:CreateCafeTagPayload): Promise<CafeTag>=>{
        const {data} = await api.post<CafeTagResponse>(`${BASE_TAG_ADMIN}`,payload);
        return data.data;
    },

    assignTagsToCafe: async(cafeId:string,tagIds: string[]): Promise<CafeTag[]>=> {
        const payload: AssignCafeTagsPayload = {tagIds};
        const {data} = await api.put<AssignCafeTagsResponse>(`${BASE_TAG_ADMIN}/${cafeId}`,payload);
        return data.data;
    },
}