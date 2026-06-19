import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert, Card, Badge } from 'react-bootstrap';
import { parkingSlotAPI, parkingLotAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ParkingSlots = () => {
  const { isAdmin } = useAuth();
  const [slots, setSlots] = useState([]);
  const [lots, setLots] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [formData, setFormData] = useState({
    lotId: '',
    slotNumber: '',
    slotType: 'CAR',
    floorNumber: 1
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSlots();
    fetchLots();
  }, []);

  const fetchSlots = async () => {
    try {
      const response = await parkingSlotAPI.getAll();
      setSlots(response.data);
    } catch (err) {
      setError('Failed to fetch slots');
    }
  };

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
      await parkingSlotAPI.create(formData);
      setSuccess('Slot created successfully');
      setShowCreateModal(false);
      setFormData({ lotId: '', slotNumber: '', slotType: 'CAR', floorNumber: 1 });
      fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create slot');
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await parkingSlotAPI.update(selectedSlot.slotId, formData);
      setSuccess('Slot updated successfully');
      setShowEditModal(false);
      setSelectedSlot(null);
      fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update slot');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this slot?')) {
      try {
        await parkingSlotAPI.delete(id);
        setSuccess('Slot deleted successfully');
        fetchSlots();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete slot');
      }
    }
  };

  const openEdit = (slot) => {
    setSelectedSlot(slot);
    setFormData({
      lotId: slot.parkingLot?.lotId?.toString() || '',
      slotNumber: slot.slotNumber,
      slotType: slot.slotType,
      floorNumber: slot.floorNumber
    });
    setShowEditModal(true);
  };

  const getStatusBadge = (status) => {
    const variants = {
      AVAILABLE: 'success',
      RESERVED: 'warning',
      OCCUPIED: 'danger'
    };
    return variants[status] || 'secondary';
  };

  const getTypeBadge = (type) => {
    const variants = {
      CAR: 'primary',
      BIKE: 'success',
      EV: 'info'
    };
    return variants[type] || 'secondary';
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-0">Parking Slots</h2>
          <p className="text-muted mb-0">Manage parking slot assignments</p>
        </div>
        {isAdmin && (
          <Button variant="primary" onClick={() => setShowCreateModal(true)}>
            + Add New Slot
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
                <th>Slot Number</th>
                <th>Type</th>
                <th>Floor</th>
                <th>Status</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {slots.map((slot, index) => (
                <tr key={slot.slotId}>
                  <td>{index + 1}</td>
                  <td><strong>{slot.slotNumber}</strong></td>
                  <td>
                    <Badge bg={getTypeBadge(slot.slotType)}>
                      {slot.slotType}
                    </Badge>
                  </td>
                  <td>{slot.floorNumber}</td>
                  <td>
                    <Badge bg={getStatusBadge(slot.status)}>
                      {slot.status}
                    </Badge>
                  </td>
                  {isAdmin && (
                    <td>
                      <Button variant="outline-primary" size="sm" className="me-2" onClick={() => openEdit(slot)}>Edit</Button>
                      <Button variant="outline-danger" size="sm" onClick={() => handleDelete(slot.slotId)}>Delete</Button>
                    </td>
                  )}
                </tr>
              ))}
              {slots.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="text-center text-muted py-4">
                    No parking slots found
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
          <Modal.Title>Add New Parking Slot</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreate}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Parking Lot</Form.Label>
              <Form.Select name="lotId" value={formData.lotId} onChange={handleChange} required>
                <option value="">Select Parking Lot</option>
                {lots.map((lot) => (
                  <option key={lot.lotId} value={lot.lotId}>{lot.lotName} - {lot.location}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Slot Number</Form.Label>
              <Form.Control type="text" name="slotNumber" value={formData.slotNumber} onChange={handleChange} placeholder="e.g., A1, B2" required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Slot Type</Form.Label>
              <Form.Select name="slotType" value={formData.slotType} onChange={handleChange}>
                <option value="CAR">Car</option>
                <option value="BIKE">Bike</option>
                <option value="EV">EV</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Floor Number</Form.Label>
              <Form.Control type="number" name="floorNumber" value={formData.floorNumber} onChange={handleChange} min="1" required />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Create Slot</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Edit Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton className="bg-warning text-white">
          <Modal.Title>Edit Parking Slot</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEdit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Parking Lot</Form.Label>
              <Form.Select name="lotId" value={formData.lotId} onChange={handleChange} required>
                <option value="">Select Parking Lot</option>
                {lots.map((lot) => (
                  <option key={lot.lotId} value={lot.lotId}>{lot.lotName} - {lot.location}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Slot Number</Form.Label>
              <Form.Control type="text" name="slotNumber" value={formData.slotNumber} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Slot Type</Form.Label>
              <Form.Select name="slotType" value={formData.slotType} onChange={handleChange}>
                <option value="CAR">Car</option>
                <option value="BIKE">Bike</option>
                <option value="EV">EV</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Floor Number</Form.Label>
              <Form.Control type="number" name="floorNumber" value={formData.floorNumber} onChange={handleChange} min="1" required />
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

export default ParkingSlots;
