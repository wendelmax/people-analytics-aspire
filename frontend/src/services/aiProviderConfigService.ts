import apiClient from '../api/client';

export type AiProviderType = 'OPENAI' | 'ANTHROPIC' | 'AZURE_OPENAI' | 'OLLAMA' | 'OTHER';

export interface AiProviderConfigDto {
  id: string;
  provider: AiProviderType;
  baseUrl: string | null;
  model: string | null;
  isActive: boolean;
  configured: boolean;
}

export interface UpsertAiProviderConfigDto {
  provider: AiProviderType;
  apiKey?: string | null;
  baseUrl?: string | null;
  model?: string | null;
  isActive?: boolean;
}

export const aiProviderConfigService = {
  getActive: async (): Promise<AiProviderConfigDto | null> => {
    const res = await apiClient.get<AiProviderConfigDto | null>('/settings/ai-provider');
    return res.data;
  },

  list: async (): Promise<AiProviderConfigDto[]> => {
    const res = await apiClient.get<AiProviderConfigDto[]>('/settings/ai-provider/list');
    return res.data;
  },

  get: async (id: string): Promise<AiProviderConfigDto> => {
    const res = await apiClient.get<AiProviderConfigDto>(`/settings/ai-provider/${id}`);
    return res.data;
  },

  upsert: async (dto: UpsertAiProviderConfigDto): Promise<AiProviderConfigDto> => {
    const res = await apiClient.put<AiProviderConfigDto>('/settings/ai-provider', dto);
    return res.data;
  },

  testConnection: async (): Promise<{ ok: boolean; message?: string }> => {
    const res = await apiClient.post<{ ok: boolean; message?: string }>('/settings/ai-provider/test');
    return res.data;
  },
};
