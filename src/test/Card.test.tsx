import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card, CardHeader, CardBody, CardFooter } from '../shared/Card';

describe('Card Component', () => {
  it('should render card with children', () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('should apply padding classes', () => {
    const { container } = render(<Card padding="lg">Content</Card>);
    const card = container.querySelector('.card--padding-lg');
    expect(card).toBeInTheDocument();
  });

  it('should apply shadow classes', () => {
    const { container } = render(<Card shadow="lg">Content</Card>);
    const card = container.querySelector('.card--shadow-lg');
    expect(card).toBeInTheDocument();
  });

  it('should apply hoverable class', () => {
    const { container } = render(<Card hoverable>Hoverable Card</Card>);
    const card = container.querySelector('.card--hoverable');
    expect(card).toBeInTheDocument();
  });

  it('should render custom className', () => {
    const { container } = render(<Card className="custom-class">Content</Card>);
    const card = container.querySelector('.custom-class');
    expect(card).toBeInTheDocument();
  });
});

describe('CardHeader Component', () => {
  it('should render card header', () => {
    render(<CardHeader>Header content</CardHeader>);
    expect(screen.getByText('Header content')).toBeInTheDocument();
  });

  it('should render title when provided', () => {
    render(<CardHeader title="Test Title">Content</CardHeader>);
    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });
});

describe('CardBody Component', () => {
  it('should render card body', () => {
    render(<CardBody>Body content</CardBody>);
    expect(screen.getByText('Body content')).toBeInTheDocument();
  });
});

describe('CardFooter Component', () => {
  it('should render card footer', () => {
    render(<CardFooter>Footer content</CardFooter>);
    expect(screen.getByText('Footer content')).toBeInTheDocument();
  });
});
