import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert, Card } from 'react-bootstrap';
import { parkingLotAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ParkingLots = () => {
  const { isAdmin } = useAuth();
  const [lots, setLots] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    lotName: '',
    location: '',
    totalSlots: 0
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchLots();
  }, []);

  const fetchLots = async () => {
    try {
      const response = await parkingLotAPI.getAll();
      setLots(response.data);
    } catch (err) {
      setError('Failed to fetch parking lots');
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
      await parkingLotAPI.create(formData);
      setSuccess('Parking lot created successfully');
      setShowModal(false);
      setFormData({ lotName: '', location: '', totalSlots: 0 });
      fetchLots();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create parking lot');
    }
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-0">Parking Lots</h2>
          <p className="text-muted mb-0">Manage parking lot locations</p>
        </div>
        {isAdmin && (
          <Button variant="primary" onClick={() => setShowModal(true)}>
            + Add New Lot
          </Button>
        )}
      </div>

      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}

      <Card className="shadow-sm">
        <Card.Body>
          <Table hover responsive className="mb-0">
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>Lot Name</th>
                <th>Location</th>
                <th>Total Slots</th>
              </tr>
            </thead>
            <tbody>
              {lots.map((lot, index) => (
                <tr key={lot.lotId}>
                  <td>{index + 1}</td>
                  <td><strong>{lot.lotName}</strong></td>
                  <td>{lot.location}</td>
                  <td>{lot.totalSlots}</td>
                </tr>
              ))}
              {lots.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center text-muted py-4">
                    No parking lots found
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Add New Parking Lot</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Lot Name</Form.Label>
              <Form.Control
                type="text"
                name="lotName"
                value={formData.lotName}
                onChange={handleChange}
                placeholder="Enter lot name"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Location</Form.Label>
              <Form.Control
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Enter location"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Total Slots</Form.Label>
              <Form.Control
                type="number"
                name="totalSlots"
                value={formData.totalSlots}
                onChange={handleChange}
                min="1"
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Lot
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default ParkingLots;