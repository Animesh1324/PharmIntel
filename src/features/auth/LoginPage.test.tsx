import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import LoginPage from './LoginPage';

const mockNavigate = vi.fn();
const mockUseAuth = vi.fn();

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock('./useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('./GoogleSignInButton', () => ({
  GoogleSignInButton: () => <button type="button">Google Sign-In</button>,
}));

vi.mock('./passkeyLoginService', () => ({
  passkeyLoginService: {
    isSupported: () => false,
    isEnabledForDevice: () => false,
    registerForDevice: vi.fn().mockResolvedValue(undefined),
    disableForDevice: vi.fn().mockResolvedValue(undefined),
    authenticateForDevice: vi.fn().mockResolvedValue(null),
  },
}));

describe('LoginPage loading state recovery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('resets button state after invalid credentials failure', async () => {
    const deferred = createDeferred<void>();
    const login = vi.fn().mockReturnValue(deferred.promise);

    mockUseAuth.mockReturnValue({
      login,
      loginWithPasskey: vi.fn(),
      isAuthenticated: false,
      error: null,
    });

    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText('auth.email'), 'user@example.com');
    await user.type(screen.getByLabelText('auth.password'), 'wrong-password');

    const submitButton = screen.getByRole('button', { name: 'auth.login.signIn' });
    await user.click(submitButton);

    expect(screen.getByRole('button', { name: 'auth.login.signingIn' })).toBeDisabled();

    deferred.reject(new Error('Invalid credentials'));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith('user@example.com', 'wrong-password');
      expect(screen.getByRole('button', { name: 'auth.login.signIn' })).toBeEnabled();
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid credentials');
    });
  });

  it('resets button state after network error failure', async () => {
    const login = vi.fn().mockRejectedValue(new Error('Network request failed'));

    mockUseAuth.mockReturnValue({
      login,
      loginWithPasskey: vi.fn(),
      isAuthenticated: false,
      error: null,
    });

    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText('auth.email'), 'user@example.com');
    await user.type(screen.getByLabelText('auth.password'), 'password123');

    await user.click(screen.getByRole('button', { name: 'auth.login.signIn' }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith('user@example.com', 'password123');
      expect(screen.getByRole('button', { name: 'auth.login.signIn' })).toBeEnabled();
      expect(screen.getByRole('alert')).toHaveTextContent('Network request failed');
    });
  });
});
