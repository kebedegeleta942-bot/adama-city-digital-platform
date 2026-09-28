import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import api from './api/axios';

export const App = () => {
  const { user, login, logout } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', {
        email,
        password,
      });

      const data = res.data.data;

      login(data.accessToken, data.user);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Login failed. Please check your email and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f4f7fb',
          fontFamily: 'Arial, sans-serif',
          padding: '20px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '420px',
            background: '#fff',
            padding: '35px',
            borderRadius: '14px',
            boxShadow: '0 10px 35px rgba(0,0,0,0.08)',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <h1
              style={{
                margin: 0,
                fontSize: '26px',
                color: '#123c69',
              }}
            >
              Adama City
            </h1>

            <h2
              style={{
                margin: '8px 0 0',
                fontSize: '20px',
                color: '#333',
              }}
            >
              Digital Platform
            </h2>

            <p
              style={{
                marginTop: '10px',
                color: '#777',
                fontSize: '14px',
              }}
            >
              Secure administration and citizen service platform
            </p>
          </div>

          {error && (
            <div
              style={{
                background: '#fff1f1',
                border: '1px solid #ffcaca',
                color: '#c62828',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '20px',
                fontSize: '14px',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '18px' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: '7px',
                  fontWeight: 600,
                  color: '#333',
                }}
              >
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                autoComplete="email"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '1px solid #d5dbe3',
                  borderRadius: '8px',
                  outline: 'none',
                  fontSize: '15px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ marginBottom: '22px' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: '7px',
                  fontWeight: 600,
                  color: '#333',
                }}
              >
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '1px solid #d5dbe3',
                  borderRadius: '8px',
                  outline: 'none',
                  fontSize: '15px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '13px',
                background: loading ? '#7fa8d1' : '#0066cc',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '16px',
                fontWeight: 600,
              }}
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <div
            style={{
              marginTop: '25px',
              paddingTop: '18px',
              borderTop: '1px solid #eee',
              textAlign: 'center',
              color: '#888',
              fontSize: '12px',
            }}
          >
            Adama City Digital Platform
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f4f7fb',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <header
        style={{
          background: '#123c69',
          color: '#fff',
          padding: '18px 30px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '20px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: '24px',
            }}
          >
            Adama City Digital Platform
          </h1>

          <p
            style={{
              margin: '5px 0 0',
              opacity: 0.8,
              fontSize: '13px',
            }}
          >
            Integrated City Administration and Citizen Services
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '15px',
          }}
        >
          <span>
            Welcome, <strong>{user.fullName}</strong>
          </span>

          <span
            style={{
              background: 'rgba(255,255,255,0.15)',
              padding: '6px 10px',
              borderRadius: '6px',
              fontSize: '13px',
            }}
          >
            {user.role}
          </span>

          <button
            onClick={logout}
            style={{
              padding: '8px 14px',
              background: '#fff',
              color: '#123c69',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <main
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '35px 25px',
        }}
      >
        <h2
          style={{
            marginBottom: '20px',
            color: '#222',
          }}
        >
          Dashboard
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px',
          }}
        >
          <div
            style={{
              background: '#fff',
              padding: '22px',
              borderRadius: '10px',
              boxShadow: '0 3px 12px rgba(0,0,0,0.05)',
            }}
          >
            <small style={{ color: '#777' }}>Account</small>
            <h3 style={{ margin: '8px 0' }}>Authenticated</h3>
            <p style={{ margin: 0, color: '#666' }}>
              Your account is successfully connected.
            </p>
          </div>

          <div
            style={{
              background: '#fff',
              padding: '22px',
              borderRadius: '10px',
              boxShadow: '0 3px 12px rgba(0,0,0,0.05)',
            }}
          >
            <small style={{ color: '#777' }}>Email</small>
            <h3
              style={{
                margin: '8px 0',
                wordBreak: 'break-word',
              }}
            >
              {user.email}
            </h3>
          </div>

          <div
            style={{
              background: '#fff',
              padding: '22px',
              borderRadius: '10px',
              boxShadow: '0 3px 12px rgba(0,0,0,0.05)',
            }}
          >
            <small style={{ color: '#777' }}>Role</small>
            <h3 style={{ margin: '8px 0' }}>{user.role}</h3>
          </div>

          <div
            style={{
              background: '#fff',
              padding: '22px',
              borderRadius: '10px',
              boxShadow: '0 3px 12px rgba(0,0,0,0.05)',
            }}
          >
            <small style={{ color: '#777' }}>Backend API</small>
            <h3
              style={{
                margin: '8px 0',
                color: '#16803c',
              }}
            >
              Connected
            </h3>
          </div>
        </div>

        <div
          style={{
            marginTop: '25px',
            background: '#fff',
            padding: '25px',
            borderRadius: '10px',
            boxShadow: '0 3px 12px rgba(0,0,0,0.05)',
          }}
        >
          <h3 style={{ marginTop: 0 }}>
            Welcome to Adama City Digital Platform
          </h3>

          <p style={{ color: '#666', lineHeight: 1.7 }}>
            You are successfully authenticated and connected to
            the Adama City backend API. Your available services and
            management features will depend on your assigned role.
          </p>
        </div>
      </main>
    </div>
  );
};