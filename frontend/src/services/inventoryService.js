import apiClient from './apiClient'

// Obtener los objetos del inventario del usuario.
export const getMyInventory = async () => {
  const response = await apiClient.get('/inventory')
  return response.data
}

// Equipar o desequipar un objeto.
export const updateEquipment = async (id, isEquipped) => {
  const response = await apiClient.patch(`/inventory/${id}`, {
    is_equipped: isEquipped,
  })

  return response.data
}
