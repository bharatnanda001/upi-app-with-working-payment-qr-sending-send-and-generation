import { useState } from 'react';
import { Check, Plus, Trash2, UserPlus, Users } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AVATAR_COLORS, useAppStore } from '@/store/app-store';
import { triggerHaptic } from '@/lib/haptics';
import { cn } from '@/lib/utils';

export function AccountSwitcherSheet() {
  const open = useAppStore((s) => s.accountSheetOpen);
  const setOpen = useAppStore((s) => s.setAccountSheetOpen);
  const users = useAppStore((s) => s.users);
  const activeUserId = useAppStore((s) => s.activeUserId);
  const workspaces = useAppStore((s) => s.workspaces);
  const switchUser = useAppStore((s) => s.switchUser);
  const addUser = useAppStore((s) => s.addUser);
  const deleteUser = useAppStore((s) => s.deleteUser);
  const addToast = useAppStore((s) => s.addToast);

  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [color, setColor] = useState(AVATAR_COLORS[1]);

  const handleClose = () => {
    setAdding(false);
    setName('');
    setRole('');
    setOpen(false);
  };

  const handleSelect = (id: string) => {
    if (id === activeUserId) {
      handleClose();
      return;
    }
    triggerHaptic(12);
    switchUser(id);
    const chosen = users.find((u) => u.id === id);
    addToast({
      title: `Switched to ${chosen?.name ?? 'account'}`,
      variant: 'info',
    });
    handleClose();
  };

  const handleCreate = () => {
    if (name.trim().length < 2) {
      addToast({ title: 'Enter a name (at least 2 characters)', variant: 'error' });
      return;
    }
    triggerHaptic(15);
    const created = addUser({ name: name.trim(), roleLabel: role.trim() || 'Merchant', avatarColor: color });
    addToast({
      title: 'Account created',
      description: `Now using "${created.name}".`,
      variant: 'success',
    });
    setAdding(false);
    setName('');
    setRole('');
    setColor(AVATAR_COLORS[(users.length + 1) % AVATAR_COLORS.length]);
    setOpen(false);
  };

  const handleDelete = (id: string, userName: string) => {
    if (users.length <= 1) return;
    triggerHaptic([10, 40, 10]);
    const ok = deleteUser(id);
    if (ok) {
      addToast({ title: `Removed "${userName}"`, variant: 'info' });
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      title={adding ? 'Add Account' : 'Switch Account'}
      description={
        adding
          ? 'Create a separate local space with its own QR codes and business profile.'
          : 'Each account keeps its own saved QR codes on this device.'
      }
    >
      {adding ? (
        <div className="space-y-4">
          <Input
            label="Account / User name"
            placeholder="e.g., Counter 2, Priya's Cafe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-12 text-[15px]"
            autoFocus
          />
          <Input
            label="Role or label (optional)"
            placeholder="e.g., Staff, Personal, Branch 2"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="h-12 text-[15px]"
          />

          <div className="space-y-2">
            <p className="text-[13px] font-medium text-primary">Avatar color</p>
            <div className="flex items-center gap-2.5 flex-wrap">
              {AVATAR_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  aria-label={`Select color ${hex}`}
                  className={cn(
                    'h-9 w-9 rounded-full flex items-center justify-center transition-transform focus-ring',
                    color === hex && 'ring-2 ring-brand ring-offset-2 ring-offset-surface scale-105'
                  )}
                  style={{ backgroundColor: hex }}
                >
                  {color === hex && <Check className="h-4 w-4 text-white" />}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <Button
              variant="outline"
              size="lg"
              className="flex-1 h-12"
              onClick={() => setAdding(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="lg"
              className="flex-1 h-12"
              leftIcon={<UserPlus className="h-4 w-4" />}
              onClick={handleCreate}
            >
              Create Account
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-2">
            {users.map((user) => {
              const isActive = user.id === activeUserId;
              const qrCount = workspaces[user.id]?.profiles?.length ?? 0;
              return (
                <div
                  key={user.id}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl border p-3 transition-colors',
                    isActive
                      ? 'border-brand bg-brand-soft'
                      : 'border-subtle bg-surface'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => handleSelect(user.id)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left focus-ring rounded-xl"
                  >
                    <div
                      className="h-11 w-11 rounded-full text-white flex items-center justify-center text-[15px] font-semibold shrink-0"
                      style={{ backgroundColor: user.avatarColor }}
                    >
                      {user.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14.5px] font-semibold text-primary truncate leading-snug">
                        {user.name}
                      </p>
                      <p className="text-[12px] text-secondary truncate mt-0.5">
                        {user.roleLabel || 'Merchant'} · {qrCount} QR{qrCount === 1 ? '' : 's'}
                      </p>
                    </div>
                    {isActive && (
                      <div className="h-6 w-6 rounded-full bg-brand text-white flex items-center justify-center shrink-0">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </div>
                    )}
                  </button>

                  {users.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDelete(user.id, user.name)}
                      aria-label={`Delete ${user.name}`}
                      className="h-9 w-9 rounded-full flex items-center justify-center text-secondary hover:text-status-error hover:bg-red-500/10 transition-colors shrink-0 focus-ring"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="lg"
            className="w-full h-12 rounded-2xl"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setAdding(true)}
          >
            Add another account
          </Button>

          <p className="text-[11.5px] text-secondary text-center flex items-center justify-center gap-1.5 pt-1">
            <Users className="h-3.5 w-3.5" />
            All accounts are stored locally on this phone
          </p>
        </div>
      )}
    </BottomSheet>
  );
}
