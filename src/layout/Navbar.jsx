import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo';

export default function Navbar({ homePath = '/dashboard', className = '' }) {
    return (
        <div className={`pi-navbar ${className}`.trim()}>
            <Link to={homePath} className="pi-navbar__brand" aria-label="PharmaIntel home">
                <Logo size="md" />
            </Link>
        </div>
    );
}
