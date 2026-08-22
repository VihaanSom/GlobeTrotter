import React, { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { userService } from '@/services/userService';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { getErrorMessage } from '@/services/apiClient';
import { WarningIcon } from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const { success, error: toastError } = useToastStore();

  const [confirmText, setConfirmText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmText.toLowerCase() !== 'delete') {
      setError('Please type DELETE to confirm');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await userService.deleteMe();
      logout();
      success('Your account and all associated data have been permanently deleted.');
      onClose();
      navigate('/login');
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      toastError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Account" size="md">
      <form onSubmit={handleDelete} className="flex flex-col gap-4">
        <div className="p-4 bg-error/10 border border-error/20 rounded-2xl flex items-start gap-3 text-error">
          <WarningIcon size={28} className="shrink-0 mt-0.5" weight="fill" />
          <div className="text-xs leading-relaxed text-base-content/80">
            <span className="font-bold text-error block text-sm mb-1">Warning: Irreversible Action</span>
            Permanently deletes your user profile, all itineraries, stops, activities, expenses, and saved places.
          </div>
        </div>

        {error && (
          <div className="alert alert-error text-white text-xs py-2 px-3 rounded-xl shadow-sm">
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold uppercase text-base-content/60 mb-1 tracking-wider">
            Type <span className="text-error font-mono font-bold">DELETE</span> to confirm
          </label>
          <Input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="DELETE"
            required
          />
        </div>

        <div className="flex justify-end gap-3 mt-3">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            isLoading={isLoading}
            disabled={confirmText.toLowerCase() !== 'delete'}
          >
            Permanently Delete Account
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default DeleteAccountModal;
