import { useEffect, useState } from 'react';
import {
  BarChart3,
  Eye,
  Users,
  TrendingUp,
  Globe,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { useAnalytics } from '../../hooks/useData';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { formatRelativeDate } from '../../lib/utils';

export function AdminAnalytics() {
  const { stats, loading, refetch } = useAnalytics();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    document.title = 'Analytics - Admin';
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const maxViews = Math.max(...stats.viewsByDay.map(d => d.views), 1);

  const referrerStats = stats.allEvents.reduce((acc, event) => {
    if (event.referrer) {
      try {
        const url = new URL(event.referrer);
        const domain = url.hostname;
        if (domain === window.location.hostname) return acc; // Ignore internal navigation as referrer
        acc[domain] = (acc[domain] || 0) + 1;
      } catch {
        acc['Direct'] = (acc['Direct'] || 0) + 1;
      }
    } else {
      acc['Direct'] = (acc['Direct'] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const topReferrers = Object.entries(referrerStats)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Analytics</h1>
          <p className="text-gray-500">Track your blog performance</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="btn-cyber flex items-center gap-2"
        >
          <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card-cyber">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-[#00ff41]/20 flex items-center justify-center">
              <Eye className="w-6 h-6 text-[#00ff41]" />
            </div>
            <span className="text-xs text-[#00ff41] flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              +{stats.viewsToday} today
            </span>
          </div>
          <p className="text-3xl font-bold text-[#1a1a2e] mb-1">
            {stats.totalViews.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">Total Page Views</p>
        </div>

        <div className="card-cyber">
          <div className="w-12 h-12 rounded-xl bg-[#00d4ff]/20 flex items-center justify-center mb-4">
            <Users className="w-6 h-6 text-[#00d4ff]" />
          </div>
          <p className="text-3xl font-bold text-[#1a1a2e] mb-1">
            {stats.uniqueVisitors.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">Unique Visitors</p>
        </div>

        <div className="card-cyber">
          <div className="w-12 h-12 rounded-xl bg-[#ff6b00]/20 flex items-center justify-center mb-4">
            <BarChart3 className="w-6 h-6 text-[#ff6b00]" />
          </div>
          <p className="text-3xl font-bold text-[#1a1a2e] mb-1">
            {stats.totalViews > 0
              ? (stats.totalViews / Math.max(stats.uniqueVisitors, 1)).toFixed(1)
              : '0'}
          </p>
          <p className="text-sm text-gray-500">Views per Visitor</p>
        </div>

        <div className="card-cyber">
          <div className="w-12 h-12 rounded-xl bg-[#a855f7]/20 flex items-center justify-center mb-4">
            <Clock className="w-6 h-6 text-[#a855f7]" />
          </div>
          <p className="text-3xl font-bold text-[#1a1a2e] mb-1">
            {stats.viewsToday.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">Views Today</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-cyber">
          <h2 className="text-lg font-semibold text-[#1a1a2e] mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#e31e24]" />
            Views (Last 7 Days)
          </h2>
          <div className="h-64 flex items-end gap-3">
            {stats.viewsByDay.map((day, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-sm text-[#00ff41] font-medium">{day.views}</span>
                <div
                  className="w-full bg-gradient-to-t from-[#00ff41]/40 to-[#00ff41]/20 rounded-t-lg transition-all hover:from-[#00ff41]/60 hover:to-[#00ff41]/30"
                  style={{
                    height: `${Math.max((day.views / maxViews) * 100, 5)}%`,
                  }}
                />
                <span className="text-xs text-gray-400">
                  {new Date(day.date).toLocaleDateString('en-US', {
                    weekday: 'short',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-cyber bg-white">
          <h2 className="text-lg font-semibold text-[#1a1a2e] mb-6 flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#1a73e8]" />
            Traffic Sources
          </h2>
          {topReferrers.length > 0 ? (
            <div className="space-y-4">
              {topReferrers.map(([domain, count], index) => {
                const totalEventsCount = Math.max(stats.allEvents.length, 1);
                const percentage = Math.round(
                  (count / totalEventsCount) * 100
                );
                return (
                  <div key={domain}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-[#1a1a2e] truncate flex-1">
                        {domain}
                      </span>
                      <span className="text-sm text-gray-500 ml-4">
                        {count} ({percentage}%)
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor:
                            index === 0
                              ? '#00ff41'
                              : index === 1
                                ? '#00d4ff'
                                : index === 2
                                  ? '#ff6b00'
                                  : '#a855f7',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8 italic font-medium">No traffic data yet</p>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-cyber bg-white">
          <h2 className="text-lg font-semibold text-[#1a1a2e] mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#ff6b00]" />
            Top Performing Posts
          </h2>
          {stats.topPosts.length > 0 ? (
            <div className="space-y-3">
              {stats.topPosts.map((post, index) => (
                <div
                  key={post.id}
                  className="flex items-center gap-4 p-3 bg-gray-50 border border-gray-100/50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                    style={{
                      backgroundColor:
                        index === 0
                          ? '#00ff41'
                          : index === 1
                            ? '#00d4ff'
                            : index === 2
                              ? '#ff6b00'
                              : '#1a1a25',
                      color:
                        index < 3 ? '#0a0a0f' : '#a1a1aa',
                    }}
                  >
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#1a1a2e] truncate font-medium">{post.title}</p>
                    <p className="text-xs text-gray-500">
                      {(post.view_count || 0).toLocaleString()} views
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[#71717a] text-center py-8">No posts yet</p>
          )}
        </div>

        <div className="card-cyber bg-white">
          <h2 className="text-lg font-semibold text-[#1a1a2e] mb-6 flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#a855f7]" />
            Recent Activity
          </h2>
          {stats.recentEvents.length > 0 ? (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {stats.recentEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-start gap-3 p-3 bg-gray-50 border border-gray-100/50 rounded-lg"
                >
                  <div className="w-2 h-2 rounded-full bg-[#00ff41] mt-2" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#1a1a2e] font-medium truncate">
                      {event.page_path}
                    </p>
                    <p className="text-xs text-gray-400">
                      {formatRelativeDate(event.created_at)}
                      {event.referrer && (
                        <span className="ml-2">
                          from{' '}
                          {(() => {
                            try {
                              return new URL(event.referrer).hostname;
                            } catch {
                              return 'Direct';
                            }
                          })()}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[#71717a] text-center py-8">No recent activity</p>
          )}
        </div>
      </div>

      <div className="card-cyber text-center">
        <p className="text-[#71717a] text-sm">
          Analytics data is updated in real-time. For more detailed analytics, consider integrating
          with Google Analytics or similar services.
        </p>
      </div>
    </div>
  );
}
