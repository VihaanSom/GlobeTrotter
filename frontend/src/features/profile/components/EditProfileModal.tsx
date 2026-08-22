import React, { useState, useRef } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import { User } from '@/types/models';
import { userService } from '@/services/userService';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { getErrorMessage } from '@/services/apiClient';
import { CameraIcon, SparkleIcon, TrashIcon } from '@phosphor-icons/react';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop',
];

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose, user }) => {
  const updateUser = useAuthStore((s) => s.updateUser);
  const { success, error: toastError } = useToastStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatarUrl);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('Image size must be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const fName = firstName.trim();
    const lName = lastName.trim();

    if (!fName || !lName) {
      setError('First name and last name cannot be empty');
      return;
    }

    setIsLoading(true);

    try {
      const updated = await userService.updateMe({
        firstName: fName,
        lastName: lName,
        avatarUrl: avatarUrl || null,
      });

      updateUser(updated);
      success('Profile updated successfully!');
      onClose();
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      toastError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Profile Details">
      <form onSubmit={handleSave} className="flex flex-col gap-5">
        {error && (
          <div className="alert alert-error text-white text-xs py-2 px-3 rounded-xl shadow-sm">
            <span>{error}</span>
          </div>
        )}

        {/* Avatar Editor */}
        <div className="flex flex-col items-center gap-3 py-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
            <Avatar
              src={avatarUrl}
              alt={firstName}
              size="xl"
              className="ring-4 ring-primary/20 transition-all group-hover:opacity-90"
            />
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <CameraIcon size={24} className="text-white" weight="bold" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAvatarClick}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              {avatarUrl ? 'Change Avatar' : 'Upload Avatar'}
            </button>
            {avatarUrl && (
              <>
                <span className="text-base-content/30">•</span>
                <button
                  type="button"
                  onClick={() => setAvatarUrl(null)}
                  className="text-xs font-semibold text-error hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <TrashIcon size={12} /> Remove
                </button>
              </>
            )}
          </div>

          {/* Quick Preset Selector */}
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-[10px] text-base-content/40 font-medium flex items-center gap-1">
              <SparkleIcon size={12} /> Presets:
            </span>
            {PRESET_AVATARS.map((url, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setAvatarUrl(url)}
                className={`w-6 h-6 rounded-full overflow-hidden border-2 transition-transform hover:scale-110 ${
                  avatarUrl === url ? 'border-primary ring-2 ring-primary/30 scale-110' : 'border-transparent'
                }`}
              >
                <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="FIRST NAME"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            maxLength={50}
          />
          <Input
            label="LAST NAME"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            maxLength={50}
          />
        </div>

        <div>
          <Input
            label="EMAIL ADDRESS"
            value={user.email}
            readOnly
            helperText="Email address cannot be changed."
          />
        </div>

        <div className="flex justify-end gap-3 mt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default EditProfileModal;
