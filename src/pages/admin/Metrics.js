import { useState, useEffect } from 'react';
import { userAPI, vehicleAPI, parkingLotAPI, parkingSlotAPI, reservationAPI, parkingAPI } from '../../services/api';
import Breadcrumb from '../../components/ui/Breadcrumb';
import StatCard from '../../components/ui/StatCard';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';
import { FiUsers, FiTruck, FiMapPin, FiLayers, FiCalendar, FiActivity } from 'react-icons/fi';
import { Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Metrics() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, vehiclesRes, lotsRes, slotsRes, reservationsRes, transactionsRes] = await Promise.allSettled([
        userAPI.getAll(),
        vehicleAPI.getAll(),
        parkingLotAPI.getAll(),
        parkingSlotAPI.getAll(),
        reservationAPI.getAll(),
        parkingAPI.getAll(),
      ]);

      const users = usersRes.status === 'fulfilled' ? usersRes.value.data : [];
      const vehicles = vehiclesRes.status === 'fulfilled' ? vehiclesRes.value.data : [];
      const lots = lotsRes.status === 'fulfilled' ? lotsRes.value.data : [];
      const slots = slotsRes.status === 'fulfilled' ? slotsRes.value.data : [];
      const reservations = reservationsRes.status === 'fulfilled' ? reservationsRes.value.data : [];
      const transactions = transactionsRes.status === 'fulfilled' ? transactionsRes.value.data : [];

      setMetrics({
        users: Array.isArray(users) ? users.length : 0,
        vehicles: Array.isArray(vehicles) ? vehicles.length : 0,
        lots: Array.isArray(lots) ? lots.length : 0,
        slots: Array.isArray(slots) ? slots.length : 0,
        reservations: Array.isArray(reservations) ? reservations.length : 0,
        transactions: Array.isArray(transactions) ? transactions.length : 0,
        availableSlots: Array.isArray(slots) ? slots.filter(s => s.status === 'AVAILABLE').length : 0,
        occupiedSlots: Array.isArray(slots) ? slots.filter(s => s.status === 'OCCUPIED').length : 0,
        reservedSlots: Array.isArray(slots) ? slots.filter(s => s.status === 'RESERVED').length : 0,
      });
    } catch (err) {
      setError('Failed to load metrics');
    } finally {
      setLoading(false);
    }
  };

  const slotData = metrics ? [
    { name: 'Available', value: metrics.availableSlots },
    { name: 'Occupied', value: metrics.occupiedSlots },
    { name: 'Reserved', value: metrics.reservedSlots },
  ] : [];

  return (
    <div>
      <Breadcrumb items={[{ label: 'System Metrics' }]} />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">System Metrics</h1>
        <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">Overall system statistics</p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={loadMetrics} />
      ) : loading ? (
        <LoadingSkeleton type="card" count={6} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <StatCard icon={FiUsers} label="Total Users" value={metrics.users} color="primary" />
            <StatCard icon={FiTruck} label="Total Vehicles" value={metrics.vehicles} color="blue" />
            <StatCard icon={FiMapPin} label="Parking Lots" value={metrics.lots} color="purple" />
            <StatCard icon={FiLayers} label="Total Slots" value={metrics.slots} color="cyan" />
            <StatCard icon={FiCalendar} label="Reservations" value={metrics.reservations} color="amber" />
            <StatCard icon={FiActivity} label="Transactions" value={metrics.transactions} color="emerald" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-surface-900 dark:text-white mb-4">Slot Distribution</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={slotData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {slotData.map((entry, index) => (
                        <Cell key={index} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card p-5">
              <h3 className="text-sm font-semibold text-surface-900 dark:text-white mb-4">System Overview</h3>
              <div className="space-y-4">
                {[
                  { label: 'Occupancy Rate', value: metrics.slots > 0 ? Math.round(metrics.occupiedSlots / metrics.slots * 100) : 0, max: 100 },
                  { label: 'Utilization', value: metrics.slots > 0 ? Math.round((metrics.occupiedSlots + metrics.reservedSlots) / metrics.slots * 100) : 0, max: 100 },
                  { label: 'Reservation Rate', value: metrics.slots > 0 ? Math.round(metrics.reservedSlots / metrics.slots * 100) : 0, max: 100 },
                ].map(item => (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-surface-600 dark:text-surface-400">{item.label}</span>
                      <span className="font-medium text-surface-900 dark:text-white">{item.value}%</span>
                    </div>
                    <div className="h-2 bg-surface-100 dark:bg-surface-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-600 transition-all duration-500"
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
