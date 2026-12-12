import { useEffect, useState } from 'react'
import { getCharacter } from '../services/characterService'
import { updateEquipment } from '../services/inventoryService'

export default function CharacterPage() {
  const [character, setCharacter] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadCharacter = async () => {
    const data = await getCharacter()
    setCharacter(data)
  }

  useEffect(() => {
    const load = async () => {
      try {
        await loadCharacter()
      } catch {
        setError('No se ha podido cargar tu personaje.')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const handleEquipment = async (item) => {
    setError('')
    setSuccess('')
    setProcessing(item.id)

    const newEquipmentState = !item.is_equipped

    try {
      await updateEquipment(item.id, newEquipmentState)
      await loadCharacter()

      setSuccess(
        newEquipmentState
          ? '¡Objeto equipado correctamente!'
          : 'Has guardado el objeto en tu inventario.'
      )
    } catch {
      setError('No se ha podido actualizar el equipamiento.')
    } finally {
      setProcessing(null)
    }
  }

  if (loading) {
    return <p className="page-message">Cargando tu personaje...</p>
  }

  if (error && !character) {
    return <p className="error-message" role="alert">{error}</p>
  }

  return (
    <section className="character-section">
      <h2>Mi personaje</h2>

      <p className="character-intro">
        Tu aventura literaria también deja huella en este pequeño universo.
      </p>

      <div className="character-stats">
        <article className="character-stat">
          <span>Nivel</span>
          <strong>{character.level}</strong>
        </article>

        <article className="character-stat">
          <span>Experiencia</span>
          <strong>{character.experience} XP</strong>
        </article>

        <article className="character-stat">
          <span>Monedas</span>
          <strong>{character.coins}</strong>
        </article>
      </div>

      <div className="character-inventory">
        <h3>Mi inventario</h3>

        {error && <p className="error-message" role="alert">{error}</p>}
        {success && <p className="success-message" role="status">{success}</p>}

        {!character.inventory_items || character.inventory_items.length === 0 ? (
          <p>Todavía no tienes objetos en tu inventario.</p>
        ) : (
          <div className="inventory-list">
            {character.inventory_items.map((item) => (
              <article className="inventory-card" key={item.id}>
                <h4>{item.cosmetic_item?.name || 'Objeto cosmético'}</h4>

                <p>
                  {item.cosmetic_item?.description || 'Sin descripción disponible.'}
                </p>

                <span>
                  {item.is_equipped ? '✦ Equipado' : 'No equipado'}
                </span>

                <button
                  onClick={() => handleEquipment(item)}
                  disabled={processing !== null}
                >
                  {processing === item.id
                    ? 'Actualizando...'
                    : item.is_equipped
                      ? 'Desequipar'
                      : 'Equipar'}
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
