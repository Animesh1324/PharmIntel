import React from 'react';
import { useThemeContext } from '../features/theme/themeContext';
import logoLight from '../assets/logo.svg';
import logoDark from '../assets/logo-dark.svg';
import './Logo.css';

const SIZE_CLASS = {
    sm: 'pi-logo--sm',
    md: 'pi-logo--md',
    lg: 'pi-logo--lg',
};

export default function Logo({
    size = 'md',
    showWordmark = true,
    className = '',
    alt = 'PharmaIntel',
}) {
    const { resolvedTheme } = useThemeContext();
    const logoSrc = resolvedTheme === 'dark' ? logoDark : logoLight;
    const sizeClass = SIZE_CLASS[size] || SIZE_CLASS.md;

    return (
        <span className={`pi-logo ${sizeClass} ${className}`.trim()}>
            <img
                src={logoSrc}
                alt={alt}
                className={`pi-logo__image ${showWordmark ? '' : 'pi-logo__image--icon-only'}`.trim()}
                loading="eager"
                decoding="async"
            />
        </span>
    );
}
