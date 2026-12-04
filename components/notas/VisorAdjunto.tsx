'use client'

import { useEffect } from 'react'
import Modal from '@/components/ui/modal/Modal'
import Spinner from '@/components/ui/Spinner'

interface VisorAdjuntoProps {
  tituloNota: string
  nombreArchivo?: string
  url?: string
  cargando: boolean
  error: boolean
  onCerrar: () => void
}

export default function VisorAdjunto({
  tituloNota,
  nombreArchivo,
  url,
  cargando,
  error,
  onCerrar,
}: VisorAdjuntoProps) {
  useEffect(() => {
    const cerrarConEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCerrar()
    }

    window.addEventListener('keydown', cerrarConEscape)
    return () => window.removeEventListener('keydown', cerrarConEscape)
  }, [onCerrar])

  return (
    <Modal onClose={onCerrar} maxWidth='max-w-5xl'>
      <div role='dialog' aria-modal='true' aria-label={`Imagen de ${tituloNota}`}>
        <div className='mb-4 flex items-start justify-between gap-4'>
          <div className='min-w-0'>
            <h2 className='truncate text-lg font-bold text-slate-900 dark:text-slate-100'>
              {tituloNota}
            </h2>
            {nombreArchivo && (
              <p className='truncate text-sm text-slate-500 dark:text-slate-400'>
                {nombreArchivo}
              </p>
            )}
          </div>
          <button
            type='button'
            onClick={onCerrar}
            className='shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100'
          >
            Cerrar
          </button>
        </div>

        <div className='flex min-h-52 items-center justify-center rounded-xl bg-slate-100 p-3 dark:bg-slate-900'>
          {cargando ? (
            <div className='flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400'>
              <Spinner size={16} />
              Cargando imagen...
            </div>
          ) : error || !url ? (
            <p className='text-sm text-slate-500 dark:text-slate-400'>
              No se pudo cargar la imagen.
            </p>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt={`Imagen adjunta de ${tituloNota}`}
              className='max-h-[65vh] w-full object-contain'
            />
          )}
        </div>
      </div>
    </Modal>
  )
}
