import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import ErrorBoundary from './components/ErrorBoundary';
import Header from './components/Header';
import { TOAST_AUTO_CLOSE_MS } from './constants';
import Home from './pages/Home';

export default function App() {
  return (
    <ErrorBoundary>
      {/* Mounted once here; toast() calls anywhere in the tree render into it. */}
      <ToastContainer position="top-right" autoClose={TOAST_AUTO_CLOSE_MS} hideProgressBar />
      <Header />
      <Home />
    </ErrorBoundary>
  );
}
