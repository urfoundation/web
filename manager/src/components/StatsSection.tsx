import React, { useState, useEffect } from 'react';
import { BarChart3, RefreshCw, AlertCircle, Activity, Clock, Database, Search, DollarSign, Users, TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { fetchProviderStats } from '../services/api';
import type { Provider } from '../services/api';
import {
  formatTransferGib,
  formatUptimeHours,
  providerStatsPage,
  providerStatsTotals,
  uptimeLevel,
} from '../services/providerStats';
import toast from 'react-hot-toast';

const UPTIME_DOT = {
  high: 'bg-ur-green',
  fair: 'bg-ur-yellow-light',
  low: 'bg-ur-coral',
};

const StatsSection: React.FC = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState<Provider[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);

  const loadStats = async () => {
    if (!token) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetchProviderStats(token);
      
      if (response.error) {
        setError(response.error.message);
        toast.error(response.error.message);
      } else {
        setStats(response.providers || []);
        setLastUpdated(response.created_time);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load statistics';
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const totals = providerStatsTotals(stats);
  const table = providerStatsPage(stats, currentPage);

  const StatCard = ({ title, value, icon: Icon, accent }: {
    title: string;
    value: string | number;
    icon: React.ElementType;
    accent: string;
  }) => (
    <div className="bg-ur-panel rounded-ur shadow-ur-flat p-6 border border-ur-border hover:border-ur-active transition-all duration-300 transform hover:scale-105">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-ur-gray">{title}</p>
          <p className="text-2xl font-semibold mt-1 text-ur-white">{value}</p>
        </div>
        <div className={`${accent} p-3 rounded-ur shadow-ur-flat`}>
          <Icon className="h-6 w-6 text-ur-black" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-staggerFadeUp" style={{ animationDelay: '0.1s' }}>
        <div>
          <h2 className="text-3xl font-bold text-ur-white flex items-center gap-3">
            <div className="p-2 bg-ur-green rounded-ur">
              <BarChart3 className="text-ur-black" size={28} />
            </div>
            Provider Statistics
          </h2>
          <p className="text-ur-gray mt-2">
            Your providers in the last 24 hours
          </p>
          {lastUpdated && (
            <p className="text-sm text-ur-gray-dark mt-1 flex items-center gap-2">
              <Activity size={14} />
              Last updated: {new Date(lastUpdated).toLocaleString()}
            </p>
          )}
        </div>
        
        <button
          onClick={loadStats}
          disabled={isLoading}
          className="flex items-center gap-2 bg-ur-green hover:bg-ur-green/90 text-ur-black px-6 py-3 rounded-ur transition-colors duration-100 disabled:opacity-60"
        >
          <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
          Refresh Stats
        </button>
      </div>

      {error && (
        <div className="bg-ur-coral/15 border border-ur-coral p-4 rounded-ur flex items-start gap-3">
          <AlertCircle size={20} className="text-ur-coral mt-0.5 shrink-0" />
          <div>
            <h3 className="font-medium text-ur-coral">Error loading statistics</h3>
            <p className="text-ur-coral">{error}</p>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-ur-border border-t-ur-green"></div>
            <div className="absolute inset-0 rounded-full bg-linear-to-r/srgb from-ur-green/20 to-ur-blue/20 animate-pulse"></div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 animate-staggerFadeUp" style={{ animationDelay: '0.15s' }}>
            <StatCard
              title="Active Providers"
              value={totals.activeProviders}
              icon={Activity}
              accent="bg-ur-green"
            />
            <StatCard
              title="Average Uptime"
              value={formatUptimeHours(totals.averageUptimeHours)}
              icon={Clock}
              accent="bg-ur-blue-light"
            />
            <StatCard
              title="Total Data Transfer"
              value={formatTransferGib(totals.transferGib)}
              icon={Database}
              accent="bg-ur-pink"
            />
            <StatCard
              title="Total Search Interest"
              value={totals.interest}
              icon={Search}
              accent="bg-ur-yellow-light"
            />
            <StatCard
              title="Total Payout"
              value={`$${totals.payout.toFixed(2)}`}
              icon={DollarSign}
              accent="bg-ur-green"
            />
            <StatCard
              title="Total Contracts"
              value={totals.contracts}
              icon={Users}
              accent="bg-ur-blue-light"
            />
          </div>

          <div className="bg-ur-panel rounded-ur shadow-ur-flat overflow-hidden border border-ur-border animate-staggerFadeUp" style={{ animationDelay: '0.2s' }}>
            <div className="bg-ur-raised px-6 py-4 border-b border-ur-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-ur-white">Provider Details</h3>
                  <p className="text-sm text-ur-gray mt-1">Detailed performance metrics for each provider</p>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp size={16} className="text-ur-green" />
                  <span className="text-sm text-ur-gray">{stats.length} providers</span>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-ur-border">
                <thead className="bg-ur-black">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-ur-gray uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-ur-gray uppercase tracking-wider">Client ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-ur-gray uppercase tracking-wider">Uptime</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-ur-gray uppercase tracking-wider">Transfer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-ur-gray uppercase tracking-wider">Payout</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-ur-gray uppercase tracking-wider">Interest</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-ur-gray uppercase tracking-wider">Contracts</th>
                  </tr>
                </thead>
                <tbody className="bg-ur-panel divide-y divide-ur-border">
                  {table.providers.map((provider, index) => (
                    <tr key={provider.client_id} className={`hover:bg-ur-raised/50 transition-colors ${index % 2 === 0 ? 'bg-ur-panel' : 'bg-ur-tint'}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
 provider.connected
 ? 'bg-ur-green/10 text-ur-green border border-ur-green'
 : 'bg-ur-coral/10 text-ur-coral border border-ur-coral'
 }`}>
                          {provider.connected ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-ur-gray font-mono">
                        {provider.client_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-ur-white">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
 UPTIME_DOT[uptimeLevel(provider.uptime_last_24h)]
 }`}></div>
                          {formatUptimeHours(provider.uptime_last_24h)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-ur-white font-medium">
                        {formatTransferGib(provider.transfer_data_last_24h)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-ur-green font-medium">
                        ${provider.payout_last_24h.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-ur-blue-light">
                        {provider.search_interest_last_24h}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-ur-pink">
                        {provider.contracts_last_24h}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {stats.length === 0 && !isLoading && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-ur-raised rounded-full flex items-center justify-center mx-auto mb-4">
                    <BarChart3 className="text-ur-gray-dark" size={24} />
                  </div>
                  <h3 className="text-lg font-medium text-ur-white mb-2">No Statistics Available</h3>
                  <p className="text-ur-gray italic">No provider statistics found. Try refreshing the data.</p>
                </div>
              )}
            </div>

            {table.pageCount > 1 && (
              <div className="flex items-center justify-between gap-4 px-6 py-4 border-t border-ur-border">
                <span className="text-sm text-ur-gray">
                  Showing {table.first} to {table.last} of {stats.length} providers
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(table.page - 1)}
                    disabled={table.page === 1}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-ur-raised text-ur-gray hover:bg-ur-hover border border-ur-border transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(table.page + 1)}
                    disabled={table.page === table.pageCount}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-ur-raised text-ur-gray hover:bg-ur-hover border border-ur-border transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StatsSection;