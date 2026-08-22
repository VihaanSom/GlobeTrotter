import React, { useState, useEffect } from 'react';
import {
  XIcon,
  ShareNetworkIcon,
  GlobeHemisphereWestIcon,
  LockKeyIcon,
  EnvelopeIcon,
  CopyIcon,
  CheckIcon,
  TrashIcon,
  WarningCircleIcon,
  UserPlusIcon,
} from '@phosphor-icons/react';
import { Trip, TripShare, SharePermission, TripVisibility } from '@/types/models';
import sharingService from '@/services/sharingService';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

interface ShareTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: Trip;
  onUpdated?: (updatedTrip?: Trip) => void;
}

export const ShareTripModal: React.FC<ShareTripModalProps> = ({
  isOpen,
  onClose,
  trip,
  onUpdated,
}) => {
  const [isPublic, setIsPublic] = useState<boolean>(trip.visibility === TripVisibility.PUBLIC);
  const [shares, setShares] = useState<TripShare[]>([]);
  const [loadingShares, setLoadingShares] = useState<boolean>(false);
  const [togglingVisibility, setTogglingVisibility] = useState<boolean>(false);

  // Invite state
  const [inviteEmail, setInviteEmail] = useState<string>('');
  const [invitePermission, setInvitePermission] = useState<SharePermission>(SharePermission.VIEW);
  const [inviting, setInviting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setIsPublic(trip.visibility === TripVisibility.PUBLIC);
      fetchShares();
      setErrorMsg(null);
      setSuccessMsg(null);
      setCopied(false);
    }
  }, [isOpen, trip.id, trip.visibility]);

  const fetchShares = async () => {
    try {
      setLoadingShares(true);
      const res = await sharingService.listShares(trip.id);
      setShares(res);
    } catch (err) {
      console.error('Failed to fetch trip shares:', err);
    } finally {
      setLoadingShares(false);
    }
  };

  const handleToggleVisibility = async () => {
    try {
      setTogglingVisibility(true);
      setErrorMsg(null);
      const nextVis = isPublic ? TripVisibility.PRIVATE : TripVisibility.PUBLIC;
      const updated = await sharingService.updateTripVisibility(trip.id, nextVis);
      setIsPublic(updated.visibility === TripVisibility.PUBLIC);
      if (onUpdated) onUpdated(updated);
      setSuccessMsg(
        nextVis === TripVisibility.PUBLIC
          ? 'Trip is now public! Anyone with the link can view it.'
          : 'Trip is now private.'
      );
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to update visibility');
    } finally {
      setTogglingVisibility(false);
    }
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      setInviting(true);
      await sharingService.createShare(trip.id, {
        email: inviteEmail.trim().toLowerCase(),
        permission: invitePermission,
      });
      setInviteEmail('');
      setSuccessMsg(`Invitation sent to ${inviteEmail}!`);
      await fetchShares();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to share trip');
    } finally {
      setInviting(false);
    }
  };

  const handleRevokeShare = async (shareId: string, userEmail: string) => {
    if (!window.confirm(`Revoke access for ${userEmail}?`)) return;
    try {
      await sharingService.deleteShare(trip.id, shareId);
      await fetchShares();
      setSuccessMsg(`Access revoked for ${userEmail}`);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to revoke access');
    }
  };

  const publicUrl = `${window.location.origin}/shared/${trip.shareSlug}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-base-100 border border-base-300 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-base-200 flex justify-between items-center bg-base-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <ShareNetworkIcon weight="duotone" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-base-content">Share Trip</h2>
              <p className="text-xs text-base-content/60">{trip.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost text-base-content/60 hover:text-base-content"
          >
            <XIcon size={20} />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-6 max-h-[80vh] overflow-y-auto">
          {/* Alerts */}
          {errorMsg && (
            <div className="alert alert-error text-xs rounded-xl py-2.5 shadow-xs">
              <WarningCircleIcon size={18} />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div className="alert alert-success text-xs rounded-xl py-2.5 shadow-xs">
              <CheckIcon size={18} />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Public Link Section */}
          <div className="bg-base-200/40 border border-base-200 rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  isPublic ? 'bg-success/10 text-success' : 'bg-base-300 text-base-content/60'
                }`}>
                  {isPublic ? (
                    <GlobeHemisphereWestIcon weight="duotone" size={20} />
                  ) : (
                    <LockKeyIcon weight="duotone" size={20} />
                  )}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-base-content">Public Link Access</h4>
                  <p className="text-xs text-base-content/60">
                    {isPublic ? 'Anyone with the link can view' : 'Only invited collaborators can view'}
                  </p>
                </div>
              </div>

              <input
                type="checkbox"
                className="toggle toggle-primary toggle-sm"
                checked={isPublic}
                onChange={handleToggleVisibility}
                disabled={togglingVisibility}
              />
            </div>

            {isPublic && (
              <div className="pt-2 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={publicUrl}
                  className="input input-sm input-bordered rounded-xl w-full text-xs font-mono text-base-content/70 select-all"
                />
                <Button
                  size="sm"
                  variant={copied ? 'primary' : 'outline'}
                  className="shrink-0"
                  leftIcon={copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                  onClick={handleCopyLink}
                >
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
            )}
          </div>

          {/* Invite Collaborator Form */}
          <div>
            <h3 className="text-sm font-bold text-base-content mb-2 flex items-center gap-2">
              <UserPlusIcon size={18} weight="duotone" />
              Invite Collaborators
            </h3>
            <form onSubmit={handleInviteSubmit} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <EnvelopeIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                <input
                  type="email"
                  placeholder="Enter email address..."
                  className="input input-sm input-bordered rounded-xl w-full pl-9"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                />
              </div>

              <div className="flex gap-2">
                <select
                  className="select select-sm select-bordered rounded-xl text-xs"
                  value={invitePermission}
                  onChange={(e) => setInvitePermission(e.target.value as SharePermission)}
                >
                  <option value={SharePermission.VIEW}>Can View</option>
                  <option value={SharePermission.EDIT}>Can Edit</option>
                </select>

                <Button
                  type="submit"
                  size="sm"
                  variant="primary"
                  isLoading={inviting}
                >
                  Invite
                </Button>
              </div>
            </form>
          </div>

          {/* Collaborators List */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-base-content/60 mb-2">
              Current Collaborators ({shares.length})
            </h3>

            {loadingShares ? (
              <div className="py-4 text-center text-xs text-base-content/50">Loading collaborators...</div>
            ) : shares.length === 0 ? (
              <div className="p-4 rounded-xl border border-dashed border-base-300 text-center text-xs text-base-content/50">
                No collaborators yet. Invite teammates to plan together.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {shares.map((share) => (
                  <div
                    key={share.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-base-200/30 border border-base-200"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs uppercase">
                        {share.sharedWithUser?.firstName?.[0] || share.sharedWithUser?.email?.[0] || 'U'}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-base-content">
                          {share.sharedWithUser?.firstName} {share.sharedWithUser?.lastName}
                        </p>
                        <p className="text-[11px] text-base-content/50 font-mono">
                          {share.sharedWithUser?.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        variant={share.permission === SharePermission.EDIT ? 'primary' : 'neutral'}
                        className="text-[10px] uppercase font-bold py-0.5"
                      >
                        {share.permission}
                      </Badge>
                      <button
                        onClick={() => handleRevokeShare(share.id, share.sharedWithUser?.email)}
                        className="btn btn-ghost btn-xs btn-circle text-base-content/40 hover:text-error"
                        title="Revoke access"
                      >
                        <TrashIcon size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-base-200 bg-base-200/20 flex justify-end">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ShareTripModal;
