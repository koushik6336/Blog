import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  Users,
  FileText,
  Mail,
  TrendingUp,
  Clock,
  ArrowUpRight,
  BarChart3,
} from 'lucide-react';
import { useAnalytics } from '../../hooks/useData';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { formatRelativeDate } from '../../lib/utils';

export function AdminDashboard() {
  const { stats, loading } = useAnalytics();

  useEffect(() => {
    document.title = 'Dashboard - Admin';
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Views',
      value: stats.totalViews.toLocaleString(),
      icon: Eye,
      color: '#e31e24',
      change: `+${stats.viewsToday} today`,
    },
    {
      label: 'Unique Visitors',
      value: stats.uniqueVisitors.toLocaleString(),
      icon: Users,
      color: '#1a73e8',
    },
    {
      label: 'Published Posts',
      value: stats.totalPosts.toString(),
      icon: FileText,
      color: '#10b981',
    },
    {
      label: 'Subscribers',
      value: stats.totalSubscribers.toLocaleString(),
      icon: Mail,
      color: '#ff6b00',
    },
  ];

  const maxViews = Math.max(...stats.viewsByDay.map(d => d.views), 1);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Dashboard</h1>
        <p className="text-gray-500">Overview of your blog performance</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div key={stat.label} className="card-cyber">
            <div className="flex items-start justify-between mb-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${stat.color}15` }}
              >
                <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
              </div>
              {stat.change && (
                <span className="flex items-center gap-1 text-xs text-[#10b981]">
                  <TrendingUp className="w-3 h-3" />
                  {stat.change}
                </span>
              )}
            </div>
            <p className="text-3xl font-bold text-[#1a1a2e] mb-1">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-cyber">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-[#1a1a2e] flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#e31e24]" />
              Views (Last 7 Days)
            </h2>
          </div>
          <div className="h-48 flex items-end gap-2">
            {stats.viewsByDay.map((day, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className="w-full bg-[#e31e24]/20 rounded-t transition-all hover:bg-[#e31e24]/40"
                  style={{
                    height: `${(day.views / maxViews) * 100}%`,
                    minHeight: day.views > 0 ? '8px' : '2px',
                  }}
                />
                <span className="text-xs text-gray-500">
                  {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-cyber">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-[#1a1a2e] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#e31e24]" />
              Top Posts
            </h2>
            <Link
              to="/admin/posts"
              className="text-sm text-[#e31e24] hover:underline flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {stats.topPosts.length > 0 ? (
              stats.topPosts.map((post, index) => (
                <div
                  key={post.id}
                  className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <span className="w-6 h-6 rounded-full bg-[#e31e24] text-white text-sm font-medium flex items-center justify-center">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#1a1a2e] truncate font-medium">{post.title}</p>
                    <p className="text-xs text-gray-500">
                      {(post.view_count || 0).toLocaleString()} views
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm text-center py-4">No posts yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="card-cyber">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-[#1a1a2e] flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#e31e24]" />
            Recent Activity
          </h2>
        </div>
        <div className="space-y-3">
          {stats.recentEvents.length > 0 ? (
            stats.recentEvents.map((event) => (
              <div
                key={event.id}
                className="flex items-center gap-4 p-3 rounded-lg bg-gray-50"
              >
                <div className="w-2 h-2 rounded-full bg-[#e31e24]" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#1a1a2e]">
                    Page view: <span className="text-[#e31e24] font-medium">{event.page_path}</span>
                  </p>
                  {event.referrer && (
                    <p className="text-xs text-gray-500 truncate">
                      From: {event.referrer}
                    </p>
                  )}
                </div>
                <span className="text-xs text-gray-500 flex-shrink-0">
                  {formatRelativeDate(event.created_at)}
                </span>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-sm text-center py-4">No recent activity</p>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Link
          to="/admin/posts/new"
          className="card-cyber hover:border-[#e31e24] text-center group"
        >
          <FileText className="w-8 h-8 text-[#e31e24] mx-auto mb-3" />
          <p className="text-[#1a1a2e] font-medium group-hover:text-[#e31e24] transition-colors">Create New Post</p>
        </Link>
        <Link
          to="/admin/categories"
          className="card-cyber hover:border-[#1a73e8] text-center group"
        >
          <Eye className="w-8 h-8 text-[#1a73e8] mx-auto mb-3" />
          <p className="text-[#1a1a2e] font-medium group-hover:text-[#1a73e8] transition-colors">Manage Categories</p>
        </Link>
        <Link
          to="/admin/subscribers"
          className="card-cyber hover:border-[#ff6b00] text-center group"
        >
          <Mail className="w-8 h-8 text-[#ff6b00] mx-auto mb-3" />
          <p className="text-[#1a1a2e] font-medium group-hover:text-[#ff6b00] transition-colors">View Subscribers</p>
        </Link>
      </div>
    </div>
  );
}
