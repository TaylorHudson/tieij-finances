export const usarMocks = String(import.meta.env.VITE_USE_MOCKS ?? 'false').trim().toLowerCase() === 'true'
