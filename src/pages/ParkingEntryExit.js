import React, { useState, useEffect } from 'react';
import { Container, Form, Button, Card, Alert, Row, Col, Badge } from 'react-bootstrap';
import { parkingAPI, parkingSlotAPI } from '../services/api';

const ParkingEntryExit = () => {
  const [activeTab, setActiveTab] = useState('entry');
  const [entryData, setEntryData] = useState({
    vehicleNumber: '',
    slotId: ''
  });
  const [exitData, setExitData] = useState({
    transactionId: ''
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [reservedSlots, setReservedSlots] = useState([]);
  const [myTransactions, setMyTransactions] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadReservedSlots();
    loadMyTransactions();
    loadAvailableSlots();
  }, []);

  const loadReservedSlots = async () => {
    try {
      const response = await parkingAPI.getReservedSlots();
      setReservedSlots(response.data);
    } catch (err) {
      console.error('Failed to load reserved slots:', err);
    }
  };

  const loadMyTransactions = async () => {
    try {
      const response = await parkingAPI.getMy();
      setMyTransactions(response.data);
    } catch (err) {
      console.error('Failed to load transactions:', err);
    }
  };

  const handleEntryChange = (e) => {
    setEntryData({ ...entryData, [e.target.name]: e.target.value });
  };

  const handleExitChange = (e) => {
    setExitData({ ...exitData, [e.target.name]: e.target.value });
  };

  const loadAvailableSlots = async () => {
    try {
      const response = await parkingSlotAPI.getAvailable();
      setAvailableSlots(response.data);
    } catch (err) {
      setError('Failed to load available slots');
    }
  };

  const handleReservedSlotSelect = (reservation) => {
    setEntryData({
      vehicleNumber: reservation.vehicleNumber,
      slotId: reservation.slotId.toString()
    });
  };

  const handleEntry = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const response = await parkingAPI.entry(entryData.vehicleNumber, entryData.slotId);
      setResult(response.data);
      setEntryData({ vehicleNumber: '', slotId: '' });
      loadReservedSlots();
      loadMyTransactions();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record vehicle entry');
    } finally {
      setLoading(false);
    }
  };

  const handleExit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const response = await parkingAPI.exit(exitData.transactionId);
      setResult(response.data);
      setExitData({ transactionId: '' });
      loadMyTransactions();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record vehicle exit');
    } finally {
      setLoading(false);
    }
  };

  const activeTransactions = myTransactions.filter(t => t.status === 'ACTIVE');

  return (
    <Container className="mt-4">
      <h2 className="mb-4">Vehicle Entry / Exit Tracking</h2>
      
      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
      
      <Row>
        <Col md={6}>
          <Card className="mb-4">
            <Card.Header>
              <Button
                variant={activeTab === 'entry' ? 'primary' : 'outline-primary'}
                onClick={() => { setActiveTab('entry'); loadAvailableSlots(); }}
                className="me-2"
              >
                Vehicle Entry
              </Button>
              <Button
                variant={activeTab === 'exit' ? 'danger' : 'outline-danger'}
                onClick={() => setActiveTab('exit')}
              >
                Vehicle Exit
              </Button>
            </Card.Header>
            <Card.Body>
              {activeTab === 'entry' ? (
                <>
                  {reservedSlots.length > 0 && (
                    <div className="mb-4">
                      <h6 className="text-muted mb-3">Your Reserved Slots (Click to prefill)</h6>
                      <div className="d-flex flex-wrap gap-2">
                        {reservedSlots.map((reservation) => (
                          <Badge
                            key={reservation.reservationId}
                            bg="info"
                            style={{ cursor: 'pointer', fontSize: '0.9rem', padding: '8px 12px' }}
                            onClick={() => handleReservedSlotSelect(reservation)}
                          >
                            {reservation.slotNumber} ({reservation.vehicleNumber})
                            {reservation.startTime && (
                              <small className="d-block">
                                {new Date(reservation.startTime).toLocaleDateString()}
                              </small>
                            )}
                          </Badge>
                        ))}
                      </div>
                      <hr />
                    </div>
                  )}
                  <Form onSubmit={handleEntry}>
                    <Form.Group className="mb-3">
                      <Form.Label>Vehicle Number</Form.Label>
                      <Form.Control
                        type="text"
                        name="vehicleNumber"
                        value={entryData.vehicleNumber}
                        onChange={handleEntryChange}
                        placeholder="Enter vehicle number"
                        required
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Select Parking Slot</Form.Label>
                      <Form.Select
                        name="slotId"
                        value={entryData.slotId}
                        onChange={handleEntryChange}
                        required
                      >
                        <option value="">Select Slot</option>
                        {reservedSlots.length > 0 && (
                          <optgroup label="Your Reserved Slots">
                            {reservedSlots.map((reservation) => (
                              <option key={`reserved-${reservation.slotId}`} value={reservation.slotId}>
                                {reservation.slotNumber} - {reservation.slotType || 'N/A'} (Floor {reservation.floorNumber}) [Reserved - {reservation.vehicleNumber}]
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {availableSlots.length > 0 && (
                          <optgroup label="Available Slots">
                            {availableSlots.map((slot) => (
                              <option key={`available-${slot.slotId}`} value={slot.slotId}>
                                {slot.slotNumber} - {slot.slotType} (Floor {slot.floorNumber})
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </Form.Select>
                    </Form.Group>
                    <Button variant="primary" type="submit" disabled={loading}>
                      {loading ? 'Recording...' : 'Record Entry'}
                    </Button>
                  </Form>
                </>
              ) : (
                <Form onSubmit={handleExit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Transaction ID</Form.Label>
                    {activeTransactions.length > 0 ? (
                      <Form.Select
                        name="transactionId"
                        value={exitData.transactionId}
                        onChange={handleExitChange}
                        required
                      >
                        <option value="">Select Active Transaction</option>
                        {activeTransactions.map((tx) => (
                          <option key={tx.transactionId} value={tx.transactionId}>
                            #{tx.transactionId} - Vehicle ID: {tx.vehicleId} - Slot ID: {tx.slotId}
                          </option>
                        ))}
                      </Form.Select>
                    ) : (
                      <Form.Control
                        type="number"
                        name="transactionId"
                        value={exitData.transactionId}
                        onChange={handleExitChange}
                        placeholder="Enter transaction ID"
                        required
                      />
                    )}
                  </Form.Group>
                  <Button variant="danger" type="submit" disabled={loading}>
                    {loading ? 'Recording...' : 'Record Exit'}
                  </Button>
                </Form>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6}>
          {result && (
            <Card>
              <Card.Header className="bg-info text-white">
                Transaction Details
              </Card.Header>
              <Card.Body>
                <table className="table table-borderless">
                  <tbody>
                    <tr>
                      <td><strong>Transaction ID:</strong></td>
                      <td>{result.transactionId}</td>
                    </tr>
                    <tr>
                      <td><strong>Vehicle ID:</strong></td>
                      <td>{result.vehicleId}</td>
                    </tr>
                    <tr>
                      <td><strong>Slot ID:</strong></td>
                      <td>{result.slotId}</td>
                    </tr>
                    <tr>
                      <td><strong>Entry Time:</strong></td>
                      <td>{result.entryTime ? new Date(result.entryTime).toLocaleString() : '-'}</td>
                    </tr>
                    <tr>
                      <td><strong>Exit Time:</strong></td>
                      <td>{result.exitTime ? new Date(result.exitTime).toLocaleString() : '-'}</td>
                    </tr>
                    <tr>
                      <td><strong>Duration (hours):</strong></td>
                      <td>{result.duration || '-'}</td>
                    </tr>
                    <tr>
                      <td><strong>Status:</strong></td>
                      <td>
                        <span className={`badge bg-${result.status === 'ACTIVE' ? 'warning' : 'success'}`}>
                          {result.status}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </Card.Body>
            </Card>
          )}

          {activeTransactions.length > 0 && (
            <Card className="mt-3">
              <Card.Header className="bg-warning">
                <h6 className="mb-0">Active Transactions</h6>
              </Card.Header>
              <Card.Body>
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Vehicle</th>
                      <th>Slot</th>
                      <th>Entry Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeTransactions.map((tx) => (
                      <tr key={tx.transactionId}>
                        <td>{tx.transactionId}</td>
                        <td>{tx.vehicleId}</td>
                        <td>{tx.slotId}</td>
                        <td>{new Date(tx.entryTime).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default ParkingEntryExit;