export interface Transaction {
    id: number;
    amount: number;
    currency: string;
    category?: {
        id: number;
        name: string;
        icon: string;
        color: string;
        type: "income" | "expense";
        parentId?: number | null;
        children?: Array<{ id: number; name: string }>;
    };
    transactionDate: string;
    note?: string;
    location?: string;
    receiptImage?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface Filter {
    search: string;
    categoryId: number | null;
    startDate: string | null;
    endDate: string | null;
    minAmount: number | null;
    maxAmount: number | null;
    sortBy: "date" | "amount" | "category";
    sortOrder: "asc" | "desc";
}

export interface Statistics {
    total: number;
    count: number;
    average: number;
    min: number;
    max: number;
}
