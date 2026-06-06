import { apiIa } from "../api/axios";
import { JobRole, Response } from "../types/interfaces";


export class JobRoleService {
    static async getByUser(): Promise<JobRole[]> {
        const response = await apiIa.get<Response<JobRole[]>>("api/job-roles/byuser");
        return response.data.message;
    }

    static async getById(id: number): Promise<JobRole> {
        const response = await apiIa.get<Response<JobRole>>(`/job-roles/${id}`);
        return response.data.message;
    }

    static async create(data: unknown) {
        const response = await apiIa.post<Response<JobRole>>("api/job-roles", data);
        return response.data.message;
    }

    static async update(id: number, data: unknown) {
        const response = await apiIa.put<Response<JobRole>>(`api/job-roles/${id}`, data);
        return response.data.message;
    }


    static async deleteSkill(jobRoleId: number, skill: string) {
        const response = await apiIa.delete(
            `/job-roles/${jobRoleId}/skills/${encodeURIComponent(skill)}`
        );

        return response.data;
    }

    static async changeStatus(id: number, status: string) {
        const response = await apiIa.patch(`/api/job-roles/${id}/status`, null, {
            params: { status },
        });

        return response.data.data;
    }

    static async generateJobRoleFromText(text: string) {
        const response = await apiIa.post<Response<JobRole>>(
            "/api/ia/generate-from-text",
            {
                text,
            }
        );
        return response.data.message;
    }
}