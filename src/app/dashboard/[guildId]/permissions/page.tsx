"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PermissionsMatrixSkeleton } from "@/components/ui/skeleton";
import { getApiBase, readSessionCache, writeSessionCache } from "@/lib/api";

interface DiscordRole {
  id: string;
  name: string;
  color: string;
  position: number;
  permissions: { [key: string]: boolean };
}

interface AuditFinding {
  type: string;
  target: string;
  severity: "High" | "Medium" | "Low";
  message: string;
  remedy: string;
}

interface PermissionAuditRes {
  audited_roles: number;
  audited_channels: number;
  findings: AuditFinding[];
}

interface AuditLog {
  id: number;
  actor_id: string;
  target_type: string;
  target_id: string;
  action_type: string;
  details: any;
  timestamp: string;
}

const PERMISSIONS_TO_DISPLAY = [
  "administrator",
  "manage_guild",
  "manage_roles",
  "manage_channels",
  "ban_members",
  "kick_members",
  "manage_messages",
  "mention_everyone",
  "send_messages",
  "read_message_history"
];

const DANGEROUS_LIST = [
  "administrator",
  "manage_guild",
  "manage_roles",
  "manage_channels",
  "ban_members",
  "kick_members",
  "mention_everyone"
];

export default function RolesPermissionsDashboard() {
  const { guildId } = useParams();
  const apiBase = getApiBase();

  const [roles, setRoles] = useState<DiscordRole[]>([]);
  const [audit, setAudit] = useState<PermissionAuditRes | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const loadData = async () => {
    const token = localStorage.getItem("nexus_token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    const cachedRoles = readSessionCache<DiscordRole[]>(`nexus_perm_roles:${guildId}`, 120000);
    const cachedAudit = readSessionCache<PermissionAuditRes>(`nexus_perm_audit:${guildId}`, 120000);
    const cachedLogs = readSessionCache<AuditLog[]>(`nexus_perm_logs:${guildId}`, 120000);
    if (cachedRoles) setRoles(cachedRoles);
    if (cachedAudit) setAudit(cachedAudit);
    if (cachedLogs) setLogs(cachedLogs);
    if (cachedRoles && cachedAudit) setLoading(false);

    try {
      const [rolesRes, auditRes, logRes] = await Promise.all([
        fetch(`${apiBase}/api/permissions/roles/${guildId}`, { headers }),
        fetch(`${apiBase}/api/permissions/audit/${guildId}`, { headers }),
        fetch(`${apiBase}/api/permissions/audit-log/${guildId}`, { headers }),
      ]);
      if (rolesRes.ok) {
        const rolesData = await rolesRes.json();
        writeSessionCache(`nexus_perm_roles:${guildId}`, rolesData);
        setRoles(rolesData);
      }
      if (auditRes.ok) {
        const auditData = await auditRes.json();
        writeSessionCache(`nexus_perm_audit:${guildId}`, auditData);
        setAudit(auditData);
      }
      if (logRes.ok) {
        const logData = await logRes.json();
        writeSessionCache(`nexus_perm_logs:${guildId}`, logData);
        setLogs(logData);
      }
    } catch (err) {
      console.error("Failed to load permissions audit dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (guildId) {
      loadData();
    }
  }, [guildId]);

  const handleTogglePermission = async (role: DiscordRole, permName: string, currentVal: boolean) => {
    const newVal = !currentVal;
    
    // Safety check confirmation dialog
    const isEveryone = role.id === guildId; // default role ID equals guild ID
    const isDangerous = DANGEROUS_LIST.includes(permName);

    if (newVal && (isEveryone || isDangerous)) {
      const confirmText = isEveryone 
        ? `⚠️ WARNING: Granting permissions to @everyone applies server-wide. Are you sure you want to grant '${permName}' to everyone?`
        : `⚠️ SECURITY RISK: Enabling '${permName}' gives elevated powers to role '${role.name}'. Proceed?`;
      
      if (!window.confirm(confirmText)) {
        return;
      }
    }

    setUpdatingRoleId(role.id);
    setMessage(null);
    const token = localStorage.getItem("nexus_token");

    // Construct updated permissions payload
    const updatedPerms = { ...role.permissions, [permName]: newVal };

    try {
      const res = await fetch(`${apiBase}/api/permissions/role/${guildId}/${role.id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ permissions: updatedPerms })
      });
      
      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.detail || "Failed to update role permissions");
      }

      // Update local state
      setRoles(prev => prev.map(r => r.id === role.id ? { ...r, permissions: updatedPerms } : r));
      
      if (resData.warnings && resData.warnings.length > 0) {
        setMessage({ text: `Permissions updated. Note warnings: ${resData.warnings.join(", ")}`, type: "success" });
      } else {
        setMessage({ text: `Successfully updated permissions for role '${role.name}'`, type: "success" });
      }
      
      // Reload Audit & Logs
      loadData();
    } catch (err: any) {
      setMessage({ text: err.message, type: "error" });
    } finally {
      setUpdatingRoleId(null);
    }
  };

  if (loading) {
    return <PermissionsMatrixSkeleton />;
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white font-outfit">🔑 Permissions Matrix & Security Audit</h1>
        <p className="text-sm text-gray-400 mt-1">
          Adjust role permissions, inspect hierarchy configs, and review real-time security alerts.
        </p>
      </div>

      {message && (
        <div className={`p-4 rounded-xl text-sm font-semibold border ${
          message.type === "success" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20"
        }`}>
          {message.text}
        </div>
      )}

      {/* Main Grid: Left Audit widgets / Right matrix table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: Real-time Audit Widget & Logs */}
        <div className="space-y-8 lg:col-span-1">
          
          {/* Real-time Security Audit findings */}
          <div className="glass-panel p-6 space-y-4">
            <div className="border-b border-white/5 pb-3 flex justify-between items-center">
              <h3 className="text-base font-bold text-white font-outfit">🔍 Real-time Security Audit</h3>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-violet-500/10 text-violet-400 font-bold border border-violet-500/20">
                Live
              </span>
            </div>
            
            {!audit || audit.findings.length === 0 ? (
              <div className="text-center py-8 text-emerald-400 text-xs font-semibold">
                ✅ Server configuration is clean. No safety concerns found!
              </div>
            ) : (
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1 scrollbar-thin">
                {audit.findings.map((f, i) => (
                  <div key={i} className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                    f.severity === "High" ? "bg-red-500/5 border-red-500/20" :
                    f.severity === "Medium" ? "bg-orange-500/5 border-orange-500/20" :
                    "bg-blue-500/5 border-blue-500/20"
                  }`}>
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white">{f.target}</span>
                      <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                        f.severity === "High" ? "bg-red-600 text-white" :
                        f.severity === "Medium" ? "bg-orange-500 text-white" :
                        "bg-blue-500 text-white"
                      }`}>
                        {f.severity}
                      </span>
                    </div>
                    <p className="text-gray-300 font-light">{f.message}</p>
                    <p className="text-[10px] text-gray-500 italic">Remedy: {f.remedy}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Audit Logs Trail */}
          <div className="glass-panel p-6 space-y-4">
            <h3 className="text-base font-bold text-white font-outfit border-b border-white/5 pb-3">🛡️ Permission Audit Trail</h3>
            
            {logs.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-xs">
                No recent changes logged.
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
                {logs.map((log) => (
                  <div key={log.id} className="text-xs border-b border-white/5 pb-2 last:border-b-0 space-y-1">
                    <div className="flex justify-between text-[10px] text-gray-500">
                      <span>Actor ID: {log.actor_id}</span>
                      <span>{new Date(log.timestamp).toLocaleDateString()}</span>
                    </div>
                    <p className="text-gray-300">
                      Modified <span className="font-semibold text-white">{log.target_type} ID {log.target_id.slice(0, 8)}</span>
                    </p>
                    <div className="bg-black/30 p-1.5 rounded font-mono text-[10px] text-violet-400">
                      {JSON.stringify(log.details)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right column: Interactive Matrix Grid */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 space-y-6 overflow-hidden">
            <div className="border-b border-white/5 pb-3">
              <h3 className="text-lg font-bold text-white font-outfit">🛡️ Roles x Permissions Matrix</h3>
              <p className="text-xs text-gray-400">Toggle permissions directly. Hover over permission tags to review descriptions.</p>
            </div>

            <div className="overflow-x-auto overflow-y-auto max-h-[600px] border border-white/5 rounded-lg scrollbar-thin">
              <table className="min-w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-black/40 border-b border-white/10 text-gray-300">
                    <th className="py-3 px-4 font-semibold sticky left-0 bg-black/80 z-10">Role Name</th>
                    {PERMISSIONS_TO_DISPLAY.map(p => (
                      <th key={p} className="py-3 px-4 font-mono text-[10px] uppercase text-center min-w-[120px]" title={p}>
                        {p.replace('_', ' ')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {roles.map(role => {
                    const isEveryone = role.id === guildId;
                    return (
                      <tr key={role.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-white sticky left-0 bg-black/90 shadow-md flex items-center space-x-2">
                          <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ backgroundColor: role.color }} />
                          <span className="truncate max-w-[120px]">{role.name}</span>
                          {isEveryone && <span className="text-[9px] uppercase font-mono px-1 rounded bg-white/10 text-gray-400">Global</span>}
                        </td>
                        {PERMISSIONS_TO_DISPLAY.map(permName => {
                          const isAllowed = role.permissions[permName] || false;
                          const updating = updatingRoleId === role.id;
                          return (
                            <td key={permName} className="py-3.5 px-4 text-center">
                              <input
                                type="checkbox"
                                checked={isAllowed}
                                disabled={updating}
                                onChange={() => handleTogglePermission(role, permName, isAllowed)}
                                className={`rounded border-white/15 text-violet-600 focus:ring-0 focus:ring-offset-0 bg-black/40 h-4.5 w-4.5 cursor-pointer ${
                                  updating ? "opacity-50" : ""
                                }`}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
