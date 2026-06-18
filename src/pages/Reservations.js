import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert, Row, Col, Card, Badge } from 'react-bootstrap';
import { reservationAPI, vehicleAPI, parkingSlotAPI } from '../services/api';

const Reservations = () => {
  const [reservations, setReservations] = useState([]);
  const [myReservations, setMyReservations] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('my');
  const [formData, setFormData] = useState({
    vehicleId: '',
    slotId: '',
    startTime: '',
    endTime: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchMyReservations();
    fetchAllReservations();
    fetchVehicles();
    fetchAvailableSlots();
  }, []);

  const fetchMyReservations = async () => {
    try {
      const response = await reservationAPI.getMy();
      setMyReservations(response.data);
    } catch (err) {
      setError('Failed to fetch your reservations');
    }
  };

  const fetchAllReservations = async () => {
    try {
      const response = await reservationAPI.getAll();
      setReservations(response.data);
    } catch (err) {
      setError('Failed to fetch reservations');
    }
  };

  const fetchVehicles = async () => {
    try {
      const response = await vehicleAPI.getMy();
      setVehicles(response.data);
    } catch (err) {
      // Fallback to all vehicles if user has none
      try {
        const response = await vehicleAPI.getAll();
        setVehicles(response.data);
      } catch (err2) {
        setError('Failed to fetch vehicles');
      }
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      const response = await parkingSlotAPI.getAvailable();
      setAvailableSlots(response.data);
    } catch (err) {
      setError('Failed to fetch available slots');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const startTime = formData.startTime ? new Date(formData.startTime).toISOString().slice(0, 19) : null;
      const endTime = formData.endTime ? new Date(formData.endTime).toISOString().slice(0, 19) : null;
      await reservationAPI.create(formData.vehicleId, formData.slotId, startTime, endTime);
      setSuccess('Reservation created successfully');
      setShowModal(false);
      setFormData({ vehicleId: '', slotId: '', startTime: '', endTime: '' });
      fetchMyReservations();
      fetchAllReservations();
      fetchAvailableSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create reservation');
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to cancel this reservation?')) {
      try {
        await reservationAPI.cancel(id);
        setSuccess('Reservation cancelled successfully');
        fetchMyReservations();
        fetchAllReservations();
        fetchAvailableSlots();
      } catch (err) {
        setError('Failed to cancel reservation');
      }
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      PENDING: 'warning',
      CONFIRMED: 'success',
      CANCELLED: 'danger'
    };
    return variants[status] || 'secondary';
  };

  const isPreBooking = (reservation) => {
    return reservation.startTime && new Date(reservation.startTime) > new Date();
  };

  const displayReservations = activeTab === 'my' ? myReservations : reservations;

  return (
    <Container className="mt-4">
      <h2 className="mb-4">Reservation Management</h2>
      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}
      
      <Row className="mb-3">
        <Col>
          <Button
            variant={activeTab === 'my' ? 'primary' : 'outline-primary'}
            onClick={() => setActiveTab('my')}
            className="me-2"
          >
            My Reservations ({myReservations.length})
          </Button>
          <Button
            variant={activeTab === 'all' ? 'primary' : 'outline-primary'}
            onClick={() => setActiveTab('all')}
          >
            All Reservations ({reservations.length})
          </Button>
        </Col>
        <Col className="text-end">
          <Button variant="success" onClick={() => setShowModal(true)}>
            + New Reservation
          </Button>
        </Col>
      </Row>

      <Card>
        <Card.Body>
          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>ID</th>
                <th>Vehicle</th>
                <th>Slot</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayReservations.map((reservation) => (
                <tr key={reservation.reservationId}>
                  <td>{reservation.reservationId}</td>
                  <td>
                    {reservation.vehicleNumber || `ID: ${reservation.vehicleId}`}
                  </td>
                  <td>
                    {reservation.slotNumber || `ID: ${reservation.slotId}`}
                    {isPreBooking(reservation) && (
                      <Badge bg="info" className="ms-1">Pre-booked</Badge>
                    )}
                  </td>
                  <td>
                    {reservation.startTime 
                      ? new Date(reservation.startTime).toLocaleString()
                      : '-'}
                  </td>
                  <td>
                    {reservation.endTime 
                      ? new Date(reservation.endTime).toLocaleString()
                      : '-'}
                  </td>
                  <td>
                    <span className={`badge bg-${getStatusBadge(reservation.status)}`}>
                      {reservation.status}
                    </span>
                  </td>
                  <td>
                    {reservation.status !== 'CANCELLED' && (
                      <Button variant="warning" size="sm" onClick={() => handleCancel(reservation.reservationId)}>
                        Cancel
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
              {displayReservations.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center text-muted">
                    No reservations found
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create New Reservation (Pre-booking)</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Alert variant="info">
              <strong>Pre-booking:</strong> Select a future start and end time to reserve a slot in advance.
              Leave times empty for immediate reservation.
            </Alert>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Vehicle</Form.Label>
                  <Form.Select
                    name="vehicleId"
                    value={formData.vehicleId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Vehicle</option>
                    {vehicles.map((vehicle) => (
                      <option key={vehicle.vehicleId} value={vehicle.vehicleId}>
                        {vehicle.vehicleNumber} - {vehicle.ownerName}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Available Slot</Form.Label>
                  <Form.Select
                    name="slotId"
                    value={formData.slotId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Slot</option>
                    {availableSlots.map((slot) => (
                      <option key={slot.slotId} value={slot.slotId}>
                        {slot.slotNumber} - {slot.slotType} (Floor {slot.floorNumber})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Time (for pre-booking)</Form.Label>
                  <Form.Control
                    type="datetime-local"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                  />
                  <Form.Text className="text-muted">
                    Leave empty for immediate reservation
                  </Form.Text>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>End Time (for pre-booking)</Form.Label>
                  <Form.Control
                    type="datetime-local"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                  />
                  <Form.Text className="text-muted">
                    Leave empty for open-ended reservation
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Close
            </Button>
            <Button variant="primary" type="submit">
              Create Reservation
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Reservations;