import { useEffect, useState } from 'react'
import { getCosmeticItems, purchaseItem } from '../services/shopService'
import { getCharacter } from '../services/characterService'
import { getMyInventory } from '../services/inventoryService'

export default function ShopPage() {
  const [items, setItems] = useState([])
  const [character, setCharacter] = useState(null)
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadShop = async () => {
    const [cosmeticItems, characterData, inventoryData] = await Promise.all([
      getCosmeticItems(),
      getCharacter(),
      getMyInventory(),
    ])

    setItems(cosmeticItems)
    setCharacter(characterData)
    setInventory(inventoryData)
  }

  useEffect(() => {
    const load = async () => {
      try {
        await loadShop()
      } catch {
        setError('No se ha podido cargar la tienda.')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const handlePurchase = async (item) => {
    setError('')
    setSuccess('')
    setPurchasing(item.id)

    try {
      await purchaseItem(item.id)
      await loadShop()
      setSuccess(`¡Has comprado ${item.name} correctamente!`)
        } catch (error) {
      if (error.response?.status === 409) {
        setError('No tienes monedas suficientes para comprar este objeto.')
      } else {
        setError('No se ha podido completar la compra.')
      }
    } finally {
      setPurchasing(null)
    }
  }

  if (loading) {
    return <p className="page-message">Preparando la tienda...</p>
  }

  if (!character) {
    return <p className="error-message" role="alert">{error}</p>
  }

  return (
    <section className="shop-section">
      <h2>La tienda mágica</h2>

      <p className="shop-intro">
        Descubre nuevos objetos para personalizar tu aventura literaria.
      </p>

      <div className="shop-balance">
        <span>✧ Tus monedas ✧</span>
        <strong>{character.coins}</strong>
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}
      {success && <p className="success-message" role="status">{success}</p>}

      <div className="shop-list">
        {items.length === 0 ? (
          <p>La tienda todavía no tiene objetos disponibles.</p>
        ) : (
          items.map((item) => {
            const ownedItem = inventory.find(
              (inventoryItem) => inventoryItem.cosmetic_item_id === item.id
            )

            return (
              <article className="shop-card" key={item.id}>
                <span className="shop-sparkle">✧</span>

                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <span className="shop-category">{item.category}</span>

                <div className="shop-price">
                  <strong>{item.price}</strong>
                  <span>monedas</span>
                </div>

                {ownedItem ? (
                  <span className="shop-owned">✦ Ya lo tienes</span>
                ) : (
                  <button
                    onClick={() => handlePurchase(item)}
                    disabled={purchasing !== null}
                  >
                    {purchasing === item.id ? 'Comprando...' : 'Comprar'}
                  </button>
                )}
              </article>
            )
          })
        )}
      </div>
    </section>
  )
}
