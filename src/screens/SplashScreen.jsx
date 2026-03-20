import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useThemeContext } from '../features/theme/themeContext';
import Logo from '../components/Logo';
import './SplashScreen.css';

const SPLASH_KEY = 'pharmaintel_splash_seen_v2';

export default function SplashScreen() {
    const navigate = useNavigate();
    const { resolvedTheme } = useThemeContext();

    useEffect(() => {
        const seen = localStorage.getItem(SPLASH_KEY) === '1';
        const timeout = window.setTimeout(() => {
            localStorage.setItem(SPLASH_KEY, '1');
            navigate('/landing', { replace: true, state: { fromSplash: !seen } });
        }, seen ? 550 : 2300);

        return () => window.clearTimeout(timeout);
    }, [navigate]);

    return (
        <section
            className={`pi-splash pi-splash--${resolvedTheme}`}
            aria-label="PharmaIntel Splash Screen"
        >
            <div className="pi-splash__veil" />
            <div className="pi-splash__core">
                <div className="pi-splash__logo-wrap">
                    <Logo size="lg" />
                </div>
                <p className="pi-splash__tagline">Healthcare intelligence, designed for clarity.</p>
            </div>
        </section>
    );
}
