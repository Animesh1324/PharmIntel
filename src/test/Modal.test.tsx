import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from '../shared/Modal';

describe('Modal Component', () => {
  it('should not render when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={vi.fn()}>
        Modal content
      </Modal>
    );
    expect(screen.queryByText('Modal content')).not.toBeInTheDocument();
  });

  it('should render when isOpen is true', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()}>
        Modal content
      </Modal>
    );
    expect(screen.getByText('Modal content')).toBeInTheDocument();
  });

  it('should display title when provided', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()} title="Test Title">
        Content
      </Modal>
    );
    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });

  it('should display description when provided', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()} description="Test Description">
        Content
      </Modal>
    );
    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', async () => {
    const handleClose = vi.fn();
    render(
      <Modal isOpen={true} onClose={handleClose} title="Modal">
        Content
      </Modal>
    );

    const closeButton = screen.getByLabelText('Close modal');
    await userEvent.click(closeButton);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when backdrop is clicked and isDismissible is true', async () => {
    const handleClose = vi.fn();
    const { container } = render(
      <Modal isOpen={true} onClose={handleClose} isDismissible={true}>
        Content
      </Modal>
    );

    const backdrop = container.querySelector('.modal-overlay') as HTMLElement;
    await userEvent.click(backdrop);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('should not call onClose when backdrop is clicked and isDismissible is false', async () => {
    const handleClose = vi.fn();
    const { container } = render(
      <Modal isOpen={true} onClose={handleClose} isDismissible={false}>
        Content
      </Modal>
    );

    const backdrop = container.querySelector('.modal-overlay') as HTMLElement;
    await userEvent.click(backdrop);

    expect(handleClose).not.toHaveBeenCalled();
  });

  it('should render footer when provided', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()} footer={<div>Footer Content</div>}>
        Modal content
      </Modal>
    );
    expect(screen.getByText('Footer Content')).toBeInTheDocument();
  });

  it('should apply size classes', () => {
    const { container } = render(
      <Modal isOpen={true} onClose={vi.fn()} size="lg">
        Content
      </Modal>
    );
    const modal = container.querySelector('.modal--lg');
    expect(modal).toBeInTheDocument();
  });
});
