const vndFormatter = new Intl.NumberFormat('vi-VN', {maximumFractionDigits: 0});

export const formatCurrency = (amount: number | string | null | undefined): string => {
    if(amount === null || amount === undefined || String(amount).trim() === '') {
        return "Chưa cập nhật";
    }

    const numericAmount = Number(amount);
    if(!Number.isFinite(numericAmount)) return "Không hợp lệ";
    return `${vndFormatter.format(numericAmount)} ₫`;
};


export const parseCurrency = (value: string): number | null => {
    const digits = value.replace(/\D/g,"");
    return digits ? Number(digits) : null; 
};

export const formatCurrencyInput = (value: string | number | null | undefined): string => {
    if (value === null || value === undefined || value === '') return "";
    const digits = (typeof value === "number" ? String(Math.trunc(value)) : value).replace(/\D/g, "");
    return digits ? vndFormatter.format(Number(digits)) : "";
};