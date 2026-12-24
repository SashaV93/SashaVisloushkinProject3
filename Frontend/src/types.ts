export interface User {
    userId: number;
    firstName: string;
    lastName: string;
    email: string;
    role: "user" | "admin";
}

export interface Session {
    user: User;
    token: string;
}

export interface Vacation {
    vacationId: number;
    destination: string;
    description: string;
    startDate: string;  // YYYY-MM-DD
    endDate: string;
    price: number;
    imageName: string;
    likesCount: number;
    isLiked: boolean;
}

export type VacationFilter = "all" | "liked" | "active" | "upcoming";

export interface VacationsPage {
    vacations: Vacation[];
    total: number;
    page: number;
    pages: number;
}

export interface ReportRow {
    vacationId: number;
    destination: string;
    likes: number;
}
