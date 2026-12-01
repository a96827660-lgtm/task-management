import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router'
import App from './App'
import { setUnauthorizedHandler } from './api/client'
import { store } from './store'
import { fetchMe, logout } from './store/authSlice'
import './index.css'

// Token хүчингүй (401) болбол автоматаар гаргана -> ProtectedRoute Login руу шилжүүлнэ
setUnauthorizedHandler(() => store.dispatch(logout()))

// Refresh хийхэд token-оор хэрэглэгчийг API-аас дахин уншина
if (store.getState().auth.token) void store.dispatch(fetchMe())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
