// Định nghĩa interface bọc chung 
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}