import apiClient from './apiClient'

// Obtener los objetos disponibles en la tienda.
export const getCosmeticItems = async () => {
  const response = await apiClient.get('/cosmetic-items')
  return response.data
}

// Comprar un objeto cosmético.
export const purchaseItem = async (cosmeticItemId) => {
  const response = await apiClient.post('/inventory', {
    cosmetic_item_id: cosmeticItemId,
  })

  return response.data
}
