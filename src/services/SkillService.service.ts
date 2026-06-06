import { api, apiIa } from "../api/axios";
import { ENDPOINTS } from "../api/endpoints";
import { PageResponse, Response, Skill } from "../types/interfaces";

export class SkillService {
    static async search(
        skill: string,
        page = 0,
        size = 20
    ): Promise<PageResponse<Skill>> {

        const response = await apiIa.get<Response<PageResponse<Skill>>>(
            ENDPOINTS.SKILLS.SEARCH(skill, page, size)
        );

        return response.data.message;
    }
}