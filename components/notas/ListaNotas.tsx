'use client'

import { useNotasContext } from '@/context/notas/NotasContext'
import NotaForm from '@/components/notas/NotaForm'
import VisorAdjunto from '@/components/notas/VisorAdjunto'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import { Nota } from '@/types/nota'
import { descargarNotasPdf } from '@/lib/descargarNotasPdf'
import { obtenerNotas as obtenerNotasAPI } from '@/services/notasService'
import { AnimatePresence, motion } from 'motion/react'
import { Download, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'

export default function ListaNotas() {
  const {
    notas,
    modal,
    notaAEliminar,
    abrirModalCrear,
    abrirModalEditar,
    pedirConfirmacionEliminar,
    cancelarEliminar,
    confirmarEliminar,
  } = useNotasContext()

  const [botonHoverId, setBotonHoverId] = useState<string | null>(null)
  const [eliminando, setEliminando] = useState(false)
  const [descargandoPdf, setDescargandoPdf] = useState(false)
  const [adjuntoAbierto, setAdjuntoAbierto] = useState<Nota | null>(null)
  const [cargandoAdjunto, setCargandoAdjunto] = useState(false)
  const [errorAdjunto, setErrorAdjunto] = useState(false)
  const solicitudAdjuntoRef = useRef(0)

  const handleClickEliminar = (e: React.MouseEvent, nota: Nota) => {
    e.stopPropagation()
    pedirConfirmacionEliminar(nota)
  }

  const abrirAdjunto = async (e: React.MouseEvent, nota: Nota) => {
    e.stopPropagation()
    const solicitudActual = ++solicitudAdjuntoRef.current
    setAdjuntoAbierto(nota)
    setCargandoAdjunto(true)
    setErrorAdjunto(false)

    try {
      const notasActuales = await obtenerNotasAPI()
      const notaActual = notasActuales.find((actual) => actual.noteId === nota.noteId)

      if (!notaActual?.adjuntoUrl) throw new Error('Imagen no disponible')

      if (solicitudActual !== solicitudAdjuntoRef.current) return
      setAdjuntoAbierto(notaActual)
    } catch (error) {
      console.error('Error al cargar el adjunto:', error)
      if (solicitudActual === solicitudAdjuntoRef.current) setErrorAdjunto(true)
    } finally {
      if (solicitudActual === solicitudAdjuntoRef.current) setCargandoAdjunto(false)
    }
  }

  const cerrarAdjunto = () => {
    solicitudAdjuntoRef.current += 1
    setAdjuntoAbierto(null)
    setErrorAdjunto(false)
  }

  const handleConfirmarEliminar = async () => {
    try {
      setEliminando(true)
      await confirmarEliminar()
    } catch (error) {
      console.error('Error al eliminar la nota:', error)
      toast.error('No se pudo eliminar la nota')
    } finally {
      setEliminando(false)
    }
  }

  const handleDescargarNotas = async () => {
    try {
      setDescargandoPdf(true)
      const tieneAdjuntos = notas.some((nota) => nota.adjuntoRuta)
      const notasParaPdf = tieneAdjuntos ? await obtenerNotasAPI() : notas
      await descargarNotasPdf(notasParaPdf)
      toast.success('PDF descargado')
    } catch (error) {
      console.error('Error al generar el PDF:', error)
      toast.error('No se pudo generar el PDF')
    } finally {
      setDescargandoPdf(false)
    }
  }

  return (
    <>
      <div className='flex flex-col sm:flex-row justify-end gap-3 mb-6'>
        <Button
          onClick={handleDescargarNotas}
          icon={descargandoPdf ? <Spinner size={16} /> : <Download size={18} />}
          variant='ghost'
          disabled={notas.length === 0 || descargandoPdf}
          className='w-full sm:w-auto'
        >
          {descargandoPdf ? 'Generando PDF...' : 'Descargar notas'}
        </Button>

        <Button
          onClick={abrirModalCrear}
          icon={<Plus size={18} />}
          variant='indigo'
          className='w-full sm:w-auto'
        >
          Nueva nota
        </Button>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
        {notas.map((nota) => {
          const botonActivo = botonHoverId === nota.noteId

          return (
            <motion.div
              key={nota.noteId}
              whileHover={botonActivo ? {} : { y: -4, rotate: -1, scale: 1.02 }}
              animate={botonActivo ? { y: 0, rotate: 0, scale: 1 } : undefined}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className='bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 p-4 shadow-sm hover:shadow-lg dark:shadow-none dark:hover:shadow-black/30 transition-shadow cursor-pointer relative'
              onClick={() => abrirModalEditar(nota)}
            >
              <motion.button
                onClick={(e) => handleClickEliminar(e, nota)}
                onMouseEnter={() => setBotonHoverId(nota.noteId)}
                onMouseLeave={() => setBotonHoverId(null)}
                whileHover={{ scale: 1.25 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                className='absolute top-3 right-3 z-10 p-2 rounded-full text-red-500 dark:text-red-400 bg-white/80 dark:bg-slate-800/80 sm:bg-transparent sm:dark:bg-transparent hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors'
              >
                <Trash2 size={16} />
              </motion.button>
              {nota.adjuntoUrl && (
                <button
                  type='button'
                  onClick={(e) => void abrirAdjunto(e, nota)}
                  className='mb-3 block h-40 w-full overflow-hidden rounded-lg bg-slate-100 text-left dark:bg-slate-900'
                  aria-label={`Ver imagen adjunta de ${nota.titulo}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={nota.adjuntoUrl}
                    alt={nota.adjuntoNombre ?? `Imagen adjunta de ${nota.titulo}`}
                    className='h-full w-full object-cover'
                  />
                </button>
              )}
              <h2 className='font-semibold text-slate-900 dark:text-slate-100 mb-2 pr-6'>
                {nota.titulo}
              </h2>
              <p className='text-slate-600 dark:text-slate-300 text-sm'>
                {nota.cuerpo}
              </p>
              <span className='text-xs text-slate-400 dark:text-slate-500 mt-3 block'>
                {nota.actualizadoEn ? 'Editado: ' : 'Creado: '}
                {new Date(
                  nota.actualizadoEn ?? nota.creadoEn,
                ).toLocaleDateString('es-CL', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  timeZone: 'America/Santiago',
                })}
              </span>
            </motion.div>
          )
        })}
      </div>

      <AnimatePresence>
        {modal.tipo !== 'cerrado' && <NotaForm />}
        {adjuntoAbierto && (
          <VisorAdjunto
            tituloNota={adjuntoAbierto.titulo}
            nombreArchivo={adjuntoAbierto.adjuntoNombre}
            url={adjuntoAbierto.adjuntoUrl}
            cargando={cargandoAdjunto}
            error={errorAdjunto}
            onCerrar={cerrarAdjunto}
          />
        )}
        {notaAEliminar && (
          <ConfirmDialog
            titulo='Eliminar nota'
            mensaje={`¿Seguro que quieres eliminar "${notaAEliminar.titulo}"?`}
            onCancelar={cancelarEliminar}
            acciones={[
              {
                label: eliminando ? 'Eliminando...' : 'Eliminar',
                icono: eliminando ? <Spinner size={14} /> : undefined,
                disabled: eliminando,
                onClick: handleConfirmarEliminar,
                variant: 'danger',
              },
            ]}
          />
        )}
      </AnimatePresence>
    </>
  )
}
