import React, { useState, useEffect } from 'react';
import { ModuleLayout } from '../../../components/layout/ModuleLayout';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import {
  aiProviderConfigService,
  type AiProviderType,
  type AiProviderConfigDto,
  type UpsertAiProviderConfigDto,
} from '../../../services/aiProviderConfigService';

const PROVIDERS: { value: AiProviderType; label: string; needsKey: boolean; needsBaseUrl: boolean }[] = [
  { value: 'OPENAI', label: 'OpenAI (GPT-4, etc.)', needsKey: true, needsBaseUrl: false },
  { value: 'ANTHROPIC', label: 'Anthropic (Claude)', needsKey: true, needsBaseUrl: false },
  { value: 'AZURE_OPENAI', label: 'Azure OpenAI', needsKey: true, needsBaseUrl: true },
  { value: 'OLLAMA', label: 'Ollama (local)', needsKey: false, needsBaseUrl: true },
  { value: 'OTHER', label: 'Outro (API compatível OpenAI)', needsKey: true, needsBaseUrl: true },
];

export const SettingsAiConnect: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [config, setConfig] = useState<AiProviderConfigDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ ok: boolean; message?: string } | null>(null);

  const [provider, setProvider] = useState<AiProviderType>('OPENAI');
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [model, setModel] = useState('');

  useEffect(() => {
    aiProviderConfigService
      .getActive()
      .then((c) => {
        setConfig(c);
        if (c) {
          setProvider(c.provider);
          setBaseUrl(c.baseUrl ?? '');
          setModel(c.model ?? '');
        }
      })
      .catch(() => setConfig(null))
      .finally(() => setLoading(false));
  }, []);

  const currentProviderMeta = PROVIDERS.find((p) => p.value === provider);

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      const dto: UpsertAiProviderConfigDto = {
        provider,
        isActive: true,
      };
      if (currentProviderMeta?.needsKey && apiKey.trim()) dto.apiKey = apiKey.trim();
      if (currentProviderMeta?.needsBaseUrl && baseUrl.trim()) dto.baseUrl = baseUrl.trim();
      if (model.trim()) dto.model = model.trim();
      const saved = await aiProviderConfigService.upsert(dto);
      setConfig(saved);
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setError(null);
    setTestResult(null);
    setTesting(true);
    try {
      const result = await aiProviderConfigService.testConnection();
      setTestResult(result);
      if (result.ok) setStep(4);
    } catch (err) {
      setTestResult({ ok: false, message: err instanceof Error ? err.message : 'Erro ao testar' });
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <ModuleLayout moduleId="settings">
        <div className="space-y-6">
          <PageHeader title="Conectar IA" subtitle="Carregando..." />
          <Card className="p-6">Aguarde...</Card>
        </div>
      </ModuleLayout>
    );
  }

  return (
    <ModuleLayout moduleId="settings">
      <div className="space-y-6">
        <PageHeader
          title="Conectar IA"
          subtitle="Configure um provedor de IA para o chatbot e análises. Conecte OpenAI, Anthropic, Ollama ou outro compatível."
        />

        <div className="max-w-2xl">
          <div className="flex gap-2 mb-6">
            {([1, 2, 3, 4] as const).map((s) => (
              <div
                key={s}
                className={`h-2 flex-1 rounded ${
                  step >= s ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>

          {step === 1 && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Escolha o provedor</h3>
              <div className="space-y-2">
                {PROVIDERS.map((p) => (
                  <label
                    key={p.value}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer ${
                      provider === p.value ? 'border-blue-600 bg-blue-50' : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="provider"
                      value={p.value}
                      checked={provider === p.value}
                      onChange={() => setProvider(p.value)}
                      className="sr-only"
                    />
                    <span className="font-medium text-gray-900">{p.label}</span>
                  </label>
                ))}
              </div>
              <div className="mt-6 flex justify-end">
                <Button variant="primary" onClick={() => setStep(2)}>
                  Continuar
                </Button>
              </div>
            </Card>
          )}

          {step === 2 && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuração</h3>
              {error && (
                <div className="mb-4 p-3 rounded bg-red-50 text-red-800 text-sm">{error}</div>
              )}
              <div className="space-y-4">
                {currentProviderMeta?.needsKey && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Chave da API (API Key)
                    </label>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="sk-..."
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                )}
                {currentProviderMeta?.needsBaseUrl && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      URL base (opcional para OpenAI/Anthropic)
                    </label>
                    <input
                      type="url"
                      value={baseUrl}
                      onChange={(e) => setBaseUrl(e.target.value)}
                      placeholder={
                        provider === 'OLLAMA'
                          ? 'http://localhost:11434'
                          : 'https://sua-instancia.openai.azure.com'
                      }
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Modelo (opcional)
                  </label>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder={
                      provider === 'OPENAI'
                        ? 'gpt-4o-mini'
                        : provider === 'OLLAMA'
                          ? 'llama2'
                          : 'nome-do-modelo'
                    }
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-between">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Voltar
                </Button>
                <Button variant="primary" onClick={handleSave} isLoading={saving}>
                  Salvar e testar conexão
                </Button>
              </div>
            </Card>
          )}

          {step === 3 && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Testar conexão</h3>
              {testResult && (
                <div
                  className={`mb-4 p-3 rounded text-sm ${
                    testResult.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                  }`}
                >
                  {testResult.ok ? 'Conexão OK.' : testResult.message}
                </div>
              )}
              <p className="text-gray-600 mb-4">
                Clique em Testar para verificar se o provedor está acessível. Para OpenAI, Azure e
                Ollama o teste envia uma requisição mínima.
              </p>
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(2)}>
                  Voltar
                </Button>
                <Button variant="primary" onClick={handleTest} isLoading={testing}>
                  Testar conexão
                </Button>
              </div>
            </Card>
          )}

          {step === 4 && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuração concluída</h3>
              <p className="text-gray-600 mb-4">
                O provedor de IA está ativo. O chatbot e as análises assistidas passam a usar o
                modelo configurado.
              </p>
              {config && (
                <p className="text-sm text-gray-500">
                  Provedor: {config.provider} {config.model ? `- Modelo: ${config.model}` : ''}
                </p>
              )}
              <div className="mt-6">
                <Button variant="outline" onClick={() => { setStep(1); setTestResult(null); }}>
                  Configurar outro provedor
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </ModuleLayout>
  );
};
