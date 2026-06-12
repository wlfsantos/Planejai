import type { SimulationFormData, SimulationRecord } from '@/data/simulation';

const LOCAL_STORAGE_KEY = 'simulation-data';
export const useSimulationStorage = () => {
  const saveFormData = (formData: SimulationFormData) => {
    const id = crypto.randomUUID();
    const record: SimulationRecord = {
      ...formData,
      id,
      createdAt: new Date().toISOString(),
    };

    const storage = localStorage.getItem(LOCAL_STORAGE_KEY);
    const savedData = storage ? (JSON.parse(storage) as SimulationRecord[]) : [];

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify([...savedData, record]));

    return id;
  };
  const getFormData = (id: string) => {
    const storage = localStorage.getItem(LOCAL_STORAGE_KEY);

    if (!storage) {
      return null;
    }

    const savedData = JSON.parse(storage) as SimulationRecord[];
    return savedData.find((record) => record.id === id) || null;
  };

  const getAllFormData = () => {
    const storage = localStorage.getItem(LOCAL_STORAGE_KEY);

    if (!storage) {
      return [];
    }

    return (JSON.parse(storage) as SimulationRecord[]).sort((a, b) =>
      (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
    );
  };

  const updateSimulation = (id: string, data: SimulationRecord) => {
    const storage = localStorage.getItem(LOCAL_STORAGE_KEY);
    const savedData = storage ? (JSON.parse(storage) as SimulationRecord[]) : [];

    const updated = savedData.map((record) => (record.id === id ? { ...data } : record));

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  };

  const appendChatMessage = (
    id: string,
    message: { id: string; role: 'user' | 'assistant'; content: string; createdAt: string }
  ) => {
    const storage = localStorage.getItem(LOCAL_STORAGE_KEY);

    if (!storage) {
      return;
    }

    const savedData = (JSON.parse(storage) as SimulationRecord[]).map((record) =>
      record.id === id
        ? {
            ...record,
            chatHistory: [...(record.chatHistory ?? []), message],
          }
        : record
    );

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(savedData));
  };

  const deleteFormData = (id: string) => {
    const storage = localStorage.getItem(LOCAL_STORAGE_KEY);

    if (!storage) {
      return;
    }

    const savedData = (JSON.parse(storage) as SimulationRecord[]).filter(
      (record) => record.id !== id
    );

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(savedData));
  };

  return {
    saveFormData,
    getFormData,
    getAllFormData,
    updateSimulation,
    appendChatMessage,
    deleteFormData,
  };
};
