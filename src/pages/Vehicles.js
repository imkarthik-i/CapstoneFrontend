import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert, Card, Badge } from 'react-bootstrap';
import { vehicleAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Vehicles = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    vehicleNumber: '',
    vehicleType: '',
    ownerName: '',
    mobileNumber: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const response = await vehicleAPI.getAll();
      setVehicles(response.data);
    } catch (err) {
      setError('Failed to fetch vehicles');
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
      await vehicleAPI.create(formData);
      setSuccess('Vehicle registered successfully');
      setShowModal(false);
      setFormData({ vehicleNumber: '', vehicleType: '', ownerName: '', mobileNumber: '' });
      fetchVehicles();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register vehicle');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      try {
        await vehicleAPI.delete(id);
        setSuccess('Vehicle deleted successfully');
        fetchVehicles();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete vehicle');
      }
    }
  };

  const isOwnVehicle = (vehicle) => {
    return vehicle.userId && user && vehicle.userId.toString() === user.userId?.toString();
  };

  const getVehicleTypeBadge = (type) => {
    const variants = {
      'Car': 'primary',
      'Bike': 'success',
      'Truck': 'warning',
      'EV': 'info'
    };
    return variants[type] || 'secondary';
  };

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Vehicle Management</h2>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          + Register New Vehicle
        </Button>
      </div>

      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}

      <Card className="shadow-sm">
        <Card.Body>
          <Table hover responsive className="mb-0">
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>Vehicle Number</th>
                <th>Type</th>
                <th>Owner Name</th>
                <th>Mobile Number</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((vehicle, index) => (
                <tr key={vehicle.vehicleId}>
                  <td>{index + 1}</td>
                  <td>
                    <strong>{vehicle.vehicleNumber}</strong>
                  </td>
                  <td>
                    <Badge bg={getVehicleTypeBadge(vehicle.vehicleType)}>
                      {vehicle.vehicleType}
                    </Badge>
                  </td>
                  <td>{vehicle.ownerName}</td>
                  <td>{vehicle.mobileNumber}</td>
                  <td>
                    {isOwnVehicle(vehicle) ? (
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDelete(vehicle.vehicleId)}
                      >
                        Delete
                      </Button>
                    ) : (
                      <Badge bg="light" text="muted">
                        {user?.role === 'ROLE_ADMIN' ? 'Admin View' : 'Other User'}
                      </Badge>
                    )}
                  </td>
                </tr>
              ))}
              {vehicles.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    No vehicles found
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Register New Vehicle</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Vehicle Number</Form.Label>
              <Form.Control
                type="text"
                name="vehicleNumber"
                value={formData.vehicleNumber}
                onChange={handleChange}
                placeholder="Enter vehicle number"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Vehicle Type</Form.Label>
              <Form.Select
                name="vehicleType"
                value={formData.vehicleType}
                onChange={handleChange}
                required
              >
                <option value="">Select Type</option>
                <option value="Car">Car</option>
                <option value="Bike">Bike</option>
                <option value="Truck">Truck</option>
                <option value="EV">EV</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Owner Name</Form.Label>
              <Form.Control
                type="text"
                name="ownerName"
                value={formData.ownerName}
                onChange={handleChange}
                placeholder="Enter owner name"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Mobile Number</Form.Label>
              <Form.Control
                type="text"
                name="mobileNumber"
                value={formData.mobileNumber}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Register Vehicle
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Vehicles;