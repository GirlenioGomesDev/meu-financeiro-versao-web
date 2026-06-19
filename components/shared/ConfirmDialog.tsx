'use client';

import { Button } from '@/components/ui';
import { Modal } from './Modal';

export function ConfirmDialog({
  open, title, description, confirmLabel = 'Confirmar', onConfirm, onCancel, danger = false, loading = false
}: {
  open: boolean; title: string; description?: string; confirmLabel?: string;
  onConfirm: () => void; onCancel: () => void; danger?: boolean; loading?: boolean;
}) {
  return <Modal open={open} title={title} onClose={onCancel}>
    {description && <p className="mb-5 text-gray-500">{description}</p>}
    <div className="flex justify-end gap-2">
      <Button variant="secondary" onClick={onCancel} disabled={loading}>Cancelar</Button>
      <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={loading}>{loading ? 'Aguarde...' : confirmLabel}</Button>
    </div>
  </Modal>;
}
