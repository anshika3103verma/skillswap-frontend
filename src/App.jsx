import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import SwapDashboard from './pages/SwapDashboard';
import RequestSwap from './pages/RequestSwap';
import Chat from './pages/Chat';
import Reviews from './pages/Reviews';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          {/* Public */}
          <Route path="/"         element={<Home />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/reviews/:userId" element={<Reviews />} />

          {/* Protected */}
          <Route path="/profile" element={
            <ProtectedRoute><Profile /></ProtectedRoute>
          }/>
          <Route path="/swaps" element={
            <ProtectedRoute><SwapDashboard /></ProtectedRoute>
          }/>
          <Route path="/swap/:skillId" element={
            <ProtectedRoute><RequestSwap /></ProtectedRoute>
          }/>
          <Route path="/chat" element={
             <ProtectedRoute><Chat /></ProtectedRoute>
          }/>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;