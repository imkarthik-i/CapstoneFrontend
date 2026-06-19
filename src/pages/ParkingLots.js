import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert, Card } from 'react-bootstrap';
import { parkingLotAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ParkingLots = () => {
  const { isAdmin } = useAuth();
  const [lots, setLots] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedLot, setSelectedLot] = useState(null);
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

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await parkingLotAPI.create(formData);
      setSuccess('Parking lot created successfully');
      setShowCreateModal(false);
      setFormData({ lotName: '', location: '', totalSlots: 0 });
      fetchLots();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create parking lot');
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await parkingLotAPI.update(selectedLot.lotId, formData);
      setSuccess('Parking lot updated successfully');
      setShowEditModal(false);
      setSelectedLot(null);
      fetchLots();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update parking lot');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this parking lot?')) {
      try {
        await parkingLotAPI.delete(id);
        setSuccess('Parking lot deleted successfully');
        fetchLots();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete parking lot');
      }
    }
  };

  const openEdit = (lot) => {
    setSelectedLot(lot);
    setFormData({ lotName: lot.lotName, location: lot.location, totalSlots: lot.totalSlots });
    setShowEditModal(true);
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-0">Parking Lots</h2>
          <p className="text-muted mb-0">Manage parking lot locations</p>
        </div>
        {isAdmin && (
          <Button variant="primary" onClick={() => setShowCreateModal(true)}>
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
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {lots.map((lot, index) => (
                <tr key={lot.lotId}>
                  <td>{index + 1}</td>
                  <td><strong>{lot.lotName}</strong></td>
                  <td>{lot.location}</td>
                  <td>{lot.totalSlots}</td>
                  {isAdmin && (
                    <td>
                      <Button variant="outline-primary" size="sm" className="me-2" onClick={() => openEdit(lot)}>Edit</Button>
                      <Button variant="outline-danger" size="sm" onClick={() => handleDelete(lot.lotId)}>Delete</Button>
                    </td>
                  )}
                </tr>
              ))}
              {lots.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 5 : 4} className="text-center text-muted py-4">
                    No parking lots found
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Create Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} centered>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Add New Parking Lot</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreate}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Lot Name</Form.Label>
              <Form.Control type="text" name="lotName" value={formData.lotName} onChange={handleChange} placeholder="Enter lot name" required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Location</Form.Label>
              <Form.Control type="text" name="location" value={formData.location} onChange={handleChange} placeholder="Enter location" required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Total Slots</Form.Label>
              <Form.Control type="number" name="totalSlots" value={formData.totalSlots} onChange={handleChange} min="1" required />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Create Lot</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Edit Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton className="bg-warning text-white">
          <Modal.Title>Edit Parking Lot</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEdit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Lot Name</Form.Label>
              <Form.Control type="text" name="lotName" value={formData.lotName} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Location</Form.Label>
              <Form.Control type="text" name="location" value={formData.location} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Total Slots</Form.Label>
              <Form.Control type="number" name="totalSlots" value={formData.totalSlots} onChange={handleChange} min="1" required />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button variant="warning" type="submit">Save Changes</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default ParkingLots;
