import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import {
  UserCheck, UserPlus, Shield, Key, Lock, CheckCircle2,
  AlertTriangle, Mail, X, Check
} from 'lucide-react';

export const UserManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Security Analyst');
  const [formError, setFormError] = useState('');

  const { data: users, isLoading } = useQuery<any[]>({
    queryKey: ['users-list'],
    queryFn: () => api.getUsers()
  });

  const createUserMutation = useMutation({
    mutationFn: (data: any) => api.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users-list'] });
      setShowInviteModal(false);
      setEmail('');
      setFullName('');
      setFormError('');
    },
    onError: (err: any) => {
      setFormError(err.message || 'Failed to create user');
    }
  });

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !fullName.trim()) {
      setFormError('Please fill in all fields.');
      return;
    }
    createUserMutation.mutate({
      email,
      full_name: fullName,
      role_name: role
    });
  };

  const rolesMatrix = [
    { permission: 'View Dashboard & Live Monitor', admin: true, analyst: true, auditor: true },
    { permission: 'Execute Prompt Scans & Simulations', admin: true, analyst: true, auditor: false },
    { permission: 'Review & Action Incidents', admin: true, analyst: true, auditor: false },
    { permission: 'Approve / Reject Privileged Tool Calls', admin: true, analyst: true, auditor: false },
    { permission: 'Create & Modify Security Policies', admin: true, analyst: false, auditor: false },
    { permission: 'Register Agents & Generate API Keys', admin: true, analyst: false, auditor: false },
    { permission: 'Verify Cryptographic Hash Chains', admin: true, analyst: true, auditor: true },
    { permission: 'Configure Risk Engine & Strictness', admin: true, analyst: false, auditor: false },
  ];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-card border border-border-main shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-content-primary">User Management & RBAC</h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-accent-blue/15 text-accent-blue border border-accent-blue/30">
              ROLE-BASED ACCESS CONTROL
            </span>
          </div>
          <p className="text-xs text-content-secondary mt-1">
            Manage administrative members, analyst review permissions, and audit visibility.
          </p>
        </div>

        <button
          onClick={() => setShowInviteModal(true)}
          className="px-4 py-2 rounded-xl bg-accent-blue hover:bg-blue-600 text-white font-bold text-xs flex items-center gap-2 shadow-glow-blue transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>Invite Member</span>
        </button>
      </div>

      {/* Users Table */}
      <div className="p-5 rounded-xl bg-card border border-border-main shadow-card">
        <h3 className="text-sm font-bold text-content-primary mb-4 flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-accent-blue" />
          Active Team Members
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-card-elevated text-content-muted border-b border-border-main">
              <tr>
                <th className="py-2.5 px-3 font-semibold">User</th>
                <th className="py-2.5 px-3 font-semibold">Email</th>
                <th className="py-2.5 px-3 font-semibold">Assigned Role</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">Created Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-main">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-content-muted">Loading team members...</td>
                </tr>
              ) : (
                users?.map((u: any) => (
                  <tr key={u.id} className="hover:bg-card-elevated/50 transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-accent-blue to-accent-violet flex items-center justify-center text-white text-[10px] font-bold shadow-sm">
                          {u.full_name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2) || 'AS'}
                        </div>
                        <span className="font-semibold text-content-primary">{u.full_name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-content-secondary">{u.email}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.role === 'SecOps Admin'
                          ? 'bg-accent-violet/15 text-accent-violet border border-accent-violet/30'
                          : (u.role === 'Security Analyst' ? 'bg-accent-blue/15 text-accent-blue border border-accent-blue/30' : 'bg-status-success/15 text-status-success border border-status-success/30')
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-status-success/15 text-status-success">
                        Active
                      </span>
                    </td>
                    <td className="py-3 px-3 text-content-muted text-[11px]">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RBAC Permissions Matrix */}
      <div className="p-5 rounded-xl bg-card border border-border-main shadow-card space-y-4">
        <h3 className="text-sm font-bold text-content-primary flex items-center gap-2">
          <Shield className="w-4 h-4 text-accent-violet" />
          Role-Based Access Control (RBAC) Matrix
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-card-elevated text-content-muted border-b border-border-main">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Capability</th>
                <th className="py-2.5 px-3 font-semibold text-center">SecOps Admin</th>
                <th className="py-2.5 px-3 font-semibold text-center">Security Analyst</th>
                <th className="py-2.5 px-3 font-semibold text-center">Auditor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-main">
              {rolesMatrix.map((item, idx) => (
                <tr key={idx} className="hover:bg-card-elevated/50 transition-colors">
                  <td className="py-2.5 px-3 font-medium text-content-primary">{item.permission}</td>
                  <td className="py-2.5 px-3 text-center">
                    {item.admin ? <Check className="w-4 h-4 text-status-success mx-auto" /> : <X className="w-4 h-4 text-content-muted mx-auto" />}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {item.analyst ? <Check className="w-4 h-4 text-status-success mx-auto" /> : <X className="w-4 h-4 text-content-muted mx-auto" />}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {item.auditor ? <Check className="w-4 h-4 text-status-success mx-auto" /> : <X className="w-4 h-4 text-content-muted mx-auto" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-card border border-border-main rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-border-main">
              <h3 className="text-sm font-bold text-content-primary flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-accent-blue" />
                Invite Team Member
              </h3>
              <button onClick={() => setShowInviteModal(false)} className="text-content-muted hover:text-content-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-2.5 rounded-lg bg-status-critical/15 border border-status-critical/30 text-status-critical text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-content-muted block mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Mercer"
                  className="w-full bg-card-elevated border border-border-main rounded-xl px-3 py-2 text-xs text-content-primary focus:outline-none focus:border-accent-blue"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-content-muted block mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@enterprise.com"
                  className="w-full bg-card-elevated border border-border-main rounded-xl px-3 py-2 text-xs text-content-primary focus:outline-none focus:border-accent-blue"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-content-muted block mb-1">Assigned Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-card-elevated border border-border-main rounded-xl px-3 py-2 text-xs text-content-primary focus:outline-none focus:border-accent-blue"
                >
                  <option value="Security Analyst">Security Analyst</option>
                  <option value="SecOps Admin">SecOps Admin</option>
                  <option value="Auditor">Compliance Auditor</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-border-main">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-content-muted hover:text-content-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createUserMutation.isPending}
                  className="px-4 py-2 rounded-xl bg-accent-blue hover:bg-blue-600 text-white font-bold text-xs shadow-glow-blue transition-all disabled:opacity-50"
                >
                  {createUserMutation.isPending ? 'Provisioning...' : 'Send Invitation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
