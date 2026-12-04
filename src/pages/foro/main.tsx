// Punto de entrada de la página del Foro (foro/index.html)
// Anton (títulos de cartel) se importa SOLO aquí: la página de la cafetería no la descarga.
import '@fontsource/anton'
import { renderPage } from '../../app/renderPage'
import { ForoPage } from './ForoPage'

renderPage(<ForoPage />)
