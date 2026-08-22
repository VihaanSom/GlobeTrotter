import React from 'react';
import Avatar from '@/components/ui/Avatar';
import { User } from '@/types/models';

interface ProfileHeaderProps {
  user: User;
  onEditProfile: () => void;
  className?: string;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  user,
  onEditProfile,
  className = '',
}) => {
  return (
    <div className={`flex flex-col md:flex-row md:items-center gap-8 p-8 bg-base-100 border border-base-200 rounded-2xl ${className}`}>
      <Avatar src={user.avatarUrl} alt={user.firstName} size="xl" />
      
      <div className="flex-1">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
          <h1 className="text-3xl font-bold">{user.firstName} {user.lastName}</h1>
          <span className="badge badge-primary badge-outline font-semibold">Explorer Tier</span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm text-base-content/70">
          <div>
            <span className="block text-xs uppercase font-bold text-base-content/40 tracking-wider mb-1">Email</span>
            {user.email}
          </div>
          <div>
            <span className="block text-xs uppercase font-bold text-base-content/40 tracking-wider mb-1">Phone</span>
            +1 234 567 8900
          </div>
          <div>
            <span className="block text-xs uppercase font-bold text-base-content/40 tracking-wider mb-1">Location</span>
            San Francisco, CA
          </div>
          <div>
            <span className="block text-xs uppercase font-bold text-base-content/40 tracking-wider mb-1">Member Since</span>
            {new Date(user.createdAt).getFullYear()}
          </div>
        </div>
      </div>
      
      <div className="shrink-0">
        <button onClick={onEditProfile} className="btn btn-outline rounded-full w-full sm:w-auto">
          Edit Profile
        </button>
      </div>
    </div>
  );
};

export default ProfileHeader;
