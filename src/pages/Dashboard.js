import React, { useState, useEffect } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { parkingLotAPI, parkingSlotAPI, vehicleAPI, reservationAPI, userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { isAdmin, user } = useAuth();
  const [stats, setStats] = useState({
    lots: 0,
    slots: 0,
    availableSlots: 0,
    vehicles: 0,
    reservations: 0,
    users: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (isAdmin) {
          const [lotsRes, slotsRes, availableRes, vehiclesRes, reservationsRes, usersRes] = await Promise.all([
            parkingLotAPI.getAll(),
            parkingSlotAPI.getAll(),
            parkingSlotAPI.getAvailable(),
            vehicleAPI.getAll(),
            reservationAPI.getAll(),
            userAPI.getAll()
          ]);

          setStats({
            lots: lotsRes.data.length,
            slots: slotsRes.data.length,
            availableSlots: availableRes.data.length,
            vehicles: vehiclesRes.data.length,
            reservations: reservationsRes.data.length,
            users: usersRes.data.length
          });
        } else {
          const [vehiclesRes, reservationsRes] = await Promise.all([
            vehicleAPI.getMy(),
            reservationAPI.getMy()
          ]);

          setStats({
            vehicles: vehiclesRes.data.length,
            reservations: reservationsRes.data.length
          });
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, [isAdmin]);

  const adminStatCards = [
    { title: 'Total Users', value: stats.users, icon: '👥', color: '#667eea', link: '/admin/users' },
    { title: 'Parking Lots', value: stats.lots, icon: '🏢', color: '#764ba2', link: '/lots' },
    { title: 'Total Slots', value: stats.slots, icon: '🅿️', color: '#3b82f6', link: '/slots' },
    { title: 'Available', value: stats.availableSlots, icon: '✅', color: '#10b981', link: '/availability' },
    { title: 'All Vehicles', value: stats.vehicles, icon: '🚗', color: '#f59e0b', link: '/vehicles' },
    { title: 'Reservations', value: stats.reservations, icon: '📅', color: '#ef4444', link: '/reservations' },
  ];

  const customerStatCards = [
    { title: 'My Vehicles', value: stats.vehicles, icon: '🚗', color: '#f59e0b', link: '/vehicles' },
    { title: 'Reservations', value: stats.reservations, icon: '📅', color: '#3b82f6', link: '/reservations' },
  ];

  const statCards = isAdmin ? adminStatCards : customerStatCards;

  return (
    <Container className="py-4">
      <div className="mb-4">
        <h2 className="fw-bold" style={{ color: '#1f2937' }}>
          Welcome, {user?.username}!
        </h2>
        <p className="text-muted">
          {isAdmin ? 'Admin Dashboard - System Overview' : 'Your Parking Dashboard'}
        </p>
      </div>

      <Row className="g-4 mb-4">
        {statCards.map((stat, index) => (
          <Col key={index} xs={6} md={4} lg={isAdmin ? 2 : 4}>
            <Link to={stat.link} className="text-decoration-none">
              <div
                className="dashboard-stat text-center"
                style={{ borderTop: `4px solid ${stat.color}` }}
              >
                <div className="fs-2 mb-2">{stat.icon}</div>
                <h3 style={{ color: stat.color }}>{stat.value}</h3>
                <p>{stat.title}</p>
              </div>
            </Link>
          </Col>
        ))}
      </Row>

      <Row className="g-4">
        <Col md={6}>
          <div className="card h-100">
            <div className="card-header bg-transparent">
              <h5 className="mb-0 fw-semibold">
                {isAdmin ? 'Admin Actions' : 'Quick Actions'}
              </h5>
            </div>
            <div className="card-body">
              <div className="d-grid gap-2">
                <Link to="/parking" className="btn btn-outline-primary text-start">
                  🚗 Record Vehicle Entry
                </Link>
                <Link to="/reservations" className="btn btn-outline-success text-start">
                  📅 Make a Reservation
                </Link>
                <Link to="/vehicles" className="btn btn-outline-warning text-start">
                  🚙 Register New Vehicle
                </Link>
                <Link to="/availability" className="btn btn-outline-info text-start">
                  🔍 Search Available Slots
                </Link>
                {isAdmin && (
                  <>
                    <Link to="/lots" className="btn btn-outline-secondary text-start">
                      🏢 Manage Parking Lots
                    </Link>
                    <Link to="/admin/users" className="btn btn-outline-dark text-start">
                      👥 Manage Users
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </Col>
        <Col md={6}>
          <div className="card h-100">
            <div className="card-header bg-transparent">
              <h5 className="mb-0 fw-semibold">
                {isAdmin ? 'System Overview' : 'My Overview'}
              </h5>
            </div>
            <div className="card-body">
              <div className="d-flex flex-column gap-3">
                {isAdmin ? (
                  <>
                    <div className="d-flex justify-content-between align-items-center p-3 rounded" style={{ background: '#f3f4f6' }}>
                      <span>Occupancy Rate</span>
                      <strong>{stats.slots > 0 ? Math.round(((stats.slots - stats.availableSlots) / stats.slots) * 100) : 0}%</strong>
                    </div>
                    <div className="d-flex justify-content-between align-items-center p-3 rounded" style={{ background: '#f3f4f6' }}>
                      <span>Available Capacity</span>
                      <strong>{stats.availableSlots} / {stats.slots}</strong>
                    </div>
                    <div className="d-flex justify-content-between align-items-center p-3 rounded" style={{ background: '#f3f4f6' }}>
                      <span>Registered Users</span>
                      <strong>{stats.users}</strong>
                    </div>
                    <div className="d-flex justify-content-between align-items-center p-3 rounded" style={{ background: '#f3f4f6' }}>
                      <span>Total Vehicles</span>
                      <strong>{stats.vehicles}</strong>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="d-flex justify-content-between align-items-center p-3 rounded" style={{ background: '#f3f4f6' }}>
                      <span>My Vehicles</span>
                      <strong>{stats.vehicles}</strong>
                    </div>
                    <div className="d-flex justify-content-between align-items-center p-3 rounded" style={{ background: '#f3f4f6' }}>
                      <span>My Reservations</span>
                      <strong>{stats.reservations}</strong>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;