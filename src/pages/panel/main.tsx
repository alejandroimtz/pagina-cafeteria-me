// Punto de entrada del panel (panel/index.html). Su código NO se descarga en las páginas públicas.
import { renderPage } from '../../app/renderPage'
import '../../styles/panel.css' // después de renderPage: ahí se cargan los estilos generales
import { PanelPage } from './PanelPage'

renderPage(<PanelPage />)
