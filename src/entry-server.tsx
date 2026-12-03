import { renderToString } from 'react-dom/server'
import { App } from './App'

export function render() {
  return renderToString(<App />)
}

export { profile } from './config/profile'

export { snapshot, safeUrl } from './portfolio'
