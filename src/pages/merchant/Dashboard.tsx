import { useState, useEffect } from 'react';
import { useAuthStore } from '@stores/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Users, CreditCard, Award, TrendingUp } from 'lucide-react';

interface DashboardStats {
  totalCards: number;
  activeCards: number;
  totalCustomers: number;
  totalStamps: number;
  recentStamps: number;
}

interface TopCard {
  id: string;
  title: string;
  stampCount: number;
}

export default function MerchantDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats>({
    totalCards: 0,
    activeCards: 0,
    totalCustomers: 0,
    totalStamps: 0,
    recentStamps: 0
  });
  const [topCards, setTopCards] = useState<TopCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    const fetchDashboardData = async () => {
      setLoading(true);
      // Mock data for now
      setTimeout(() => {
        setStats({
          totalCards: 5,
          activeCards: 3,
          totalCustomers: 47,
          totalStamps: 156,
          recentStamps: 23
        });
        setTopCards([
          { id: '1', title: 'Coffee Loyalty Card', stampCount: 89 },
          { id: '2', title: 'Sandwich Stamp Card', stampCount: 45 },
          { id: '3', title: 'Smoothie Rewards', stampCount: 22 }
        ]);
        setLoading(false);
      }, 1000);
    };

    fetchDashboardData();
  }, []);

  const StatCard = ({ title, value, icon: Icon, trend }: { title: string; value: number; icon: any; trend?: number }) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {trend && (
              <p className="text-xs text-green-600 flex items-center mt-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{trend}%
              </p>
            )}
          </div>
          <Icon className="h-8 w-8 text-blue-500" />
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.name || 'Merchant'}!
        </h1>
        <p className="text-gray-600">
          Here's what's happening with your loyalty cards today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Cards" value={stats.totalCards} icon={CreditCard} />
        <StatCard title="Active Cards" value={stats.activeCards} icon={CreditCard} />
        <StatCard title="Total Customers" value={stats.totalCustomers} icon={Users} />
        <StatCard title="Total Stamps" value={stats.totalStamps} icon={Award} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">New stamps this week</p>
                  <p className="text-sm text-gray-600">{stats.recentStamps} stamps given</p>
                </div>
                <Badge variant="default">Active</Badge>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Customer engagement</p>
                  <p className="text-sm text-gray-600">{stats.totalCustomers} customers participating</p>
                </div>
                <Badge variant="secondary">Growing</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Performing Cards */}
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Cards</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCards.map((card) => (
                <div key={card.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{card.title}</p>
                    <p className="text-sm text-gray-600">{card.stampCount} stamps</p>
                  </div>
                  <Badge variant="outline">Popular</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Create New Card
          </Button>
          <Button variant="outline" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            View Customers
          </Button>
          <Button variant="outline" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Manage Cards
          </Button>
        </div>
      </div>
    </div>
  );
}