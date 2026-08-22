import React from 'react';
import Avatar from '@/components/ui/Avatar';
import { User, Role } from '@/types/models';
import Badge from '@/components/ui/Badge';
import { EnvelopeIcon, CalendarIcon, ShieldCheckIcon, UserCircleIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';

interface ProfileHeaderProps {
  user: User;
  onEditProfile: () => void;
  onDeleteAccount?: () => void;
  savedPlacesCount?: number;
  className?: string;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  user,
  onEditProfile,
  onDeleteAccount,
  savedPlacesCount = 0,
  className = '',
}) => {
  const memberYear = user.createdAt ? new Date(user.createdAt).getFullYear() : 2026;
  const isAdmin = user.role === Role.ADMIN;

  return (
    <div
      className={`flex flex-col md:flex-row md:items-center gap-6 p-6 sm:p-8 bg-base-100 border border-base-200 rounded-3xl shadow-sm ${className}`}
    >
      <div className="relative shrink-0">
        <Avatar src={user.avatarUrl} alt={user.firstName} size="xl" className="ring-4 ring-primary/10 shadow-md" />
        <button
          onClick={onEditProfile}
          className="absolute -bottom-1 -right-1 btn btn-circle btn-primary btn-xs shadow-md"
          title="Change profile avatar"
        >
          <PencilSimpleIcon size={12} weight="bold" />
        </button>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-3 mb-2">
          <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight truncate">
            {user.firstName} {user.lastName}
          </h1>
          {isAdmin ? (
            <Badge variant="warning" className="gap-1 font-bold text-black">
              <ShieldCheckIcon size={14} weight="fill" /> Admin
            </Badge>
          ) : (
            <Badge variant="primary" className="gap-1 font-semibold">
              <UserCircleIcon size={14} weight="fill" /> Explorer
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm text-base-content/70 mt-3">
          <div className="flex items-center gap-2">
            <EnvelopeIcon size={16} className="text-primary shrink-0" />
            <span className="truncate">{user.email}</span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarIcon size={16} className="text-primary shrink-0" />
            <span>Member since {memberYear}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-primary">{savedPlacesCount}</span>
            <span>Saved Destinations</span>
          </div>
        </div>
      </div>

      <div className="shrink-0 flex flex-col gap-2 w-full sm:w-auto">
        <button
          onClick={onEditProfile}
          className="btn btn-primary btn-outline rounded-full w-full sm:w-auto px-6 font-bold"
        >
          Edit Profile
        </button>

        {!isAdmin && onDeleteAccount && (
          <button
            onClick={onDeleteAccount}
            className="btn btn-error btn-outline btn-sm rounded-full w-full sm:w-auto px-6 font-bold flex items-center justify-center gap-1.5 hover:bg-error hover:text-white transition-all cursor-pointer"
          >
            <TrashIcon size={14} weight="bold" /> Delete Account
          </button>
        )}
      </div>
    </div>
  );
};

export default ProfileHeader;
